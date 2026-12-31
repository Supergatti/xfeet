import * as ort from './ort.webgpu.bundle.min.mjs';
const threads=self.crossOriginIsolated && !self.location.search
  ? Math.min(3,Math.max(1,Math.floor((navigator.hardwareConcurrency||2)/2))) : 1;
ort.env.logLevel='error';
ort.env.wasm.numThreads=threads;
ort.env.wasm.proxy=false;
ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;

// Stage 0: YOLOX multi-person detector (640x640)
const YS=640, Y_PIXELS=YS*YS;
const personCanvas=new OffscreenCanvas(YS,YS);
const personCtx=personCanvas.getContext('2d',{willReadFrequently:true});

// Stage 1: Fast RTMW whole-body pose (256x192)
const PW=192, PH=256, P_PIXELS=PW*PH;
const poseCanvas=new OffscreenCanvas(PW,PH);
const poseCtx=poseCanvas.getContext('2d',{willReadFrequently:true});
const P_MEAN=[123.675,116.28,103.53], P_STD=[58.395,57.12,57.375];
const KP_IDS=[0,5,6,11,12,13,14,15,16,17,18,19,20,21,22];

// Stage 2: Lazy-loaded FootYOLO-320 specialist
const S=320, F_PIXELS=S*S;
const footCanvas=new OffscreenCanvas(S,S);
const footCtx=footCanvas.getContext('2d',{willReadFrequently:true});

let personSession=null, poseSession=null, footSession=null, personMissing=false, backend=null, failedGPU=false, fellBackThisRun=false;

// FootYOLO Concat binds eight inputs plus its output. ORT 1.22 creates
// its own device from env.webgpu.adapter, even if env.webgpu.device was set.
const requiredBuffers=9;
async function ensureWebGPUDevice(){
  const env=ort.env.webgpu;
  if(env.device){
    if(!(env.device.limits.maxStorageBuffersPerShaderStage>=requiredBuffers))
      throw Error('WebGPU 设备存储缓冲区不足');
    return;
  }
  if(env.adapter)return;
  const adapter=await navigator.gpu.requestAdapter();
  if(!(adapter?.limits.maxStorageBuffersPerShaderStage>=requiredBuffers))
    throw Error('显卡不支持模型所需的 9 个存储缓冲区');
  // Limit the override to this worker and preserve ORT's own features/limits.
  env.adapter=new Proxy(adapter,{
    get(target,key){
      if(key==='requestDevice')return (options={})=>{
        const limits=options.requiredLimits||{};
        return target.requestDevice({...options,requiredLimits:{...limits,
          maxStorageBuffersPerShaderStage:Math.max(requiredBuffers,limits.maxStorageBuffersPerShaderStage||0)
        }});
      };
      const value=Reflect.get(target,key,target);
      return typeof value==='function'?value.bind(target):value;
    }
  });
}

async function runChecked(sess,feeds){
  if(backend!=='webgpu')return sess.run(feeds);
  const device=ort.env.webgpu.device;
  if(!(device?.limits.maxStorageBuffersPerShaderStage>=requiredBuffers))
    throw Error('WebGPU 设备未启用所需的缓冲区数量');
  device.pushErrorScope('validation');
  let outputs;
  try{
    outputs=await sess.run(feeds);
  }finally{
    const error=await device.popErrorScope();
    if(error && outputs){
      for(const t of Object.values(outputs))t.dispose();
      throw Error(error.message);
    }
  }
  return outputs;
}

// Keep CPU verification separate so a miss does not rebuild every GPU session.
let verificationSession=null;
async function releaseAll(){
  if(verificationSession)await verificationSession.release().catch(()=>{});
  verificationSession=null;
  if(personSession)await personSession.release().catch(()=>{});
  if(poseSession)await poseSession.release().catch(()=>{});
  if(footSession)await footSession.release().catch(()=>{});
  personSession=null;poseSession=null;footSession=null;
}

async function selectBackend(gpu){
  const next=gpu && !failedGPU && navigator.gpu?'webgpu':'wasm';
  if(next==='webgpu'){
    try{ await ensureWebGPUDevice(); }
    catch{ failedGPU=true; fellBackThisRun=true; }
  }
  const actual=gpu && !failedGPU && navigator.gpu?'webgpu':'wasm';
  if(backend===actual)return;
  await releaseAll();
  backend=actual;
}

