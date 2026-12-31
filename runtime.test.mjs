import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read=file=>readFileSync(new URL('./src/'+file,import.meta.url),'utf8');
const worker=read('inference.mjs'),scan=read('scan.js');
function setup(limit){
  const adapter={limits:{maxStorageBuffersPerShaderStage:limit},features:new Set(),
    requestDevice(options){assert.equal(this,adapter);return options}};
  const webgpu={};
  const ctx={navigator:{gpu:{requestAdapter:async()=>adapter}},ort:{env:{webgpu}},
    backend:null,failedGPU:false,fellBackThisRun:false,personSession:null,poseSession:null,footSession:null};
  runInNewContext(worker.slice(worker.indexOf('const requiredBuffers='),worker.indexOf('async function runSession(')),ctx);
  return {ctx,webgpu};
}
test('ORT adapter requests 9 bindings, preserving runtime options',async()=>{
  const {ctx,webgpu}=setup(16);
  await ctx.selectBackend(true);
  const d=webgpu.adapter.requestDevice({requiredLimits:{maxBufferSize:128},requiredFeatures:['shader-f16']});
  assert.equal(d.requiredLimits.maxStorageBuffersPerShaderStage,9);
  assert.equal(d.requiredLimits.maxBufferSize,128);
  assert.equal(d.requiredFeatures[0],'shader-f16');
});
test('unsupported limit skips WebGPU entirely',async()=>{
  const {ctx,webgpu}=setup(8);
  await ctx.selectBackend(true);
  assert.equal(ctx.backend,'wasm');assert.equal(webgpu.adapter,undefined);
  assert.ok(ctx.failedGPU && ctx.fellBackThisRun);
});
test('GPU validation failure disposes invalid result and replays on CPU',async()=>{
  const {ctx,webgpu}=setup(16);
  let disposed=false,scope;
  webgpu.device={limits:{maxStorageBuffersPerShaderStage:9},pushErrorScope:k=>scope=k,
    popErrorScope:async()=>({message:'invalid Concat'})};
  ctx.backend='webgpu';
  ctx.footSession={run:async()=>({boxes:{dispose(){disposed=true}}}),release:async()=>{}};
  ctx.URL=URL;
  ctx.ort.InferenceSession={create:async(url,opts)=>{
    assert.equal(opts.executionProviders[0],'wasm');
    return {run:async()=>({boxes:{data:[1]}})};
  }};
  const source=worker.slice(worker.indexOf('async function runSession('),worker.indexOf('function overlap('));
  runInNewContext(source.replaceAll('import.meta.url',"'file:///test/'"),ctx);
  const result=await ctx.runSession('foot','images',{});
  assert.equal(result.boxes.data[0],1);assert.ok(disposed);assert.equal(scope,'validation');
  assert.equal(ctx.backend,'wasm');
});
test('an invalidated extension stops queued work instead of retrying every image',async()=>{
  let sent=0;
  const ctx={busy:false,paused:false,closed:false,state:{records:new Map([['one',{url:'test'}]]),
    retry:new Set(['one','two']),results:new Map()},items:[],currentPageKey:'x',version:1,precise:false,
    wantGPU:false,testingGPU:false,update(){},contextAlive:()=>true,close(){ctx.closed=true},
    chrome:{runtime:{sendMessage:async()=>{sent++;throw Error('Extension context invalidated.')}}}};
  runInNewContext(scan.slice(scan.indexOf('async function pump()'),scan.indexOf('// Draggable')),ctx);
  await ctx.pump();
  assert.ok(ctx.closed);assert.equal(sent,1);assert.equal(ctx.state.results.size,0);
});
