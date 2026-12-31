import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('./src/scan.js',import.meta.url),'utf8');
const worker=readFileSync(new URL('./src/inference.mjs',import.meta.url),'utf8');
function nav(){
  let time=0,queue=[],images=[],warnings=[],scrolls=[];
  const ctx={state:{records:new Map([['/media/a',{y:5000}],['/media/b',{y:5300}]])},
    pendingJump:null,jumpTimer:null,tileMap:new Map(),previewKey:null,closed:false,
    clearTimeout(){},setTimeout:fn=>queue.push(fn),Date:{now:()=>time},URL,innerHeight:800,
    syncPage(){},postURL:()=>"",update(){},collect(){},activeModal:()=>null,showNotice:m=>warnings.push(m),
    document:{images},window:{scrollY:0,scrollTo:({top})=>scrolls.push(top)},urlOf:i=>i.src,
    clipRectOf:i=>i.top===100?{top:100,bottom:700}:null};
  runInNewContext(src.slice(src.indexOf('function mediaKey('),src.indexOf('function collect()'))+src.slice(src.indexOf('function cancelJump'),src.indexOf('function move(delta)')),ctx);
  return {ctx,images,warnings,scrolls,tick(){time+=150;queue.shift()?.()}};
}
function img(id,top){
  return {src:'https://pbs.twimg.com/media/'+id+'?name=large',top,isConnected:true,
    getBoundingClientRect(){return {top:this.top,width:400,height:600}},
    scrollIntoView(){this.top=100}};
}
test('recycled image is not selected, timeout clears selection',()=>{
  const t=nav(),other=img('other',0);t.images.push(other);t.ctx.focusHit('/media/a');
  for(let i=0;i<32;i++)t.tick();
  assert.equal(other.top,0);assert.equal(t.warnings.length,1);assert.equal(t.ctx.state.activeKey,null);
});
test('adjust for layout drift and verify stable visibility after remount',()=>{
  const t=nav();t.images.push(img('b',5800));t.ctx.focusHit('/media/a');
  assert.equal(t.scrolls[0],5220);
  const a=img('a',1500);t.images.push(a);t.tick();assert.equal(t.ctx.state.activeKey,null);
  for(let i=0;i<4;i++)t.tick();
  assert.equal(t.ctx.state.activeKey,'/media/a');
});
const left={x:.2,y:.5,r:.45,b:.9,score:.7},right={x:.52,y:.5,r:.8,b:.9,score:.42};
async function infer(precise,responses,gpu=false){
  const ctx={performance,AbortSignal,backend:gpu?'webgpu':'wasm',navigator:{gpu},failedGPU:false,
    fetch:async()=>({ok:true,blob(){}}),createImageBitmap:async()=>({width:480,height:640,close(){}}),
    selectBackend(){},runPersons:()=>[],runPose:()=>({boxes:[],upper:0,peak:0}),calls:[]};
  ctx.runYolo=(...args)=>{ctx.calls.push(args);const boxes=responses.shift();return {boxes,peak:boxes[0]?.score||0}};
  runInNewContext(worker.slice(worker.indexOf('function overlap'),worker.indexOf('\n}',worker.indexOf('function overlap'))+2)+
    worker.slice(worker.indexOf('function adjacentRegion'),worker.indexOf('async function runYolo'))+
    worker.slice(worker.indexOf('async function detect'),worker.indexOf('self.onmessage')),ctx);
  return {data:await ctx.detect({precise,gpu}),calls:ctx.calls};
}
test('fast preserves distinct secondary detection',async()=>{
  assert.equal((await infer(false,[[left,right]])).data.boxes.length,2);
});
test('no synthetic box when crop repeats first detection',async()=>{
  assert.equal((await infer(false,[[left],[left]])).data.boxes.length,1);
});
test('precise rescans one hit and adds adjacent candidate',async()=>{
  const t=await infer(true,[[left],[],[right]]);
  assert.equal(t.data.boxes.length,2);assert.ok(t.calls[2][4].x>0);
});
test('empty GPU result invokes WASM verification',async()=>{
  const t=await infer(true,[[],[],[left,right]],true);
  assert.equal(t.calls[2][3],true);assert.equal(t.data.boxes.length,2);assert.ok(t.data.verified);
});
