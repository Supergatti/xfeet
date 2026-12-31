const isX = url => /^https:\/\/(www\.)?(x\.com|twitter\.com)\//.test(url || '');
chrome.action.onClicked.addListener(async tab => {
  const tabId = tab.id;
  try {
    if (!isX(tab.url)) throw Error('请在 X 时间线打开 xfeet');
    await chrome.scripting.executeScript({target:{tabId},files:['scan.js']});
    await chrome.action.setBadgeText({tabId,text:''});
    await chrome.action.setTitle({tabId,title:'xfeet · 扫描 X 图片'});
  } catch(e) {
    await chrome.action.setBadgeText({tabId,text:'!'});
    await chrome.action.setTitle({tabId,title:e.message});
  }
});

let creating;
async function ensureHost(){
  const url=chrome.runtime.getURL('host.html');
  if ((await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[url]})).length) return;
  creating ??= chrome.offscreen.createDocument({
    url, reasons:['WORKERS'], justification:'在独立线程复用本地 ONNX 模型，避免阻塞时间线滚动'
  }).finally(()=>{creating=null});
  await creating;
}

chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  if(m?.to!=='background' || sender.id!==chrome.runtime.id || !sender.tab || !isX(sender.url)) return;
  if(!/^https:\/\/pbs\.twimg\.com\/media\/[\w.-]+(?:\?[^#]*)?$/.test(m.url)){
    reply({error:'不支持的图片地址'});return;
  }
  const keepAlive=setInterval(()=>{chrome.runtime.getPlatformInfo(()=>{})},15000);
  ensureHost().then(()=>chrome.runtime.sendMessage({to:'model',url:m.url,lower:m.lower===true,gpu:m.gpu===true,precise:m.precise===true}))
    .then(reply).catch(e=>reply({error:e.message})).finally(()=>clearInterval(keepAlive));
  return true;
});
