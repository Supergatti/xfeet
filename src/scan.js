(()=>{
  if(globalThis.xfeet){globalThis.xfeet.refresh();return}
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'closed'});
  document.documentElement.append(host);
  root.innerHTML=`<style>
  :host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;color-scheme:dark;font:13px system-ui,sans-serif}
  aside{pointer-events:auto;position:absolute;right:16px;top:16px;width:min(324px,calc(100vw - 40px));padding:14px;background:#14171df7;color:#f7f8fa;box-shadow:0 12px 34px #0007;border:1px solid #ffffff20;border-radius:17px;backdrop-filter:blur(12px)}
  header,section,footer{display:flex;align-items:center;gap:7px}
  strong{font:bold 19px system-ui;letter-spacing:-.6px;margin-right:auto}
  strong:before{content:"";display:inline-block;width:11px;height:11px;border:3px solid #4af2c8;border-radius:5px;margin-right:9px;vertical-align:-1px}
  button{border:none;border-radius:9px;background:#ffffff14;color:inherit;cursor:pointer;font:inherit;height:30px;min-width:30px;padding:0 9px;transition:background .12s}
  button:hover:not(:disabled){background:#ffffff28}button:disabled{opacity:.35;cursor:default}
  section{margin-top:11px}b{font-size:16px;margin-right:auto;font-variant-numeric:tabular-nums;color:#6df7d4}
  progress{accent-color:#4af2c8;width:100%;height:5px;margin:10px 0 6px}
  footer{justify-content:space-between;color:#c3c7d0;font-size:12px}
  small{display:block;color:#ffbd96;overflow-wrap:anywhere;max-height:56px;overflow:auto;margin-top:4px}
  .box{position:absolute;box-sizing:border-box;border:2px solid #4af2c8;background:#4af2c820;border-radius:6px;box-shadow:0 0 0 1px #061214a0}
  .box.current{border:3px solid #ff90af;background:#ff90af24}
  #stats{color:#a9b0bc;line-height:1.6;font-size:11.5px;margin-top:4px}
  .gal-head{display:flex;align-items:center;justify-content:space-between;margin-top:11px;padding-top:9px;border-top:1px solid #ffffff16;font-size:12px;color:#cdd3dc}
  .gal-head button{height:24px;font-size:11.5px;padding:0 8px}
  #gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:246px;overflow-y:auto;margin-top:8px;padding-right:2px}
  #gallery[hidden]{display:none}
  #gallery:empty::after{content:"命中的图片会按顺序一直往后累加到这里";grid-column:1/-1;text-align:center;color:#7e8694;font-size:11.5px;padding:18px 6px}
  .tile{position:relative;aspect-ratio:1/1;border-radius:8px;overflow:hidden;background:#0d1016;border:2px solid transparent;cursor:pointer}
  .tile:hover{border-color:#4af2c880}
  .tile.active{border-color:#4af2c8;box-shadow:0 0 0 1px #4af2c866}
  .tile img{width:100%;height:100%;object-fit:cover;display:block}
  .tile .idx{position:absolute;left:4px;top:4px;padding:1px 5px;border-radius:4px;background:#090c12cc;color:#6df7d4;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}
  .tile .pose{position:absolute;left:4px;bottom:4px;padding:1px 5px;border-radius:4px;background:#090c12cc;color:#d6e2ff;font-size:9.5px}
  .tile .open{position:absolute;right:4px;bottom:4px;padding:2px 5px;border-radius:4px;background:#090c12cc;color:#ffd0de;font-size:10px;text-decoration:none}
  .tile .open:hover{background:#ff90af;color:#1a0d12}
  .tile .zoom{position:absolute;right:4px;top:4px;width:20px;height:20px;min-width:0;padding:0;border-radius:5px;background:#090c12c0;color:#fff;font-size:11px;line-height:20px;opacity:0;transition:opacity .12s}
  .tile:hover .zoom{opacity:1}
  .tools{display:flex;gap:6px;margin-top:10px;padding-top:9px;border-top:1px solid #ffffff14}
  .tools button{flex:1;height:28px;font-size:12px}
  #modal{pointer-events:auto;position:fixed;inset:0;background:#06080ee8;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;z-index:2147483647}
  #modal[hidden]{display:none}
  .m-bar{display:flex;align-items:center;gap:10px;margin-bottom:12px;color:#edf0f5;font-size:13px}
  .m-bar a{color:#6df7d4;text-decoration:none;padding:5px 10px;border-radius:8px;background:#ffffff14}
  .m-bar a:hover{background:#ffffff28}
  .m-stage{position:relative;max-width:min(88vw,1100px);max-height:78vh;display:inline-flex;border-radius:10px;overflow:hidden;box-shadow:0 20px 60px #000a}
  .m-stage img{display:block;max-width:min(88vw,1100px);max-height:78vh;width:auto;height:auto;object-fit:contain}
  .m-boxes{position:absolute;inset:0;pointer-events:none}
  </style>
  <main></main>
  <aside>
    <header><strong>xfeet</strong>
      <button id="restart" title="重新扫描当前页，不删除已有命中">重扫</button>
      <button id="pause">暂停</button>
      <button id="close" title="关闭 (Esc)">×</button>
    </header>
    <section>
      <b id="position">查找中</b>
      <button id="prev" title="上一张 (Shift + Enter)">↑</button>
      <button id="next" title="下一张 (Enter)">↓</button>
    </section>
    <progress></progress>
    <footer><span id="count"></span><span id="backend"></span></footer>
    <footer id="stats"></footer>
    <div class="gal-head">
      <span id="galTitle">命中图集 · 0 张</span>
      <div style="display:flex;gap:5px">
        <button id="review" title="对当前页图片追加下半部分放大补检">补检</button>
        <button id="toggleGal">收起</button>
      </div>
    </div>
    <div id="gallery"></div>
    <div class="tools">
      <button id="gpu">试用 GPU</button>
      <button id="clear" title="清空所有累计命中与缓存">清空图集</button>
    </div>
    <small></small>
  </aside>
  <div id="modal" hidden>
    <div class="m-bar">
      <span id="mTitle"></span>
      <button id="mPrev">← 上一张</button>
      <button id="mNext">下一张 →</button>
      <a id="mLink" target="_blank" rel="noopener noreferrer">打开原帖 ↗</a>
      <button id="mClose">关闭 (Esc)</button>
    </div>
    <div class="m-stage"><img id="mImg" referrerpolicy="no-referrer"><div class="m-boxes" id="mBoxes"></div></div>
  </div>`;

  const $=q=>root.querySelector(q), results=new Map(), events=new AbortController();
  let version=0,gpu=false,started=0,elapsed=0,clock,galCollapsed=false;
  const records=new Map(), extra=new Set(), retry=new Set();
  // Strictly append-only hit collection: never removes earlier hits when X virtual-scrolls posts away.
  const hitOrder=[], hitSet=new Set(), tileMap=new Map();
  let items=[],liveMap=new Map(),activeKey=null,previewKey=null,paused=false,busy=false,closed=false,backend='',timer,frame;

  const urlOf=img=>img.currentSrc || img.src;
  const visible=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
  function postURL(img){
    const a=img.closest('a[href*="/status/"]') || img.closest('article')?.querySelector('time')?.closest('a');
    if(!a)return '';
    const u=new URL(a.href,location.href);
    return u.origin===location.origin && /\/status\/\d+/.test(u.pathname)?u.origin+u.pathname:'';
  }
  function collect(){
    if(closed)return;
    items=[];
    liveMap=new Map();
    for(const img of document.images){
      const url=urlOf(img);
      if(!/^https:\/\/pbs\.twimg\.com\/media\//.test(url))continue;
      const rect=img.getBoundingClientRect();
      if(!rect.width||!rect.height)continue;
      const key=new URL(url).pathname.replace(/\.(jpe?g|webp|png|avif)$/i,'');
      const old=records.get(key);
      const post=postURL(img)||old?.post||'';
      records.set(key,{url:old?.url||url,post});
      if(!liveMap.has(key))liveMap.set(key,img);
      items.push({img,url,key});
    }
    update();pump();
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(collect,160)}

  function redraw(){
    if(frame||closed)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const layer=$('main');layer.replaceChildren();
      for(const key of hitOrder){
        const img=liveMap.get(key);
        if(!img || !img.isConnected || !visible(img) || !img.naturalWidth)continue;
        const rect=img.getBoundingClientRect();
        const style=getComputedStyle(img);
        // X uses a transparent image above a centered background-size:cover layer.
        const fit=style.opacity==='0' && img.closest('[data-testid="tweetPhoto"]')?'cover':style.objectFit;
        let w=rect.width,h=rect.height;
        if(fit==='cover'||fit==='contain'){
          const scale=(fit==='cover'?Math.max:Math.min)(w/img.naturalWidth,h/img.naturalHeight);
          w=img.naturalWidth*scale;h=img.naturalHeight*scale;
        }
        const [px,py]=style.objectPosition.split(' ').map(v=>v.endsWith('%')?parseFloat(v)/100:.5);
        const ox=rect.left+(rect.width-w)*px,oy=rect.top+(rect.height-h)*py;
        for(const box of results.get(key)?.boxes||[]){
          const x=Math.max(rect.left,ox+w*box.x),y=Math.max(rect.top,oy+h*box.y);
          const right=Math.min(rect.right,ox+w*box.r),bottom=Math.min(rect.bottom,oy+h*box.b);
          if(right<=x||bottom<=y)continue;
          const div=document.createElement('div');
          div.className=key===activeKey?'box current':'box';
          div.style.cssText='left:'+x+'px;top:'+y+'px;width:'+(right-x)+'px;height:'+(bottom-y)+'px';
          layer.append(div);
        }
      }
    });
  }

  function appendTiles(){
    const gal=$('#gallery');
    for(let i=tileMap.size;i<hitOrder.length;i++){
      const key=hitOrder[i], rec=records.get(key);
      if(!rec)continue;
      const tile=document.createElement('div');
      tile.className='tile';
      tile.dataset.key=key;
      const img=document.createElement('img');
      img.src=rec.url;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';
      const idx=document.createElement('span');
      idx.className='idx';idx.textContent='#'+(i+1);
      const poseText=results.get(key)?.pose||'';
      const poseTag=poseText?Object.assign(document.createElement('span'),{className:'pose',textContent:poseText}):null;
      const zoom=document.createElement('button');
      zoom.className='zoom';zoom.type='button';zoom.textContent='⤢';zoom.title='查看大图与检测框';
      zoom.onclick=ev=>{ev.stopPropagation();activeKey=key;openPreview(key);update()};
      const link=document.createElement('a');
      link.className='open';link.textContent=rec.post?'原帖 ↗':'原图 ↗';
      link.href=rec.post||rec.url;link.target='_blank';link.rel='noopener noreferrer';
      link.onclick=ev=>ev.stopPropagation();
      tile.onclick=()=>focusHit(key,false);
      tile.append(img,idx,...(poseTag?[poseTag]:[]),zoom,link);
      gal.append(tile);
      tileMap.set(key,tile);
    }
    for(const [k,tile] of tileMap){
      tile.classList.toggle('active',k===activeKey);
    }
  }

  function openPreview(key){
    const rec=records.get(key);
    if(!rec)return;
    previewKey=key;
    const pos=hitOrder.indexOf(key);
    const poseText=results.get(key)?.pose;
    $('#mTitle').textContent='命中 #'+(pos+1)+' / '+hitOrder.length+(poseText?' · '+poseText:'');
    $('#mLink').href=rec.post||rec.url;
    $('#mLink').textContent=rec.post?'打开原帖 ↗':'打开原图 ↗';
    if($('#mImg').src!==rec.url)$('#mImg').src=rec.url;
    const mBoxes=$('#mBoxes');mBoxes.replaceChildren();
    for(const box of results.get(key)?.boxes||[]){
      const d=document.createElement('div');
      d.className='box';
      d.style.cssText='left:'+(box.x*100)+'%;top:'+(box.y*100)+'%;width:'+((box.r-box.x)*100)+'%;height:'+((box.b-box.y)*100)+'%';
      mBoxes.append(d);
    }
    $('#modal').hidden=false;
  }
  function closePreview(){previewKey=null;$('#modal').hidden=true;$('#mImg').removeAttribute('src')}

  function focusHit(key,allowModal=true){
    activeKey=key;
    const tile=tileMap.get(key);
    if(tile && !galCollapsed)tile.scrollIntoView({block:'nearest',behavior:'smooth'});
    const img=liveMap.get(key);
    if(img && img.isConnected){
      if(previewKey)openPreview(key);
      else img.scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});
    } else if(allowModal || true){
      openPreview(key);
    }
    update();
  }

  function move(delta){
    if(!hitOrder.length)return;
    const idx=activeKey?hitOrder.indexOf(activeKey):-1;
    const nextIdx=idx<0?(delta>0?0:hitOrder.length-1):(idx+delta+hitOrder.length)%hitOrder.length;
    focusHit(hitOrder[nextIdx],true);
  }

  function status(){
    const sec=((performance.now()-started)/1000).toFixed(1);
    $('#stats').textContent=paused?'已暂停':busy?(backend?'识别中':'读图与初始化')+' · '+sec+' 秒':
      elapsed?'上次耗时 '+(elapsed/1000).toFixed(2)+' 秒 · 向下滚动继续往后追加':'向下滚动以继续追加新图片';
  }

  function update(){
    if(closed)return;
    const errors=[];
    for(const [,r] of results){
      if(r.error)errors.push(r.error);
    }
    const pending=items.filter(i=>!results.has(i.key));
    const todo=new Set(pending.map(i=>i.key)).size;
    const curPos=activeKey?hitOrder.indexOf(activeKey):-1;
    $('#count').textContent='已扫描 '+results.size+' 张 · 待扫 '+todo;
    $('#backend').textContent=backend || (gpu?'WebGPU 优先':'CPU');
    $('#position').textContent=curPos>=0?'第 '+(curPos+1)+' / '+hitOrder.length+' 张':hitOrder.length?'已收录 '+hitOrder.length+' 张':busy||todo?'查找中…':results.size?'暂无命中':'等待图片';
    $('#galTitle').textContent='命中图集 · '+hitOrder.length+' 张（只增不减）';
    $('#prev').disabled=$('#next').disabled=!hitOrder.length;
    $('#review').textContent=extra.size?'补检中 '+extra.size:'补检';
    $('#review').disabled=!!extra.size||!items.length;
    $('#gpu').textContent=gpu?'切回 CPU':'试用 GPU';
    $('progress').max=results.size+todo||1;
    $('progress').value=results.size;
    $('small').textContent=errors.length?errors.length+' 张失败 · '+String(errors[0]).slice(0,120):'';
    appendTiles();
    if(previewKey && !$('#modal').hidden && results.has(previewKey))openPreview(previewKey);
    status();redraw();
  }

  async function pump(){
    if(busy||paused||closed)return;
    const pending=items.filter(i=>(!results.has(i.key)||retry.has(i.key))&&i.img.isConnected);
    const next=pending.find(i=>visible(i.img)) || pending[0];
    const lower=!next;
    const key=next?.key||extra.values().next().value;
    if(!key)return;
    const url=records.get(key).url;
    const requestVersion=version;
    busy=true;started=performance.now();clock=setInterval(status,300);update();
    try{
      const data=await chrome.runtime.sendMessage({to:'background',url,lower,gpu});
      if(closed||version!==requestVersion)return;
      if(!data||data.error)throw Error(data?.error||'扩展未响应，请重载扩展');
      const old=results.get(key);
      const boxes=[...data.boxes,...(old?.boxes||[])].sort((a,b)=>b.score-a.score);
      data.boxes=[];
      for(const a of boxes){
        if(!data.boxes.some(b=>{
          const area=Math.max(0,Math.min(a.r,b.r)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.y,b.y));
          return area/Math.min((a.r-a.x)*(a.b-a.y),(b.r-b.x)*(b.b-b.y))>.6;
        }))data.boxes.push(a);
      }
      data.peak=Math.max(data.peak,old?.peak||0);
      data.pose=data.pose||old?.pose||'';
      results.set(key,data);
      if(data.boxes.length && !hitSet.has(key)){
        hitSet.add(key);
        hitOrder.push(key);
      }
      backend=data.backend;elapsed=data.ms;
    }catch(e){
      if(version===requestVersion)results.set(key,{...results.get(key),error:e.message});
    }finally{
      if(version===requestVersion)(lower?extra:retry).delete(key);
      clearInterval(clock);busy=false;if(!closed){update();pump()}
    }
  }

  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});
  function refresh(){
    version++;retry.clear();extra.clear();backend='';paused=false;$('#pause').textContent='暂停';
    for(const item of items)retry.add(item.key);
    collect();
  }
  $('#toggleGal').onclick=()=>{
    galCollapsed=!galCollapsed;
    $('#gallery').hidden=galCollapsed;
    $('#toggleGal').textContent=galCollapsed?'展开':'收起';
  };
  $('#gpu').onclick=()=>{gpu=!gpu;refresh()};
  $('#clear').onclick=()=>{
    closePreview();
    records.clear();results.clear();hitOrder.length=0;hitSet.clear();tileMap.clear();
    $('#gallery').replaceChildren();activeKey=null;
    refresh();
  };
  function close(){
    closed=true;closePreview();clearInterval(clock);observer.disconnect();events.abort();clearTimeout(timer);cancelAnimationFrame(frame);
    host.remove();delete globalThis.xfeet;
  }
  $('#close').onclick=close;
  $('#restart').onclick=refresh;
  $('#review').onclick=()=>{
    for(const item of items)extra.add(item.key);
    paused=false;$('#pause').textContent='暂停';update();pump();
  };
  $('#prev').onclick=()=>move(-1);
  $('#next').onclick=()=>move(1);
  $('#mPrev').onclick=()=>move(-1);
  $('#mNext').onclick=()=>move(1);
  $('#mClose').onclick=closePreview;
  $('#modal').onclick=e=>{if(e.target===$('#modal'))closePreview()};
  $('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'继续':'暂停';update();pump()};
  const opts={signal:events.signal,capture:true};
  window.addEventListener('scroll',()=>{redraw();schedule()},opts);
  window.addEventListener('resize',schedule,opts);
  document.addEventListener('load',e=>{if(e.target.tagName==='IMG')schedule()},opts);
  window.addEventListener('keydown',e=>{
    if(e.target.isContentEditable || e.target.closest?.('input,textarea,select,[role="textbox"]') || e.ctrlKey || e.metaKey || e.altKey)return;
    if(e.key==='Escape'){
      if(previewKey)closePreview();
      else close();
    } else if((e.key==='Enter' || (previewKey && (e.key==='ArrowLeft' || e.key==='ArrowRight'))) && hitOrder.length){
      move(e.key==='ArrowLeft' || e.shiftKey ? -1 : 1);
    } else return;
    e.preventDefault();e.stopPropagation();
  },opts);
  globalThis.xfeet={refresh};collect();
})();
