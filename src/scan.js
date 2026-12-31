(()=>{
  if(globalThis.xfeet){globalThis.xfeet.refresh();return}
  const host=document.createElement('div');
  const panelId='xfeet-panel-'+chrome.runtime.id;
  document.getElementById(panelId)?.remove();
  host.id=panelId;
  const root=host.attachShadow({mode:'closed'});
  document.documentElement.append(host);
  root.innerHTML=`<style>
  :host{all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;color-scheme:dark;font:13px "Segoe UI","PingFang SC","Microsoft YaHei UI",system-ui,sans-serif}
  aside{pointer-events:auto;position:fixed;right:16px;top:16px;width:min(336px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;padding:13px 14px;background:rgba(16,19,26,.94);color:#f4f7fb;box-shadow:0 18px 48px rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.11);border-radius:16px;backdrop-filter:blur(16px);box-sizing:border-box}
  aside[hidden]{display:none}
  #miniBall{pointer-events:auto;position:fixed;right:18px;bottom:24px;height:44px;min-width:44px;padding:0 13px;border-radius:999px;background:rgba(16,19,26,.94);border:1.5px solid rgba(74,242,200,.48);color:#f4f7fb;box-shadow:0 12px 32px rgba(0,0,0,.58),0 0 14px rgba(74,242,200,.16);backdrop-filter:blur(14px);display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:grab;user-select:none;font:700 13px system-ui;font-variant-numeric:tabular-nums;transition:border-color .15s,box-shadow .15s,transform .12s}
  #miniBall:hover{border-color:#4af2c8;box-shadow:0 12px 34px rgba(0,0,0,.65),0 0 18px rgba(74,242,200,.32);transform:scale(1.04)}
  #miniBall:active{cursor:grabbing;transform:scale(.98)}
  #miniBall[hidden]{display:none}
  header{display:flex;align-items:center;gap:6px;cursor:grab;user-select:none;flex:none}
  header:active{cursor:grabbing}
  .brand{display:flex;align-items:center;gap:7px;margin-right:auto}
  .dot{width:9px;height:9px;border-radius:50%;background:#4af2c8;box-shadow:0 0 10px #4af2c8aa;flex:none}
  .dot.busy{animation:pulse 1.3s ease-in-out infinite}
  strong{font:700 16px system-ui;letter-spacing:-.3px}
  button{border:none;border-radius:8px;background:rgba(255,255,255,.08);color:inherit;cursor:pointer;font:inherit;height:28px;min-width:28px;padding:0 8px;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:background .14s,border-color .14s,color .14s}
  button:hover:not(:disabled){background:rgba(255,255,255,.17)}button:disabled{opacity:.32;cursor:default}
  .accel{height:25px;padding:0 9px;border-radius:999px;font-size:11px;font-weight:600;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.06);color:#cfd7e3}
  .accel.on{border-color:rgba(74,242,200,.45);background:rgba(74,242,200,.14);color:#6df7d4}
  .accel.testing{border-color:rgba(255,203,113,.45);background:rgba(255,203,113,.14);color:#ffd992}
  .spin{width:10px;height:10px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;animation:rot .75s linear infinite;display:inline-block}
  .nav-row{display:flex;align-items:center;gap:6px;margin-top:11px;flex:none}
  .nav-row b{font-size:15px;font-weight:650;margin-right:auto;font-variant-numeric:tabular-nums;color:#f5f7fb}
  .bar{position:relative;width:100%;height:3.5px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden;margin:9px 0 6px;flex:none}
  .bar i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#4af2c8,#38bdf8);transition:width .25s ease}
  .bar.loading i{width:38%!important;animation:slide 1.1s ease-in-out infinite}
  .meta-row{display:flex;align-items:center;justify-content:space-between;color:#939eae;font-size:11.5px;flex:none}
  .notice{margin-top:8px;padding:6px 10px;border-radius:8px;background:rgba(255,203,113,.12);border:1px solid rgba(255,203,113,.24);color:#ffe0a3;font-size:11.5px;line-height:1.45;word-break:break-word;flex:none}
  .notice.error{background:rgba(248,113,113,.14);border-color:rgba(248,113,113,.38);color:#ffb4b4}
  .notice[hidden]{display:none}
  .box{position:fixed;box-sizing:border-box;border:2px solid #4af2c8;background:#4af2c81c;border-radius:6px;box-shadow:0 0 0 1px rgba(4,12,16,.65)}
  .box.current{border:3px solid #ff8fb1;background:#ff8fb120}
  .card-hit{position:fixed;box-sizing:border-box;border:2px solid rgba(74,242,200,.78);border-radius:12px;box-shadow:inset 0 0 0 1px rgba(4,12,16,.45),0 0 10px rgba(74,242,200,.24);pointer-events:none}
  .card-hit.current{border-color:#ff8fb1;box-shadow:inset 0 0 0 1px rgba(4,12,16,.45),0 0 14px rgba(255,143,177,.35)}
  .edge-arrow{position:fixed;pointer-events:auto;cursor:pointer;width:24px;height:24px;min-width:0;padding:0;border-radius:999px;border:1.5px solid #4af2c8;background:rgba(9,13,20,.88);color:#6df7d4;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;line-height:1;box-shadow:0 4px 12px rgba(0,0,0,.55);transition:transform .12s,background .12s,color .12s}
  .edge-arrow:hover{background:#4af2c8;color:#052018;transform:scale(1.12)}
  .edge-arrow.current{border-color:#ff8fb1;color:#ff9ec0}
  .edge-arrow.current:hover{background:#ff8fb1;color:#230712}
  .gal-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.08);font-size:12px;color:#cfd6e2;flex:none}
  .gal-actions{display:flex;align-items:center;gap:4px}
  .gal-actions button{height:24px;font-size:11px;padding:0 7px;border-radius:6px}
  #gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;flex:1 1 auto;min-height:0;max-height:min(320px,44vh);overflow-y:auto;margin-top:8px;padding-right:2px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}
  #gallery[hidden]{display:none}
  #gallery:empty::after{content:"向下浏览页面，发现的图片会自动出现在这里";grid-column:1/-1;text-align:center;color:#7e8899;font-size:11.5px;line-height:1.6;padding:20px 10px}
  .tile{position:relative;aspect-ratio:1/1;border-radius:9px;overflow:hidden;background:#0d1016;border:2px solid transparent;cursor:pointer;transition:border-color .14s,transform .12s}
  .tile:hover{border-color:rgba(74,242,200,.55);transform:translateY(-1px)}
  .tile.active{border-color:#4af2c8;box-shadow:0 0 0 1px #4af2c866}
  .tile img{width:100%;height:100%;object-fit:cover;display:block}
  .tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,8,12,.36) 0%,transparent 35%,transparent 62%,rgba(6,8,12,.68) 100%);pointer-events:none}
  .tile .idx{position:absolute;left:4px;top:4px;z-index:2;padding:1px 5px;border-radius:5px;background:rgba(9,12,18,.78);color:#6df7d4;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums}
  .tile .pose{position:absolute;left:4px;bottom:4px;z-index:2;padding:1px 5px;border-radius:5px;background:rgba(9,12,18,.76);color:#e4ecff;font-size:9.5px;line-height:1.25}
  .tile .tile-acts{position:absolute;right:4px;top:4px;z-index:2;display:flex;gap:3px;opacity:0;transition:opacity .12s}
  .tile:hover .tile-acts,.tile.active .tile-acts{opacity:1}
  .tile .act-btn{width:22px;height:22px;min-width:0;padding:0;border-radius:6px;background:rgba(9,12,18,.82);color:#f3f6fc;font-size:11px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .tile .act-btn:hover{background:#4af2c8;color:#062018}
  #modal{pointer-events:auto;position:fixed;inset:0;background:rgba(6,8,14,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;z-index:2147483647;backdrop-filter:blur(8px)}
  #modal[hidden]{display:none}
  .m-bar{display:flex;align-items:center;gap:10px;margin-bottom:12px;color:#edf0f5;font-size:13px}
  .m-bar a{color:#6df7d4;text-decoration:none;padding:5px 10px;border-radius:8px;background:rgba(255,255,255,.1)}
  .m-bar a:hover{background:rgba(255,255,255,.2)}
  .m-stage{position:relative;max-width:min(88vw,1100px);max-height:78vh;display:inline-flex;border-radius:11px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.65)}
  .m-stage img{display:block;max-width:min(88vw,1100px);max-height:78vh;width:auto;height:auto;object-fit:contain}
  .m-boxes{position:absolute;inset:0;pointer-events:none}
  .m-boxes .box{position:absolute}
  @keyframes rot{to{transform:rotate(360deg)}}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.82)}}
  @keyframes slide{0%{transform:translateX(-110%)}100%{transform:translateX(280%)}}
  </style>
  <main></main>
  <aside id="panel">
    <header id="dragHead">
      <div class="brand"><span class="dot" id="orb"></span><strong>xfeet</strong><small>v${chrome.runtime.getManifest().version}</small></div>
      <button id="accel" class="accel" title="切换显卡加速 / 标准模式">⚡ 尝试加速</button>
      <button id="pause" title="暂停或继续扫描">暂停</button>
      <button id="minimize" title="最小化为悬浮球">−</button>
      <button id="close" title="关闭 (Esc)">×</button>
    </header>
    <div class="nav-row">
      <b id="position">正在准备…</b>
      <button id="prev" title="上一张 (Shift + Enter)">↑</button>
      <button id="next" title="下一张 (Enter)">↓</button>
    </div>
    <div class="bar" id="bar"><i id="barFill"></i></div>
    <div class="meta-row"><span id="count">等待图片</span><span id="speed"></span></div>
    <div class="notice" id="notice" hidden></div>
    <div class="gal-head">
      <span id="galTitle">发现 0 张</span>
      <div class="gal-actions">
        <button id="modeBtn" title="切换快速模式（流畅）或精准模式（双模型更全面）">快速模式</button>
        <button id="restart" title="重新扫描当前页">重扫</button>
        <button id="clear" title="清空列表">清空</button>
        <button id="toggleGal">收起</button>
      </div>
    </div>
    <div id="gallery"></div>
  </aside>
  <button id="miniBall" type="button" hidden title="点击展开 xfeet（可拖动）"><span class="dot" id="miniOrb"></span><span id="miniCount">0</span></button>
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

  const $=q=>root.querySelector(q), pageStates=new Map(), inferenceCache=new Map(), tileMap=new Map(), events=new AbortController();
  let version=0,wantGPU=false,gpuActive=false,testingGPU=false,precise=false,elapsed=0,galCollapsed=false,minimized=false,noticeTimer=0;
  let currentPageKey='',state=null,lastHref=location.href,lastModalSig='';
  let items=[],liveMap=new Map(),previewKey=null,pendingJump=null,jumpTimer=0,paused=false,busy=false,closed=false,timer,frame,urlTimer;

  function createPageState(){
    return {
      precise,
      records:new Map(),
      results:new Map(),
      hitOrder:[],
      hitSet:new Set(),
      retry:new Set(),
      activeKey:null,
      scrollTop:0
    };
  }
  function pageKeyOf(){
    const p=location.pathname, s=location.search;
    // Keep the underlying timeline page when X opens its own photo/video lightbox overlay.
    if(currentPageKey && /\/status\/\d+\/(photo|video)\/\d+\/?$/.test(p)) return currentPageKey;
    return p+s;
  }
  function cacheKeyOf(key, isPrecise){return (isPrecise?'1:':'0:')+key}
  const imageSizes=new Map([['thumb',150],['small',680],['medium',1200],['large',2048],['orig',Infinity]]);
  function imageSize(url){
    const name=new URL(url).searchParams.get('name') || '';
    const dims=/^(\d+)x(\d+)$/.exec(name);
    if(dims)return Math.max(Number(dims[1]),Number(dims[2]));
    return imageSizes.get(name) ?? 0;
  }
  function compareHit(aKey, bKey){
    const a=state.records.get(aKey), b=state.records.get(bKey);
    const ay=a?.y ?? 1e12, by=b?.y ?? 1e12;
    if(Math.abs(ay-by)>16) return ay-by;
    const ax=a?.x ?? 0, bx=b?.x ?? 0;
    if(ax!==bx) return ax-bx;
    return aKey<bKey?-1:aKey>bKey?1:0;
  }
  function insertHitSorted(key){
    if(state.hitSet.has(key)) return;
    state.hitSet.add(key);
    state.hitOrder.push(key);
    state.hitOrder.sort(compareHit);
  }
  function syncPage(){
    const nextKey=pageKeyOf();
    if(state && nextKey===currentPageKey) return false;
    if(state) state.scrollTop=$('#gallery').scrollTop;
    clearTimeout(jumpTimer);
    pendingJump=null;
    closePreview();
    version++;
    items=[];
    liveMap=new Map();
    currentPageKey=nextKey;
    state=pageStates.get(nextKey);
    if(!state){
      state=createPageState();
      pageStates.set(nextKey,state);
    }
    if(state.precise!==precise){
      state.precise=precise;
      state.retry=new Set(state.records.keys());
    }
    tileMap.clear();
    const gal=$('#gallery');
    gal.replaceChildren();
    syncTiles();
    gal.scrollTop=state.scrollTop||0;
    redraw();
    return true;
  }

  const urlOf=img=>img.currentSrc || img.src;

  // Dynamically measure any sticky top header (search bar + 热门/最新 tablist) overlapping this photo horizontally.
  function stickyHeaderBottom(imgRect){
    let b=0;
    for(const el of document.querySelectorAll('[role="tablist"], [data-testid="SearchBox_Search_Input"]')){
      const r=el.getBoundingClientRect();
      if(r.width>40 && r.height>10 && r.top>=-6 && r.bottom>b && r.bottom<220 && r.right>imgRect.left && r.left<imgRect.right){
        b=Math.ceil(r.bottom)+1;
      }
    }
    return b;
  }

  function activeModal(){
    const modals=document.querySelectorAll('[aria-modal="true"], [role="dialog"]');
    for(let i=modals.length-1;i>=0;i--){
      const m=modals[i];
      const mr=m.getBoundingClientRect();
      if(mr.width<120 || mr.height<120) continue;
      for(const img of m.querySelectorAll('img')){
        if(/^https:\/\/pbs\.twimg\.com\/media\//.test(urlOf(img))) return m;
      }
    }
    return null;
  }

  function fitModeOf(img, style, inModal){
    if(style.opacity==='0'){
      const bg=img.parentElement?.querySelector('div[style*="background-image"]') || img.previousElementSibling;
      if(bg){
        const bs=getComputedStyle(bg).backgroundSize;
        if(bs==='contain' || bs==='cover') return bs;
      }
      if(inModal) return 'contain';
      if(img.closest('[data-testid="tweetPhoto"]')) return 'cover';
    }
    if(style.objectFit==='cover' || style.objectFit==='contain') return style.objectFit;
    return inModal ? 'contain' : style.objectFit;
  }

  function modalSignature(modal){
    if(!modal) return '';
    let sig='M';
    for(const img of modal.querySelectorAll('img')){
      const url=urlOf(img);
      if(!/^https:\/\/pbs\.twimg\.com\/media\//.test(url)) continue;
      const r=img.getBoundingClientRect();
      if(r.width<20 || r.height<20 || r.right<=0 || r.left>=innerWidth || r.bottom<=0 || r.top>=innerHeight) continue;
      sig+='|'+url.slice(-24)+':'+Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.width)+','+Math.round(r.height)+','+img.naturalWidth;
    }
    return sig;
  }

  // Compute the exact visible clip rectangle of an image by intersecting every overflow-clipping ancestor
  // plus any sticky top bar (Search bar / 热门-最新 tabs) directly above the photo.
  function clipRectOf(img, inModal=false){
    const r=img.getBoundingClientRect();
    let left=Math.max(0,r.left), top=Math.max(0,r.top), right=Math.min(innerWidth,r.right), bottom=Math.min(innerHeight,r.bottom);
    if(right<=left || bottom<=top) return null;
    let el=img.parentElement;
    while(el && el!==document.documentElement){
      const cs=getComputedStyle(el);
      if(/hidden|clip|scroll|auto/.test(cs.overflowX+' '+cs.overflowY)){
        const cr=el.getBoundingClientRect();
        if(cr.width>0 && cr.height>0){
          left=Math.max(left,cr.left);
          top=Math.max(top,cr.top);
          right=Math.min(right,cr.right);
          bottom=Math.min(bottom,cr.bottom);
          if(right<=left || bottom<=top) return null;
        }
      }
      el=el.parentElement;
    }
    if(!inModal){
      const headerBottom=stickyHeaderBottom(r);
      if(headerBottom>0){
        top=Math.max(top,headerBottom);
        if(bottom<=top) return null;
      }
    }
    return {left,top,right,bottom,imgRect:r};
  }
  const visible=img=>!!clipRectOf(img);

  function showNotice(msg, isError=false){
    clearTimeout(noticeTimer);
    noticeTimer=0;
    const el=$('#notice');
    el.textContent=msg;
    el.classList.toggle('error', isError);
    el.hidden=!msg;
    if(msg && !isError) noticeTimer=setTimeout(()=>{noticeTimer=0;update()},4500);
  }
  function postURL(img){
    const a=img.closest('a[href*="/status/"]') || img.closest('article')?.querySelector('time')?.closest('a');
    if(!a)return '';
    const u=new URL(a.href,location.href);
    return u.origin===location.origin && /\/status\/\d+/.test(u.pathname)?u.origin+u.pathname:'';
  }
  function mediaKey(url){
    return new URL(url).pathname.replace(/\.(jpe?g|webp|png|avif)$/i,'');
  }
  function collect(){
    if(closed)return;
    syncPage();
    items=[];
    liveMap=new Map();
    const modal=activeModal();
    const cPrefix=precise?'1:':'0:';
    for(const img of document.images){
      const url=urlOf(img);
      if(!/^https:\/\/pbs\.twimg\.com\/media\//.test(url))continue;
      const inModal=!!(modal && modal.contains(img));
      const rect=img.getBoundingClientRect();
      if(!rect.width||!rect.height)continue;
      const inViewport=rect.right>0 && rect.left<innerWidth && rect.bottom>0 && rect.top<innerHeight;
      if(inModal && !inViewport)continue;
      const key=mediaKey(url);
      const old=state.records.get(key);
      const post=postURL(img)||old?.post||'';
      const y=inModal&&old?old.y:Math.round(window.scrollY+rect.top);
      const x=inModal&&old?old.x:Math.round(rect.left);
      const size=imageSize(url);
      const upgrade=old && url!==old.url && size>old.size;
      const best=old && !upgrade ? old : {url,size};
      state.records.set(key,{url:best.url,size:best.size,post,y,x});
      // Keep queued keys even after X unmounts their images.
      if(upgrade) state.retry.add(key);
      if(!old && !state.retry.has(key)){
        const cached=inferenceCache.get(cPrefix+key);
        if(cached?.url===best.url){
          state.results.set(key,cached.data);
          if(cached.data.boxes.length) insertHitSorted(key);
        }else state.retry.add(key);
      }
      if(inModal || !liveMap.has(key)) liveMap.set(key,img);
      if(!modal || inModal) items.push({img,url,key});
    }
    items.sort((a,b)=>compareHit(a.key,b.key));
    if(state.hitOrder.length>1) state.hitOrder.sort(compareHit);
    update();pump();
  }
  function schedule(){
    // Continuous scrolling must not postpone collection indefinitely.
    if(timer==null)timer=setTimeout(()=>{timer=null;collect()},120);
  }

  function redraw(){
    if(frame||closed||!state)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const layer=$('main');layer.replaceChildren();
      const modal=activeModal();
      for(const key of state.hitOrder){
        const img=liveMap.get(key);
        if(!img || !img.isConnected || !img.naturalWidth)continue;
        if(modal && !modal.contains(img))continue;
        const clip=clipRectOf(img, !!modal);
        if(!clip)continue;
        const rect=clip.imgRect;
        const style=getComputedStyle(img);
        const fit=fitModeOf(img, style, !!modal);
        let w=rect.width,h=rect.height;
        if(fit==='cover'||fit==='contain'){
          const scale=(fit==='cover'?Math.max:Math.min)(w/img.naturalWidth,h/img.naturalHeight);
          w=img.naturalWidth*scale;h=img.naturalHeight*scale;
        }
        const [px,py]=style.objectPosition.split(' ').map(v=>v.endsWith('%')?parseFloat(v)/100:.5);
        const ox=rect.left+(rect.width-w)*px,oy=rect.top+(rect.height-h)*py;
        const isCurrent=key===state.activeKey;
        let hasOffscreen=false;
        const arrows=new Map();
        for(const box of state.results.get(key)?.boxes||[]){
          const bx0=ox+w*box.x, by0=oy+h*box.y, bx1=ox+w*box.r, by1=oy+h*box.b;
          const x=Math.max(clip.left,bx0), y=Math.max(clip.top,by0);
          const right=Math.min(clip.right,bx1), bottom=Math.min(clip.bottom,by1);
          const visW=Math.max(0,right-x), visH=Math.max(0,bottom-y);
          const fullArea=Math.max(1,(bx1-bx0)*(by1-by0));
          const visRatio=(visW*visH)/fullArea;
          if(visW>=18 && visH>=18 && visRatio>=0.35){
            const div=document.createElement('div');
            div.className=isCurrent?'box current':'box';
            div.style.cssText='left:'+x+'px;top:'+y+'px;width:'+visW+'px;height:'+visH+'px';
            layer.append(div);
          } else {
            hasOffscreen=true;
            const cx=(bx0+bx1)/2, cy=(by0+by1)/2;
            const clampX=Math.max(clip.left+16,Math.min(clip.right-16,cx));
            const clampY=Math.max(clip.top+16,Math.min(clip.bottom-16,cy));
            if(cx>clip.right || bx1>clip.right+4) arrows.set('R',{glyph:'→',ax:clip.right-16,ay:clampY});
            else if(cx<clip.left || bx0<clip.left-4) arrows.set('L',{glyph:'←',ax:clip.left+16,ay:clampY});
            else if(cy>clip.bottom || by1>clip.bottom+4) arrows.set('D',{glyph:'↓',ax:clampX,ay:clip.bottom-16});
            else if(cy<clip.top || by0<clip.top-4) arrows.set('U',{glyph:'↑',ax:clampX,ay:clip.top+16});
          }
        }
        if(hasOffscreen && clip.right-clip.left>=24 && clip.bottom-clip.top>=24){
          const frameDiv=document.createElement('div');
          frameDiv.className=isCurrent?'card-hit current':'card-hit';
          frameDiv.style.cssText='left:'+clip.left+'px;top:'+clip.top+'px;width:'+(clip.right-clip.left)+'px;height:'+(clip.bottom-clip.top)+'px';
          layer.append(frameDiv);
          for(const {glyph,ax,ay} of arrows.values()){
            const btn=document.createElement('button');
            btn.type='button';
            btn.className=isCurrent?'edge-arrow current':'edge-arrow';
            btn.textContent=glyph;
            btn.style.cssText='left:'+(ax-12)+'px;top:'+(ay-12)+'px';
            btn.onclick=ev=>{ev.stopPropagation();cancelJump();state.activeKey=key;openPreview(key);update()};
            layer.append(btn);
          }
        }
      }
    });
  }

  function createTile(key, rec){
    const tile=document.createElement('div');
    tile.className='tile';
    tile.dataset.key=key;
    const img=document.createElement('img');
    img.src=rec.url;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';
    const idx=document.createElement('span');
    idx.className='idx';
    const acts=document.createElement('div');
    acts.className='tile-acts';
    const zoom=document.createElement('button');
    zoom.className='act-btn';zoom.type='button';zoom.textContent='⤢';zoom.title='查看大图';
    zoom.onclick=ev=>{ev.stopPropagation();cancelJump();state.activeKey=key;openPreview(key);update()};
    const link=document.createElement('a');
    link.className='act-btn';link.textContent='↗';link.title=rec.post?'打开原帖':'打开原图';
    link.href=rec.post||rec.url;link.target='_blank';link.rel='noopener noreferrer';
    link.onclick=ev=>ev.stopPropagation();
    acts.append(zoom,link);
    tile.onclick=()=>focusHit(key);
    tile.append(img,idx,acts);
    return tile;
  }

  function syncTiles(){
    const gal=$('#gallery');
    for(const [k,tile] of tileMap){
      if(!state.hitSet.has(k)){
        tile.remove();
        tileMap.delete(k);
      }
    }
    for(let i=0;i<state.hitOrder.length;i++){
      const key=state.hitOrder[i], rec=state.records.get(key);
      if(!rec)continue;
      let tile=tileMap.get(key);
      if(!tile){
        tile=createTile(key,rec);
        tileMap.set(key,tile);
      }
      const link=tile.querySelector('a');
      if(link && link.href!==(rec.post||rec.url)){
        link.href=rec.post||rec.url;
        link.title=rec.post?'打开原帖':'打开原图';
      }
      const thumb=tile.querySelector('img');
      if(thumb && thumb.src!==rec.url)thumb.src=rec.url;
      const idxEl=tile.querySelector('.idx');
      const label='#'+(i+1);
      if(idxEl && idxEl.textContent!==label) idxEl.textContent=label;
      const poseText=state.results.get(key)?.pose||'';
      let poseEl=tile.querySelector('.pose');
      if(poseText){
        if(!poseEl){
          poseEl=document.createElement('span');
          poseEl.className='pose';
          tile.append(poseEl);
        }
        if(poseEl.textContent!==poseText) poseEl.textContent=poseText;
      } else if(poseEl){
        poseEl.remove();
      }
      if(gal.children[i]!==tile){
        gal.insertBefore(tile, gal.children[i]||null);
      }
      tile.classList.toggle('active', key===state.activeKey);
    }
  }

  function openPreview(key){
    const rec=state.records.get(key);
    if(!rec)return;
    previewKey=key;
    const pos=state.hitOrder.indexOf(key);
    const poseText=state.results.get(key)?.pose;
    $('#mTitle').textContent='#'+(pos+1)+' / '+state.hitOrder.length+(poseText?' · '+poseText:'');
    $('#mLink').href=rec.post||rec.url;
    $('#mLink').textContent=rec.post?'打开原帖 ↗':'打开原图 ↗';
    if($('#mImg').src!==rec.url)$('#mImg').src=rec.url;
    const mBoxes=$('#mBoxes');mBoxes.replaceChildren();
    for(const box of state.results.get(key)?.boxes||[]){
      const d=document.createElement('div');
      d.className='box';
      d.style.cssText='left:'+(box.x*100)+'%;top:'+(box.y*100)+'%;width:'+((box.r-box.x)*100)+'%;height:'+((box.b-box.y)*100)+'%';
      mBoxes.append(d);
    }
    $('#modal').hidden=false;
  }
  function closePreview(){previewKey=null;$('#modal').hidden=true;$('#mImg').removeAttribute('src')}

  function cancelJump(){
    clearTimeout(jumpTimer);
    pendingJump=null;
  }
  function statusId(url){return url?.match(/\/status\/(\d+)/)?.[1]}
  function focusHit(key){
    cancelJump();
    const rec=state.records.get(key);
    if(!rec)return;
    const tile=tileMap.get(key);
    if(tile && !galCollapsed)tile.scrollIntoView({block:'nearest',behavior:'smooth'});
    if(previewKey){
      state.activeKey=key;
      openPreview(key);
      update();
      return;
    }
    const jump=pendingJump={key};
    const postId=statusId(rec.post), deadline=Date.now()+4000;
    const original=new Map(Array.from(state.records,([id,r])=>[id,r.y]));
    let lastGuess=null, lastTop=null, stable=0, lastImage=null;
    state.activeKey=null;
    update();
    function poll(){
      if(closed || pendingJump!==jump)return;
      syncPage();
      if(pendingJump!==jump)return;
      if(Date.now()>=deadline){
        cancelJump();
        showNotice('未能定位图片，时间线可能已变化。请点击缩略图的 ↗ 打开原帖或原图。');
        update();
        return;
      }
      // X can reuse a connected node for a different post. Verify its current identity.
      const modal=activeModal();
      let target=null,nearest=Infinity,shift=0;
      for(const img of document.images){
        if(!img.isConnected || (modal && !modal.contains(img)))continue;
        const url=urlOf(img);
        if(!url.startsWith('https://pbs.twimg.com/media/'))continue;
        const id=mediaKey(url);
        if(id!==key){
          const old=original.get(id);
          const distance=Math.abs(old-rec.y);
          if(distance<nearest){
            const r=img.getBoundingClientRect();
            if(r.width && r.height){
              nearest=distance;
              shift=(window.scrollY||0)+r.top-old;
            }
          }
          continue;
        }
        if(postId && statusId(postURL(img))!==postId)continue;
        const r=img.getBoundingClientRect();
        if(r.width && r.height){target=img;break}
      }
      if(target){
        const rect=target.getBoundingClientRect();
        if(target!==lastImage || lastTop===null || Math.abs(rect.top-lastTop)>3){
          target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
          stable=0;
        }else{
          const clip=clipRectOf(target,!!modal);
          const visible=clip && clip.bottom-clip.top>=Math.min(80,rect.height*.5);
          stable=visible?stable+1:0;
          if(stable>=2){
            cancelJump();
            state.activeKey=key;
            collect();
            return;
          }
        }
        lastImage=target;
        lastTop=target.getBoundingClientRect().top;
      }else{
        lastImage=null;
        stable=0;
        // The saved coordinate is only a hint to remount a virtualized post.
        const guess=Math.max(0,rec.y+shift-innerHeight*.35);
        if(!modal && Number.isFinite(guess) && (lastGuess===null ||
            (nearest<Infinity && Math.abs(guess-lastGuess)>48))){
          lastGuess=guess;
          window.scrollTo({top:guess,behavior:'instant'});
        }
      }
      jumpTimer=setTimeout(poll,140);
    }
    poll();
  }

  function move(delta){
    if(!state.hitOrder.length)return;
    const idx=state.hitOrder.indexOf(pendingJump?.key ?? state.activeKey);
    const nextIdx=idx<0?(delta>0?0:state.hitOrder.length-1):(idx+delta+state.hitOrder.length)%state.hitOrder.length;
    focusHit(state.hitOrder[nextIdx]);
  }

  function updateAccel(){
    const btn=$('#accel');
    btn.classList.toggle('on', gpuActive && !testingGPU);
    btn.classList.toggle('testing', testingGPU);
    if(testingGPU) btn.innerHTML='<span class="spin"></span>检测中…';
    else if(gpuActive) btn.textContent='⚡ 显卡加速';
    else btn.textContent='⚡ 尝试加速';
  }

  function update(){
    if(closed||!state)return;
    const todo=state.retry.size;
    let okCount=0, failCount=0, lastError='';
    for(const [key,v] of state.results){
      if(state.retry.has(key))continue;
      if(v && v.error){failCount++;lastError=v.error}
      else okCount++;
    }
    const done=okCount+failCount;
    const total=done+todo;
    const curPos=state.activeKey?state.hitOrder.indexOf(state.activeKey):-1;
    $('#orb').classList.toggle('busy', busy && !paused);
    $('#miniOrb').classList.toggle('busy', busy && !paused);
    $('#miniCount').textContent=String(state.hitOrder.length);
    $('#position').textContent=pendingJump?'正在定位…':curPos>=0?'第 '+(curPos+1)+' / '+state.hitOrder.length+' 张':state.hitOrder.length?'找到 '+state.hitOrder.length+' 张':busy||todo?'正在查找…':failCount>0&&okCount===0?'推理失败':okCount?'暂未发现':'等待图片';
    $('#galTitle').textContent='发现 '+state.hitOrder.length+' 张';
    const failText=failCount?' · 失败 '+failCount:'';
    $('#count').textContent=paused?'已暂停':todo?'已扫描 '+okCount+' / '+total+' 张'+failText:done?'已扫描 '+okCount+' 张'+failText+' · 下滑继续':'滑动页面开始查找';
    $('#speed').textContent=elapsed?(elapsed/1000).toFixed(1)+' 秒/张':'';
    if(!noticeTimer){
      const el=$('#notice');
      if(failCount>0){
        el.textContent='推理失败 ('+failCount+' 张)：'+lastError;
        el.classList.add('error');
        el.hidden=false;
      } else {
        el.classList.remove('error');
        el.hidden=true;
      }
    }
    $('#bar').classList.toggle('loading', testingGPU || (busy && !done));
    $('#barFill').style.width=(total?Math.round((done/total)*100):0)+'%';
    $('#prev').disabled=$('#next').disabled=!state.hitOrder.length;
    $('#modeBtn').textContent=precise?'精准模式':'快速模式';
    $('#modeBtn').style.color=precise?'#6df7d4':'';
    updateAccel();
    syncTiles();
    if(previewKey && !$('#modal').hidden && state.results.has(previewKey))openPreview(previewKey);
    redraw();
  }

  async function pump(){
    if(busy||paused||closed||!state)return;
    const pending=items.filter(i=>state.retry.has(i.key)&&i.img.isConnected);
    const next=pending.find(i=>visible(i.img)) || pending[0];
    const key=next?.key ?? state.retry.values().next().value;
    if(!key){if(testingGPU){testingGPU=false;update()}return}
    const rec=state.records.get(key);
    if(!rec)return;
    const url=rec.url;
    const targetPageKey=currentPageKey, targetState=state, requestVersion=version, requestPrecise=precise;
    const current=()=>!closed && version===requestVersion && currentPageKey===targetPageKey
      && targetState.records.get(key)?.url===url;
    busy=true;update();
    try{
      if(!contextAlive()){close();return}
      const data=await chrome.runtime.sendMessage({to:'background',url,lower:false,gpu:wantGPU,precise:requestPrecise})
        .catch(e=>{throw Error('后台通信失败：'+e.message)});
      if(!current())return;
      if(data?.error)throw Error(data.error);
      if(!Array.isArray(data?.boxes))throw Error('后台未返回检测结果，请重载扩展并刷新页面');
      const prev=targetState.results.get(key);
      console.debug('[xfeet]',key,{precise:requestPrecise,gpu:data.gpuActive,verified:data.verified,
        width:data.width,height:data.height,peak:data.peak,count:data.boxes.length});
      const fast=requestPrecise && inferenceCache.get(cacheKeyOf(key,false));
      const baseline=fast?.url===url?fast.data.boxes:[];
      const boxes=[...data.boxes,...(prev?.boxes||[]),...baseline].sort((a,b)=>b.score-a.score);
      data.boxes=[];
      for(const a of boxes){
        if(!data.boxes.some(b=>{
          const area=Math.max(0,Math.min(a.r,b.r)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.y,b.y));
          return area/Math.min((a.r-a.x)*(a.b-a.y),(b.r-b.x)*(b.b-b.y))>.6;
        }))data.boxes.push(a);
      }
      data.peak=Math.max(data.peak,prev?.peak||0);
      data.pose=data.pose||prev?.pose||'';
      inferenceCache.set(cacheKeyOf(key, requestPrecise), {url,data});
      if(data.gpuFallback && wantGPU){
        testingGPU=false;wantGPU=false;gpuActive=false;
        showNotice('显卡加速不可用，已自动改用 CPU 完成本次检测');
      }else if(testingGPU){
        testingGPU=false;
        if(data.gpuActive){gpuActive=true;showNotice('已开启显卡加速')}
        else {wantGPU=false;gpuActive=false;showNotice('当前浏览器暂不支持显卡加速，已保持标准模式')}
      } else {
        gpuActive=!!data.gpuActive;
      }
      targetState.results.set(key,data);
      if(data.boxes.length) insertHitSorted(key);
      elapsed=data.ms;
    }catch(e){
      if(current()){
        testingGPU=false;
        const msg=e?.message||String(e);
        if(/extension context invalidated/i.test(msg) || !contextAlive()){
          close();
          return;
        }
        console.warn('[xfeet] 推理失败:', key, msg);
        const prev=targetState.results.get(key);
        targetState.results.set(key,prev?.boxes?.length?prev:{error:msg});
      }
    }finally{
      if(current()) targetState.retry.delete(key);
      busy=false;if(!closed){update();pump()}
    }
  }

  // Draggable floating panel clamped to viewport
  let drag=null;
  $('#dragHead').addEventListener('pointerdown',e=>{
    if(e.target.closest('button'))return;
    const panel=$('#panel'), r=panel.getBoundingClientRect();
    drag={ox:e.clientX-r.left, oy:e.clientY-r.top, w:r.width, h:r.height};
    $('#dragHead').setPointerCapture(e.pointerId);
  });
  $('#dragHead').addEventListener('pointermove',e=>{
    if(!drag)return;
    const panel=$('#panel');
    const left=Math.max(8,Math.min(innerWidth-drag.w-8, e.clientX-drag.ox));
    const top=Math.max(8,Math.min(innerHeight-drag.h-8, e.clientY-drag.oy));
    panel.style.left=left+'px';panel.style.top=top+'px';panel.style.right='auto';
  });
  $('#dragHead').addEventListener('pointerup',e=>{drag=null;try{$('#dragHead').releasePointerCapture(e.pointerId)}catch{}});
  $('#dragHead').addEventListener('pointercancel',()=>{drag=null});

  // Draggable floating orb when minimized (distinguishes drag vs click-to-expand)
  function setMinimized(v){
    minimized=!!v;
    $('#panel').hidden=minimized;
    $('#miniBall').hidden=!minimized;
  }
  $('#minimize').onclick=()=>setMinimized(true);
  let ballDrag=null;
  $('#miniBall').addEventListener('pointerdown',e=>{
    const ball=$('#miniBall'), r=ball.getBoundingClientRect();
    ballDrag={sx:e.clientX, sy:e.clientY, ox:e.clientX-r.left, oy:e.clientY-r.top, w:r.width, h:r.height, moved:false};
    ball.setPointerCapture(e.pointerId);
  });
  $('#miniBall').addEventListener('pointermove',e=>{
    if(!ballDrag)return;
    if(!ballDrag.moved && Math.hypot(e.clientX-ballDrag.sx, e.clientY-ballDrag.sy)>=6) ballDrag.moved=true;
    if(!ballDrag.moved)return;
    const ball=$('#miniBall');
    const left=Math.max(8,Math.min(innerWidth-ballDrag.w-8, e.clientX-ballDrag.ox));
    const top=Math.max(8,Math.min(innerHeight-ballDrag.h-8, e.clientY-ballDrag.oy));
    ball.style.left=left+'px';ball.style.top=top+'px';ball.style.right='auto';ball.style.bottom='auto';
  });
  $('#miniBall').addEventListener('pointerup',e=>{
    const wasMoved=ballDrag?.moved;
    ballDrag=null;
    try{$('#miniBall').releasePointerCapture(e.pointerId)}catch{}
    if(!wasMoved) setMinimized(false);
  });
  $('#miniBall').addEventListener('pointercancel',()=>{ballDrag=null});

  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});
  function refresh(){
    if(minimized) setMinimized(false);
    syncPage();
    version++;state.retry.clear();paused=false;$('#pause').textContent='暂停';
    const cPrefix=precise?'1:':'0:';
    state.precise=precise;
    for(const key of state.records.keys()){
      inferenceCache.delete(cPrefix+key);
      state.retry.add(key);
    }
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
    syncPage();
    closePreview();
    for(const key of state.records.keys()){
      inferenceCache.delete(cacheKeyOf(key,true));
      inferenceCache.delete(cacheKeyOf(key,false));
    }
    cancelJump();
    state.records.clear();state.results.clear();state.hitOrder.length=0;state.hitSet.clear();state.retry.clear();
    state.activeKey=null;state.scrollTop=0;
    tileMap.clear();
    $('#gallery').replaceChildren();
    refresh();
  };
  function contextAlive(){
    try{return !!globalThis.chrome?.runtime?.id && host.isConnected}
    catch{return false}
  }
  function close(){
    if(closed)return;
    closed=true;closePreview();clearTimeout(noticeTimer);clearTimeout(jumpTimer);clearInterval(urlTimer);pendingJump=null;observer.disconnect();events.abort();clearTimeout(timer);cancelAnimationFrame(frame);
    host.remove();delete globalThis.xfeet;
  }
  $('#close').onclick=close;
  $('#restart').onclick=refresh;
  $('#modeBtn').onclick=()=>{
    precise=!precise;
    showNotice(precise?'已切换为精准模式（双模型深度扫描）':'已切换为快速模式（流畅高速）');
    refresh();
  };
  $('#prev').onclick=()=>move(-1);
  $('#next').onclick=()=>move(1);
  $('#mPrev').onclick=()=>move(-1);
  $('#mNext').onclick=()=>move(1);
  $('#mClose').onclick=closePreview;
  $('#modal').onclick=e=>{if(e.target===$('#modal'))closePreview()};
  $('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'继续':'暂停';update();pump()};
  const opts={signal:events.signal,capture:true};
  for(const event of ['wheel','touchstart']){
    window.addEventListener(event,()=>{if(pendingJump){cancelJump();update()}},opts);
  }
  window.addEventListener('scroll',()=>{redraw();schedule()},opts);
  window.addEventListener('resize',()=>{redraw();schedule()},opts);
  window.addEventListener('popstate',()=>schedule(),opts);
  window.addEventListener('hashchange',()=>schedule(),opts);
  document.addEventListener('load',e=>{if(e.target.tagName==='IMG')schedule()},opts);
  window.addEventListener('keydown',e=>{
    if(e.target.isContentEditable || e.target.closest?.('input,textarea,select,[role="textbox"]') || e.ctrlKey || e.metaKey || e.altKey)return;
    if(e.key==='Escape'){
      if(previewKey)closePreview();
      else close();
    } else if((e.key==='Enter' || (previewKey && (e.key==='ArrowLeft' || e.key==='ArrowRight'))) && state?.hitOrder.length){
      move(e.key==='ArrowLeft' || e.shiftKey ? -1 : 1);
    } else return;
    e.preventDefault();e.stopPropagation();
  },opts);
  document.addEventListener('transitionend',()=>{if(activeModal())redraw()},opts);
  urlTimer=setInterval(()=>{
    if(closed)return;
    if(!contextAlive()){close();return}
    const href=location.href;
    const modal=activeModal();
    const sig=modalSignature(modal);
    if(pageKeyOf()!==currentPageKey || href!==lastHref || sig!==lastModalSig){
      lastHref=href;
      lastModalSig=sig;
      collect();
    }
  },220);
  globalThis.xfeet={refresh};collect();
})();