async function runSession(kind, inputName, tensor){
  try {
    let sess=kind==='person'?personSession:kind==='pose'?poseSession:footSession;
    if(!sess){
      const file=kind==='person'?'person.onnx':kind==='pose'?'pose.onnx':'foot.onnx';
      sess=await ort.InferenceSession.create(new URL(file,import.meta.url).href,{
        executionProviders:backend==='webgpu'?['webgpu','wasm']:['wasm']
      });
      if(kind==='person')personSession=sess; else if(kind==='pose')poseSession=sess; else footSession=sess;
    }
    const outputs=await runChecked(sess,{[inputName]:tensor});
    if(kind!=='person'){
      const first=Object.values(outputs)[0];
      if(!first.data.every(Number.isFinite) || !first.data.some(v=>v!==0)){
        for(const t of Object.values(outputs))t.dispose();
        throw Error('加速结果异常');
      }
    }
    return outputs;
  } catch(error) {
    if(backend==='wasm') throw Error((kind==='person'?'人体模型':kind==='pose'?'姿态模型':'足部模型')+'运行失败：'+error.message);
    failedGPU=true;
    fellBackThisRun=true;
    backend='wasm';
    await releaseAll();
    return runSession(kind,inputName,tensor);
  }
}

function overlap(a,b){
  const ix=Math.max(0,Math.min(a.r,b.r)-Math.max(a.x,b.x));
  const iy=Math.max(0,Math.min(a.b,b.b)-Math.max(a.y,b.y));
  const inter=ix*iy;
  const ua=(a.r-a.x)*(a.b-a.y), ub=(b.r-b.x)*(b.b-b.y);
  return inter/Math.max(1e-6,ua+ub-inter);
}

function estimatePose(kp, boxes){
  const avg=(i,j)=>{
    const a=kp[i], b=kp[j];
    const okA=a && a.s>=0.35, okB=b && b.s>=0.35;
    if(okA && okB) return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, s:(a.s+b.s)/2};
    if(okA) return a;
    if(okB) return b;
    return null;
  };
  const sh=avg(5,6), hip=avg(11,12), knee=avg(13,14), ank=avg(15,16);
  if(!sh && !hip) return boxes.length?'特写':'';
  const raisedKp=[15,16,17,20].some(k=>kp[k] && kp[k].s>=0.32 && hip && kp[k].y < hip.y + 0.05);
  if(hip && (boxes.some(b=>(b.y+b.b)/2 < hip.y + 0.05) || raisedKp)) return '抬脚';
  if(sh && hip && Math.abs(sh.x-hip.x) > Math.abs(sh.y-hip.y)*1.12) return '躺卧';
  if(hip && knee && ank){
    if(knee.y >= hip.y + 0.08 && Math.abs(ank.y-knee.y) < 0.14) return '跪姿';
    if(ank.y - hip.y > 0.30 && knee.y > hip.y + 0.11) return '站姿';
    return '坐姿';
  }
  return sh && hip ? '坐姿' : '';
}

async function runPersons(img){
  if(personMissing) return [];
  const scale=YS/Math.max(img.width, img.height);
  const w=Math.max(1,Math.round(img.width*scale)), h=Math.max(1,Math.round(img.height*scale));
  personCtx.fillStyle='#727272';
  personCtx.fillRect(0,0,YS,YS);
  personCtx.drawImage(img,0,0,img.width,img.height,0,0,w,h);
  const rgba=personCtx.getImageData(0,0,YS,YS).data;
  const data=new Float32Array(3*Y_PIXELS);
  for(let i=0;i<Y_PIXELS;i++){
    const o=i<<2;
    data[i]=rgba[o+2];
    data[i+Y_PIXELS]=rgba[o+1];
    data[i+2*Y_PIXELS]=rgba[o];
  }
  const tensor=new ort.Tensor('float32',data,[1,3,YS,YS]);
  let outputs;
  try {
    outputs=await runSession('person','input',tensor);
    const dets=outputs.dets?.data, labels=outputs.labels?.data;
    const count=outputs.dets?.dims?.[1] || 0;
    const persons=[];
    for(let i=0;i<count;i++){
      if(Number(labels[i])!==0) continue;
      const base=i*5;
      const score=dets[base+4];
      if(!(score>=0.32)) continue;
      const x1=Math.max(0,Math.min(img.width, dets[base]/scale));
      const y1=Math.max(0,Math.min(img.height, dets[base+1]/scale));
      const x2=Math.max(0,Math.min(img.width, dets[base+2]/scale));
      const y2=Math.max(0,Math.min(img.height, dets[base+3]/scale));
      if(x2-x1>=16 && y2-y1>=16) persons.push({score, x1, y1, x2, y2});
    }
    persons.sort((a,b)=>b.score-a.score);
    return persons.slice(0, 6);
  } catch(e) {
    if(!personSession && /404|fetch|ENOENT|Failed to fetch|not found/i.test(String(e))){
      personMissing=true;
      return [];
    }
    return [];
  } finally {
    tensor.dispose();
    if(outputs) for(const t of Object.values(outputs)) t.dispose();
  }
}

