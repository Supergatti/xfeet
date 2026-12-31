import * as ort from './ort.webgpu.bundle.min.mjs';
const threads=self.crossOriginIsolated && !self.location.search
  ? Math.min(3,Math.max(1,Math.floor((navigator.hardwareConcurrency||2)/2))) : 1;
ort.env.wasm.numThreads=threads;
ort.env.wasm.proxy=false;
ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;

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

let poseSession=null, footSession=null, backend=null, failedGPU=false, fellBackThisRun=false;

async function selectBackend(gpu){
  const next=gpu && !failedGPU && navigator.gpu?'webgpu':'wasm';
  if(backend===next)return;
  if(poseSession)await poseSession.release().catch(()=>{});
  if(footSession)await footSession.release().catch(()=>{});
  poseSession=null;footSession=null;
  backend=next;
}

async function runSession(kind, inputName, tensor){
  try {
    let sess=kind==='pose'?poseSession:footSession;
    if(!sess){
      const file=kind==='pose'?'pose.onnx':'foot.onnx';
      sess=await ort.InferenceSession.create(new URL(file,import.meta.url).href,{
        executionProviders:backend==='webgpu'?['webgpu','wasm']:['wasm']
      });
      if(kind==='pose')poseSession=sess; else footSession=sess;
    }
    const outputs=await sess.run({[inputName]:tensor});
    const first=Object.values(outputs)[0];
    if(!first.data.every(Number.isFinite) || !first.data.some(v=>v!==0)){
      for(const t of Object.values(outputs))t.dispose();
      throw Error('加速结果异常');
    }
    return outputs;
  } catch(error) {
    if(backend==='wasm') throw Error((kind==='pose'?'姿态模型':'足部模型')+'运行失败：'+error.message);
    failedGPU=true;
    fellBackThisRun=true;
    backend='wasm';
    if(poseSession)await poseSession.release().catch(()=>{});
    if(footSession)await footSession.release().catch(()=>{});
    poseSession=null;footSession=null;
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

async function runPose(img){
  const ratio=Math.min(PW/img.width, PH/img.height);
  const w=Math.max(1,Math.round(img.width*ratio)), h=Math.max(1,Math.round(img.height*ratio));
  const left=(PW-w)>>1, top=(PH-h)>>1;
  poseCtx.fillStyle='#727272';
  poseCtx.fillRect(0,0,PW,PH);
  poseCtx.drawImage(img,0,0,img.width,img.height,left,top,w,h);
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
      kp[k]={x:(bx/2-left)/w, y:(by/2-top)/h, s:Math.min(mx,my)};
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

async function runYolo(img, start, thresh){
  const height=img.height-start;
  const ratio=S/Math.max(img.width,height);
  const w=Math.max(1,Math.round(img.width*ratio)), h=Math.max(1,Math.round(height*ratio));
  const left=(S-w)>>1, top=(S-h)>>1;
  footCtx.fillStyle='#727272';
  footCtx.fillRect(0,0,S,S);
  footCtx.save();
  if(start){footCtx.translate(left*2+w,0);footCtx.scale(-1,1)}
  try{footCtx.drawImage(img,0,start,img.width,height,left,top,w,h)}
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
    outputs=await runSession('foot','images',tensor);
    const output=outputs.boxes;
    const boxes=decodeYolo(output,w,h,left,top,thresh);
    for(const box of boxes){
      if(start) [box.x,box.r]=[1-box.r,1-box.x];
      box.y=(start+box.y*height)/img.height;
      box.b=(start+box.b*height)/img.height;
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
    let boxes=[], peak=0, pose='';
    if(lower){
      const y=await runYolo(img, Math.floor(img.height/2), 0.45);
      boxes=y.boxes; peak=y.peak;
    } else {
      const p=await runPose(img);
      boxes=p.boxes; peak=p.peak; pose=p.pose;
      const needYolo=precise || (!boxes.length && (p.upper < 0.48 || p.peak >= 0.28));
      if(needYolo){
        const y=await runYolo(img, 0, precise ? 0.40 : 0.45);
        for(const b of y.boxes){
          if(!boxes.some(k=>overlap(k,b)>0.5)) boxes.push(b);
        }
        peak=Math.max(peak, y.peak);
        if(precise && !boxes.length && img.height >= 240){
          const y2=await runYolo(img, Math.floor(img.height/2), 0.42);
          for(const b of y2.boxes){
            if(!boxes.some(k=>overlap(k,b)>0.5)) boxes.push(b);
          }
          peak=Math.max(peak, y2.peak);
        }
        if(boxes.length && !pose) pose='特写';
      }
    }
    return {
      boxes, peak, pose,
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
