let single=false,worker, idle, serial=Promise.resolve();
function release(){worker?.terminate();worker=null}
  function detect({url,lower,gpu,precise}){
  clearTimeout(idle);
  worker ??= new Worker(single?'inference.mjs?single':'inference.mjs',{type:'module'});
  return new Promise(resolve=>{
    const timer=setTimeout(()=>fail('推理超时，已重置模型'),120000);
    function finish(data){
      clearTimeout(timer);
      idle=setTimeout(release,180000);
      resolve(data);
    }
    function fail(error){release();finish({error})}
    worker.onerror=e=>fail(e.message || '推理线程启动失败');
    worker.onmessage=e=>{
      if(e.data.retrySingle && !single){
        single=true;clearTimeout(timer);release();
        resolve(detect({url,lower,gpu,precise}));return;
      }
      finish(e.data);
    };
    worker.postMessage({url,lower,gpu,precise});
  });
}
chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  if(m?.to!=='model' || sender.id!==chrome.runtime.id || sender.tab) return;
  serial=serial.then(()=>detect(m)).then(reply).catch(e=>reply({error:e.message}));
  return true;
});