async function runPose(img, cropBox=null){
  poseCtx.setTransform(1,0,0,1,0,0);
  poseCtx.fillStyle='#727272';
  poseCtx.fillRect(0,0,PW,PH);
  let mapX, mapY;
  if(cropBox){
    const k=1.22*Math.max((cropBox.x2-cropBox.x1)/PW, (cropBox.y2-cropBox.y1)/PH);
    const left=(cropBox.x1+cropBox.x2)/2 - (PW/2)*k;
    const top=(cropBox.y1+cropBox.y2)/2 - (PH/2)*k;
    poseCtx.setTransform(1/k, 0, 0, 1/k, -left/k, -top/k);
    poseCtx.drawImage(img, 0, 0);
    poseCtx.setTransform(1,0,0,1,0,0);
    mapX=bx=>(left+(bx/2)*k)/img.width;
    mapY=by=>(top+(by/2)*k)/img.height;
  } else {
    const ratio=Math.min(PW/img.width, PH/img.height);
    const w=Math.max(1,Math.round(img.width*ratio)), h=Math.max(1,Math.round(img.height*ratio));
    const left=(PW-w)>>1, top=(PH-h)>>1;
    poseCtx.drawImage(img,0,0,img.width,img.height,left,top,w,h);
    mapX=bx=>(bx/2-left)/w;
    mapY=by=>(by/2-top)/h;
  }
  const rgba=poseCtx.getImageData(0,0,PW,PH).data;
  const data=new Float32Array(3*P_PIXELS);
  for(let i=0;i<P_PIXELS;i++){
    const o=i<<2;
    data[i]=(rgba[o+2]-P_MEAN[0])/P_STD[0];
    data[i+P_PIXELS]=(rgba[o+1]-P_MEAN[1])/P_STD[1];
    data[i+2*P_PIXELS]=(rgba[o]-P_MEAN[2])/P_STD[2];
  }
  const tensor=new ort.Tensor('float32',data,[1,3,PH,PW]);
  let outputs;
  try {
    outputs=await runSession('pose','input',tensor);
    const sx=outputs.simcc_x, sy=outputs.simcc_y;
    const xLen=sx.dims[2], yLen=sy.dims[2];
    const xData=sx.data, yData=sy.data;
    const kp={};
    for(const k of KP_IDS){
      let bx=0, mx=-1e9, xOff=k*xLen;
      for(let i=0;i<xLen;i++){const v=xData[xOff+i]; if(v>mx){mx=v;bx=i}}
      let by=0, my=-1e9, yOff=k*yLen;
      for(let i=0;i<yLen;i++){const v=yData[yOff+i]; if(v>my){my=v;by=i}}
      kp[k]={x:mapX(bx), y:mapY(by), s:Math.min(mx,my)};
    }
    const clamp=v=>Math.min(1,Math.max(0,v));
    const boxes=[];
    let peak=0;
    for(const idxs of [[15,17,18,19],[16,20,21,22]]){
      const ank=kp[idxs[0]].s;
      const th=[kp[idxs[1]].s, kp[idxs[2]].s, kp[idxs[3]].s];
      const score=Math.min(ank, Math.max(...th));
      if(score>peak) peak=score;
      const goodTh=th.filter(v=>v>=0.34).length;
      const pts=idxs.map(k=>kp[k]).filter(p=>p.s>=0.30 && p.x>=-0.05 && p.x<=1.05 && p.y>=-0.05 && p.y<=1.05);
      if(score>=0.40 && goodTh>=2 && pts.length>=3){
        let minX=1,minY=1,maxX=0,maxY=0;
        for(const p of pts){
          if(p.x<minX)minX=p.x; if(p.x>maxX)maxX=p.x;
          if(p.y<minY)minY=p.y; if(p.y>maxY)maxY=p.y;
        }
        const span=Math.max(maxX-minX, maxY-minY, 0.08);
        const pad=Math.max(span*0.32, 0.035);
        const x=clamp(minX-pad), y=clamp(minY-pad), r=clamp(maxX+pad), b=clamp(maxY+pad);
        if(r>x && b>y) boxes.push({x,y,r,b,score,source:'pose'});
      }
    }
    const upper=Math.max(kp[0].s, kp[5].s, kp[6].s);
    const pose=estimatePose(kp, boxes);
    return {boxes, peak, upper, pose};
  } finally {
    tensor.dispose();
    if(outputs) for(const t of Object.values(outputs)) t.dispose();
  }
}

