import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=readFileSync(new URL('./src/scan.js',import.meta.url),'utf8');
const render=src.slice(src.indexOf('function redraw()'),src.indexOf('function createTile'));
function draw({pathname='/',modal=false,previewKey=null,bottom=100}={}){
  const nodes=['old'];
  const layer={replaceChildren(){nodes.length=0},append(el){nodes.push(el.className)}};
  const img={naturalWidth:100,isConnected:true,closest:()=>null};
  runInNewContext(render+';redraw()',{
    closed:false,frame:0,requestAnimationFrame:cb=>cb(),$:()=>layer,previewKey,
    location:{pathname},activeModal:()=>modal,document:{createElement:()=>({style:{}})},
    liveMap:new Map([['k',img]]),mediaKey:()=> 'k',urlOf:()=> 'https://pbs.twimg.com/media/k',
    getComputedStyle:()=>({objectPosition:'50% 50%'}),fitModeOf:()=>'fill',
    clipRectOf:()=>({left:0,top:0,right:100,bottom,imgRect:{left:0,top:0,width:100,height:100}}),
    state:{hitOrder:['k'],results:new Map([['k',{boxes:[{x:.25,y:.6,r:.8,b:.95}]}]])}
  });
  return nodes;
}
test('X modal and photo routes clear all timeline overlays',()=>{
  assert.deepEqual(draw({modal:true}),[]);
  assert.deepEqual(draw({pathname:'/example/status/123/photo/1'}),[]);
});
test('extension preview has no drawing layer and hides timeline markers',()=>{
  assert.deepEqual(draw({previewKey:'k'}),[]);
  assert.doesNotMatch(src,/mBoxes|m-boxes/);
});
test('only visible detections get a box, never a clipped card or arrow',()=>{
  assert.deepEqual(draw({bottom:40}),[]);
  assert.deepEqual(draw(),['box']);
});
