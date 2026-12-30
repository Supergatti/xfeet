(()=>{
  if(globalThis.xfeet){globalThis.xfeet.refresh();return}
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'closed'});
  document.documentElement.append(host);
  root.innerHTML=`<style>
  :host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;color-scheme:dark;font:13px "Segoe UI","PingFang SC","Microsoft YaHei UI",system-ui,sans-serif}
  aside{pointer-events:auto;position:absolute;right:18px;top:18px;width:min(332px,calc(100vw - 36px));padding:15px;background:rgba(18,21,28,.96);color:#f5f7fb;box-shadow:0 18px 46px rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.11);border-radius:18px;backdrop-filter:blur(16px)}
  header,section,footer{display:flex;align-items:center;gap:7px}
  .brand{display:flex;align-items:center;gap:8px;margin-right:auto}
  .dot{width:10px;height:10px;border-radius:50%;background:#4af2c8;box-shadow:0 0 10px #4af2c8aa}
  .dot.busy{animation:pulse 1.3s ease-in-out infinite}
  strong{font:700 17px system-ui;letter-spacing:-.4px}
  button{border:none;border-radius:9px;background:rgba(255,255,255,.09);color:inherit;cursor:pointer;font:inherit;height:30px;min-width:30px;padding:0 9px;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:background .14s,border-color .14s,color .14s}
  button:hover:not(:disabled){background:rgba(255,255,255,.18)}button:disabled{opacity:.35;cursor:default}
  .accel{height:26px;padding:0 9px;border-radius:999px;font-size:11px;font-weight:600;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#cdd5e1}
  .accel.on{border-color:rgba(74,242,200,.42);background:rgba(74,242,200,.14);color:#6df7d4}
  .accel.testing{border-color:rgba(255,203,113,.45);background:rgba(255,203,113,.14);color:#ffd992}
  .spin{width:11px;height:11px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:rot .75s linear infinite;display:inline-block}
  section{margin-top:12px}b{font-size:16px;font-weight:650;margin-right:auto;font-variant-numeric:tabular-nums;color:#f5f7fb}
  .bar{position:relative;width:100%;height:4px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin:10px 0 8px}
  .bar i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#4af2c8,#38bdf8);transition:width .25s ease}
  .bar.loading i{width:38%!important;animation:slide 1.1s ease-in-out infinite}
  footer{justify-content:space-between;color:#9da7b8;font-size:11.5px}
  .notice{margin-top:8px;padding:7px 10px;border-radius:9px;background:rgba(255,203,113,.12);border:1px solid rgba(255,203,113,.24);color:#ffe0a3;font-size:11.5px;line-height:1.45}
  .notice[hidden]{display:none}
  .box{position:absolute;box-sizing:border-box;border:2px solid #4af2c8;background:#4af2c820;border-radius:6px;box-shadow:0 0 0 1px #061214a0}
  .box.current{border:3px solid #ff90af;background:#ff90af24}
  .gal-head{display:flex;align-items:center;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.09);font-size:12px;color:#cfd6e2}
  .gal-head button{height:25px;font-size:11.5px;padding:0 9px}
  #gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:252px;overflow-y:auto;margin-top:9px;padding-right:2px}
  #gallery[hidden]{display:none}
  #gallery:empty::after{content:"向下浏览页面，发现的图片会自动出现在这里";grid-column:1/-1;text-align:center;color:#7e8899;font-size:11.5px;line-height:1.6;padding:22px 10px}
  .tile{position:relative;aspect-ratio:1/1;border-radius:9px;overflow:hidden;background:#0d1016;border:2px solid transparent;cursor:pointer;transition:border-color .14s,transform .14s}
  .tile:hover{border-color:rgba(74,242,200,.55);transform:translateY(-1px)}
  .tile.active{border-color:#4af2c8;box-shadow:0 0 0 1px #4af2c866}
  .tile img{width:100%;height:100%;object-fit:cover;display:block}
  .tile .idx{position:absolute;left:4px;top:4px;padding:1px 5px;border-radius:5px;background:rgba(9,12,18,.78);color:#6df7d4;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}
  .tile .pose{position:absolute;left:4px;bottom:4px;padding:1px 5px;border-radius:5px;background:rgba(9,12,18,.78);color:#dce7ff;font-size:9.5px}
  .tile .open{position:absolute;right:4px;bottom:4px;padding:2px 5px;border-radius:5px;background:rgba(9,12,18,.8);color:#ffd0de;font-size:10px;text-decoration:none}
  .tile .open:hover{background:#ff90af;color:#1a0d12}
  .tile .zoom{position:absolute;right:4px;top:4px;width:21px;height:21px;min-width:0;padding:0;border-radius:6px;background:rgba(9,12,18,.78);color:#fff;font-size:11px;opacity:0;transition:opacity .12s}
  .tile:hover .zoom{opacity:1}
  .tools{display:flex;gap:6px;margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.08)}
  .tools button{flex:1;height:29px;font-size:12px}
  #modal{pointer-events:auto;position:fixed;inset:0;background:rgba(6,8,14,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;z-index:2147483647;backdrop-filter:blur(8px)}
  #modal[hidden]{display:none}
  .m-bar{display:flex;align-items:center;gap:10px;margin-bottom:12px;color:#edf0f5;font-size:13px}
  .m-bar a{color:#6df7d4;text-decoration:none;padding:5px 10px;border-radius:8px;background:rgba(255,255,255,.1)}
  .m-bar a:hover{background:rgba(255,255,255,.2)}
  .m-stage{position:relative;max-width:min(88vw,1100px);max-height:78vh;display:inline-flex;border-radius:11px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.65)}
  .m-stage img{display:block;max-width:min(88vw,1100px);max-height:78vh;width:auto;height:auto;object-fit:contain}
  .m-boxes{position:absolute;inset:0;pointer-events:none}
  @keyframes rot{to{transform:rotate(360deg)}}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
  @keyframes slide{0%{transform:translateX(-110%)}100%{transform:translateX(280%)}}
  </style>
  <main></main>
  <aside>
    <header>
      <div class="brand"><span class="dot" id="orb"></span><strong>xfeet</strong></div>
      <button id="accel" class="accel" title="切换显卡加速 / 标准模式">⚡ 尝试加速</button>
      <button id="pause" title="暂停或继续扫描">暂停</button>
      <button id="close" title="关闭 (Esc)">×</button>
    </header>
    <section>
      <b id="position">正在准备…</b>
      <button id="prev" title="上一张 (Shift + Enter)">↑</button>
      <button id="next" title="下一张 (Enter)">↓</button>
    </section>
    <div class="bar" id="bar"><i id="barFill"></i></div>
    <footer><span id="count">等待图片</span><span id="speed"></span></footer>
    <div class="notice" id="notice" hidden></div>
    <div class="gal-head">
      <span id="galTitle">发现图集 · 0 张</span>
      <div style="display:flex;gap:5px">
        <button id="review" title="对当前页图片做更细致的放大检查">深度查找</button>
        <button id="toggleGal">收起</button>
      </div>
    </div>
    <div id="gallery"></div>
    <div class="tools">
      <button id="restart">重新扫描</button>
      <button id="clear">清空列表</button>
    </div>
  </aside>
  <div id="modal" hidden>
    <div class="m-bar">
      <span id="mTitle"></span>
      <button id="mPrev">← 上一张</button>
      <button id="mNext">下一张 →</button>
      <a id="mLink" target="_blank" rel="noopener noreferrer">打开原帖 ↗</a>
      <button id="mClose">关闭</button>
    </div>
    <div class="m-stage"><img id="mImg" referrerpolicy="no-referrer"><div class="m-boxes" id="mBoxes"></div></div>
  </div>`;

  const $=q=>root.querySelector(q), results=new Map(), events=new AbortController();
  let version=0,wantGPU=false,gpuActive=false,testingGPU=false,elapsed=0,galCollapsed=false,noticeTimer=0;
  const records=new Map(), extra=new Set(), retry=new Set();
  const hitOrder=[], hitSet=new Set(), tileMap=new Map();
  let items=[],liveMap=new Map(),activeKey=null,previewKey=null,paused=false,busy=false,closed=false,timer,frame;

  const urlOf=img=>img.currentSrc || img.src;
  const visible=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
  function showNotice(msg){
    clearTimeout(noticeTimer);
    const el=$('#notice');
    el.textContent=msg;el.hidden=!msg;
    if(msg) noticeTimer=setTimeout(()=>{el.hidden=true},4500);
  }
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
      zoom.className='zoom';zoom.type='button';zoom.textContent='⤢';zoom.title='查看大图';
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
    $('#mTitle').textContent='#'+(pos+1)+' / '+hitOrder.length+(poseText?' · '+poseText:'');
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

  function focusHit(key){
    activeKey=key;
    const tile=tileMap.get(key);
    if(tile && !galCollapsed)tile.scrollIntoView({block:'nearest',behavior:'smooth'});
    const img=liveMap.get(key);
    if(img && img.isConnected){
      if(previewKey)openPreview(key);
      else img.scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});
    } else {
      openPreview(key);
    }
    update();
  }

  function move(delta){
    if(!hitOrder.length)return;
    const idx=activeKey?hitOrder.indexOf(activeKey):-1;
    const nextIdx=idx<0?(delta>0?0:hitOrder.length-1):(idx+delta+hitOrder.length)%hitOrder.length;
    focusHit(hitOrder[nextIdx]);
  }

  function updateAccel(){
    const btn=$('#accel');
    btn.classList.toggle('on', gpuActive && !testingGPU);
    btn.classList.toggle('testing', testingGPU);
    if(testingGPU) btn.innerHTML='<span class="spin"></span>检测加速中…';
    else if(gpuActive) btn.textContent='⚡ 显卡加速中';
    else btn.textContent='⚡ 尝试加速';
  }

  function update(){
    if(closed)return;
    const pending=items.filter(i=>!results.has(i.key));
    const todo=new Set(pending.map(i=>i.key)).size;
    const total=results.size+todo;
    const curPos=activeKey?hitOrder.indexOf(activeKey):-1;
    $('#orb').classList.toggle('busy', busy && !paused);
    $('#position').textContent=curPos>=0?'第 '+(curPos+1)+' / '+hitOrder.length+' 张':hitOrder.length?'找到 '+hitOrder.length+' 张':busy||todo?'正在查找…':results.size?'暂未发现':'等待图片';
    $('#galTitle').textContent='发现图集 · '+hitOrder.length+' 张';
    $('#count').textContent=paused?'已暂停':todo?'已扫描 '+results.size+' / '+total+' 张':results.size?'已扫描 '+results.size+' 张 · 下滑继续发现':'滑动页面开始查找';
    $('#speed').textContent=elapsed?(elapsed/1000).toFixed(1)+' 秒/张':'';
    $('#bar').classList.toggle('loading', testingGPU || (busy && !results.size));
    $('#barFill').style.width=(total?Math.round((results.size/total)*100):0)+'%';
    $('#prev').disabled=$('#next').disabled=!hitOrder.length;
    $('#review').textContent=extra.size?'查找中 '+extra.size:'深度查找';
    $('#review').disabled=!!extra.size||!items.length;
    updateAccel();
    appendTiles();
    if(previewKey && !$('#modal').hidden && results.has(previewKey))openPreview(previewKey);
    redraw();
  }

  async function pump(){
    if(busy||paused||closed)return;
    const pending=items.filter(i=>(!results.has(i.key)||retry.has(i.key))&&i.img.isConnected);
    const next=pending.find(i=>visible(i.img)) || pending[0];
    const lower=!next;
    const key=next?.key||extra.values().next().value;
    if(!key){if(testingGPU){testingGPU=false;update()}return}
    const url=records.get(key).url;
    const requestVersion=version;
    busy=true;update();
    try{
      const data=await chrome.runtime.sendMessage({to:'background',url,lower,gpu:wantGPU});
      if(closed||version!==requestVersion)return;
      if(!data||data.error)throw Error(data?.error||'请重载扩展后重试');
      if(testingGPU){
        testingGPU=false;
        if(data.gpuActive){gpuActive=true;showNotice('已开启显卡加速')}
        else {wantGPU=false;gpuActive=false;showNotice('当前浏览器暂不支持显卡加速，已保持标准模式')}
      } else {
        gpuActive=!!data.gpuActive;
      }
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
      elapsed=data.ms;
    }catch(e){
      if(version===requestVersion){
        testingGPU=false;
        results.set(key,{...results.get(key),error:e.message});
      }
    }finally{
      if(version===requestVersion)(lower?extra:retry).delete(key);
      busy=false;if(!closed){update();pump()}
    }
  }

  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});
  function refresh(){
    version++;retry.clear();extra.clear();paused=false;$('#pause').textContent='暂停';
    for(const item of items)retry.add(item.key);
    collect();
  }
  $('#toggleGal').onclick=()=>{
    galCollapsed=!galCollapsed;
    $('#gallery').hidden=galCollapsed;
    $('#toggleGal').textContent=galCollapsed?'展开':'收起';
  };
  $('#accel').onclick=()=>{
    if(testingGPU)return;
    if(wantGPU || gpuActive){
      wantGPU=false;gpuActive=false;
      showNotice('已切回标准模式');
      refresh();
    } else {
      wantGPU=true;testingGPU=true;
      showNotice('正在检测显卡加速…');
      refresh();
    }
  };
  $('#clear').onclick=()=>{
    closePreview();
    records.clear();results.clear();hitOrder.length=0;hitSet.clear();tileMap.clear();
    $('#gallery').replaceChildren();activeKey=null;
    refresh();
  };
  function close(){
    closed=true;closePreview();clearTimeout(noticeTimer);observer.disconnect();events.abort();clearTimeout(timer);cancelAnimationFrame(frame);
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