function decodeYolo(output,w,h,left,top,thresh){
  const [batch,channels,n]=output.dims;
  if(batch!==1 || channels!==5 || !n) throw Error('模型格式不匹配');
  const data=output.data, boxes=[];
  const clamp=x=>Math.min(1,Math.max(0,x));
  for(let i=0;i<n;i++){
    const score=data[4*n+i];
    if(!(score>=thresh)) continue;
    const cx=data[i]-left,cy=data[n+i]-top,dx=data[2*n+i]/2,dy=data[3*n+i]/2;
    const x=clamp((cx-dx)/w),y=clamp((cy-dy)/h),r=clamp((cx+dx)/w),b=clamp((cy+dy)/h);
    if(r>x && b>y) boxes.push({x,y,r,b,score,source:'yolo'});
  }
  const keep=[];
  for(const box of boxes.sort((a,b)=>b.score-a.score)){
    if(!keep.some(k=>overlap(k,box)>.45)) keep.push(box);
  }
  return keep;
}

// Search the adjacent area at higher resolution. Only real detections
// from the model can be merged, never a reflected copy of the first box.
function adjacentRegion(img,box){
  const width=Math.round(img.width*0.6),height=Math.round(img.height*0.6);
  const x=(box.x+box.r<1)?img.width-width:0;
  const y=Math.min(img.height-height,Math.max(0,Math.round(((box.y+box.b)*img.height-height)/2)));
  return {x,y,width,height};
}

async function runYolo(img, start, thresh, verify=false, region=null){
  const {x:offset,y:row,width,height}=region || {x:0,y:start,width:img.width,height:img.height-start};
  const ratio=S/Math.max(width,height);
  const w=Math.max(1,Math.round(width*ratio)), h=Math.max(1,Math.round(height*ratio));
  const left=(S-w)>>1, top=(S-h)>>1;
  footCtx.fillStyle='#727272';
  footCtx.fillRect(0,0,S,S);
  footCtx.save();
  if(start){footCtx.translate(left*2+w,0);footCtx.scale(-1,1)}
  try{footCtx.drawImage(img,offset,row,width,height,left,top,w,h)}
  finally{footCtx.restore()}
  const rgba=footCtx.getImageData(0,0,S,S).data;
  const data=new Float32Array(3*F_PIXELS);
  for(let i=0;i<F_PIXELS;i++){
    const o=i<<2;
    data[i]=rgba[o]/255;
    data[i+F_PIXELS]=rgba[o+1]/255;
    data[i+2*F_PIXELS]=rgba[o+2]/255;
  }
  const tensor=new ort.Tensor('float32',data,[1,3,S,S]);
  let outputs;
  try {
    if(verify){
      verificationSession ??= await ort.InferenceSession.create(new URL('foot.onnx',import.meta.url).href,{
        executionProviders:['wasm']
      });
      outputs=await verificationSession.run({images:tensor});
    }else outputs=await runSession('foot','images',tensor);
    const output=outputs.boxes;
    const boxes=decodeYolo(output,w,h,left,top,thresh);
    for(const box of boxes){
      if(start) [box.x,box.r]=[1-box.r,1-box.x];
      box.x=(offset+box.x*width)/img.width;
      box.r=(offset+box.r*width)/img.width;
      box.y=(row+box.y*height)/img.height;
      box.b=(row+box.b*height)/img.height;
    }
    const scores=output.data.subarray(4*output.dims[2]);
    return {boxes, peak:scores.reduce((a,b)=>Math.max(a,b),0)};
  } finally {
    tensor.dispose();
    if(outputs) for(const t of Object.values(outputs)) t.dispose();
  }
}

