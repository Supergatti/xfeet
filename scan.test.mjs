import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const src=readFileSync(new URL('./src/scan.js',import.meta.url),'utf8');
function section(a,b){
  const start=src.indexOf(a), end=src.indexOf(b,start+1);
  assert.ok(start>=0 && end>start);
  return src.slice(start,end);
}
// Exercise production collection, scheduling and response handling without the panel.
function setup(){
  const calls=[], images=[];
  const api=runInNewContext(`
    let version=0,precise=false,closed=false,busy=false,paused=false,testingGPU=false,
      gpuActive=false,wantGPU=false,elapsed=0,minimized=false,items=[],liveMap,pendingJump,
      currentPageKey='/',state=createPageState();
    const contextAlive=()=>true, inferenceCache=new Map(), syncPage=()=>{}, activeModal=()=>null,
      postURL=()=>'',visible=()=>true,urlOf=i=>i.src,update=()=>{},$=()=>({});
    ${section('function createPageState','function pageKeyOf')}
    ${section('function cacheKeyOf','function syncPage')}
    ${section('function mediaKey(', 'function schedule()')}
    ${section('async function pump()', '// Draggable')}
    ${section('function refresh()', "$('#toggleGal').onclick")}
    ({collect,state,refresh,mode(){precise=!precise;refresh()}})
  `,{URL,innerWidth:800,innerHeight:800,window:{scrollY:0},document:{images},console,
    chrome:{runtime:{sendMessage:m=>new Promise(resolve=>calls.push({...m,resolve}))}}});
  function add(id,size='small'){
    const img={src:'https://pbs.twimg.com/media/'+id+'?format=jpg&name='+size,isConnected:true,
      getBoundingClientRect:()=>({width:100,height:100,left:0,top:0,right:100,bottom:100})};
    images.push(img);return img;
  }
  async function finish(i,boxes=[]){
    calls[i].resolve({boxes,peak:0,ms:5});
    await new Promise(resolve=>setImmediate(resolve));
  }
  return {...api,calls,images,add,finish};
}
test('upgrade after a miss, never downgrade or duplicate',async()=>{
  const t=setup(); t.add('a'); t.collect(); await t.finish(0);
  const large=t.add('a','large');t.collect();
  assert.equal(t.calls[1]?.url,large.src);
  await t.finish(1,[{x:0,y:0,r:1,b:1,score:.8}]);
  t.images.pop();t.collect();assert.equal(t.calls.length,2);
  assert.equal(t.state.hitOrder.length,1);
});
test('upgrade during inference survives a late response',async()=>{
  const t=setup();t.add('a','thumb');t.collect();const large=t.add('a','large');t.collect();
  await t.finish(0);assert.equal(t.calls[1]?.url,large.src);
});
test('virtualized images survive scroll and mode change',async()=>{
  const t=setup();t.add('a');t.add('b');t.collect();t.images.length=0;t.collect();
  await t.finish(0);assert.equal(t.calls.length,2);await t.finish(1);
  t.mode();assert.equal(t.calls[2]?.precise,true);await t.finish(2);
  assert.equal(t.calls[3]?.precise,true);
});
test('mode switch discards stale hits and preserves the new request',async()=>{
  const t=setup();t.add('c');t.collect();t.mode();
  await t.finish(0,[{x:0,y:0,r:1,b:1,score:.9}]);
  assert.equal(t.state.hitOrder.length,0);
  assert.equal(t.calls[1].precise,true);
  await t.finish(1);assert.equal(t.state.retry.size,0);
});
test('explicit rescan includes offscreen records and makes progress',async()=>{
  const t=setup();t.add('d');t.collect();await t.finish(0);
  t.images.length=0;t.collect();t.refresh();
  assert.equal(t.calls.length,2);await t.finish(1);
  assert.equal(t.state.retry.size,0);
});
test('numeric resolutions upgrade once and repeated observations remain stable',async()=>{
  const t=setup();const img=t.add('e','360x360');t.collect();await t.finish(0);
  img.src=img.src.replace('360x360','900x900');t.collect();t.collect();
  assert.equal(t.calls[1].url,img.src);await t.finish(1);t.collect();
  assert.equal(t.calls.length,2);
});

function navigation(){
  let now=0, next;
  const key='/media/test', images=[], notices=[], scrolls=[];
  const state={records:new Map([[key,{y:5000,post:'https://x.com/demo/status/123/photo/1'}]])};
  const api=runInNewContext(`
    let pendingJump,jumpTimer,closed=false,previewKey=null;
    const tileMap=new Map(),activeModal=()=>null,syncPage=()=>{},update=()=>{},collect=()=>{},
      urlOf=i=>i.src,postURL=i=>i.post,clipRectOf=i=>i.hidden?null:{top:100,bottom:400};
    ${section('function mediaKey(', 'function collect()')}
    ${section('function cancelJump()', 'function move(delta)')}
    ({focusHit})
  `,{state,URL,innerHeight:800,document:{images},window:{scrollTo:r=>scrolls.push(r.top)},
    Date:{now:()=>now},setTimeout:f=>{next=f},clearTimeout:()=>{next=null},showNotice:m=>notices.push(m)});
  const img={isConnected:true,src:'https://pbs.twimg.com/media/test?name=large',top:2000,
    post:state.records.get(key).post,scrollIntoView(){this.top=100},
    getBoundingClientRect(){return {top:this.top,width:200,height:300}}};
  return {state,images,img,key,notices,scrolls,start:()=>api.focusHit(key),tick(ms=140){now+=ms;next()}};
}
test('stale coordinate only estimates, remounted target must settle after layout shift',()=>{
  const t=navigation();t.start();assert.equal(t.scrolls.length,1);
  t.images.push(t.img);t.tick();t.tick();t.img.top=960;t.tick();
  assert.equal(t.img.top,100);assert.equal(t.state.activeKey,null);
  t.tick();t.tick();assert.equal(t.state.activeKey,t.key);
});
test('recycled node, wrong post or wrong media never confirms navigation',()=>{
  const t=navigation();t.images.push(t.img);t.start();
  t.img.post='https://x.com/demo/status/456';t.tick();t.tick();
  t.img.post=t.state.records.get(t.key).post;t.img.src='https://pbs.twimg.com/media/other';
  t.tick();t.tick();t.tick(4100);
  assert.equal(t.state.activeKey,null);assert.match(t.notices[0],/未能定位/);
});
test('clipped target cannot produce success',()=>{
  const t=navigation();t.img.hidden=true;t.images.push(t.img);t.start();t.tick();t.tick();
  assert.equal(t.state.activeKey,null);t.tick(4100);assert.equal(t.notices.length,1);
});