async function detect({url,lower,gpu,precise}){
  fellBackThisRun=false;
  const gpuUnsupported=!!(gpu && (failedGPU || !navigator.gpu));
  let img;
  try{
    const response=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(18000)});
    if(!response.ok) throw Error('HTTP '+response.status);
    img=await response.blob();
  }catch(e){throw Error('图片下载失败：'+e.message)}
  try{img=await createImageBitmap(img)}
  catch(e){throw Error('图片解码失败：'+e.message)}
  try{
    await selectBackend(gpu);
    const t=performance.now();
    let boxes=[], peak=0, pose='', verified=false;
    if(lower){
      const y=await runYolo(img, Math.floor(img.height/2), 0.45);
      boxes=y.boxes; peak=y.peak;
    } else {
      const persons=await runPersons(img);
      let upper=0;
      if(persons.length){
        for(const person of persons){
          const p=await runPose(img, person);
          if(p.peak>peak) peak=p.peak;
          if(p.upper>upper) upper=p.upper;
          if(!pose && p.pose) pose=p.pose;
          for(const b of p.boxes){
            if(!boxes.some(k=>overlap(k,b)>0.5)) boxes.push(b);
          }
        }
      } else {
        const p=await runPose(img, null);
        boxes=p.boxes; peak=p.peak; upper=p.upper; pose=p.pose;
      }
      const needYolo=precise || boxes.length===1
        || (!boxes.length && (upper < 0.48 || peak >= 0.28))
        || (persons.length >= 2 && boxes.length < persons.length * 2);
      if(needYolo){
        function merge(result){
          peak=Math.max(peak,result.peak);
          for(const b of result.boxes){
            if(!boxes.some(k=>overlap(k,b)>0.5))boxes.push(b);
          }
        }
        // A second distinct detection can use the precise threshold. Keep the
        // fast first-hit threshold to avoid admitting weak standalone hits.
        const full=await runYolo(img,0,0.40);
        if(precise || boxes.length || full.peak>=0.45)merge(full);
        else peak=Math.max(peak,full.peak);
        if(precise && boxes.length<2 && img.height>=240){
          merge(await runYolo(img,Math.floor(img.height/2),0.42));
        }
        if(precise && backend==='webgpu' && !boxes.length){
          merge(await runYolo(img,0,0.40,true));
          verified=true;
        }
        if(boxes.length===1 && Math.min(img.width,img.height)>=240){
          const region=adjacentRegion(img,boxes[0]);
          const extra=await runYolo(img,0,precise?0.40:0.45,verified,region);
          // A crop can truncate the original object. Reject overlapping fragments.
          const first=boxes[0];
          const other=extra.boxes.find(b=>overlap(first,b)<0.20 &&
            Math.abs((first.x+first.r)-(b.x+b.r))>Math.min(first.r-first.x,b.r-b.x));
          if(other)merge({boxes:[other],peak:other.score});
        }
        if(boxes.length && !pose) pose='特写';
      }
    }
    return {
      boxes, peak, pose, verified, width:img.width, height:img.height,
      ms:Math.round(performance.now()-t),
      gpuActive:backend==='webgpu',
      gpuFallback:fellBackThisRun || gpuUnsupported,
    };
  }finally{img.close()}
}

self.onmessage=async ({data})=>{
  try{self.postMessage(await detect(data))}
  catch(e){
    self.postMessage({error:e.message||String(e),retrySingle:threads>1 && !poseSession && backend==='wasm'});
  }
};
