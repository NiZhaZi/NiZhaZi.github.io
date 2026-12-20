// Assemble a standalone copy from the same-origin public game resources.
// The build supplies the ZIP headers and compressed code. Only static media
// are fetched here, never a user's saved progress, audio imports or settings.
window.OceanOffline=(()=>{
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function prepare(progress){
    const response=await fetch('offline-bundle.json',{cache:'no-cache'});
    if(!response.ok)throw Error('Missing download index');
    const {parts,tail,filename,bytes}=await response.json();
    const output=new Array(parts.length*2+1);
    let next=0,done=0;
    const ac=new AbortController();
    async function worker(){
      while(next<parts.length){
        const i=next++,{header,url,integrity,size}=parts[i];
        const file=await fetch(url,{integrity,mode:'same-origin',signal:ac.signal});
        if(!file.ok)throw Error('Missing game resource');
        const blob=await file.blob();
        if(blob.size!==size)throw Error('Incomplete game resource');
        output[i*2]=decode(header);output[i*2+1]=blob;
        progress(++done/parts.length);
      }
    }
    try{await Promise.all(Array.from({length:6},worker))}
    catch(e){ac.abort();throw e}
    output[output.length-1]=decode(tail);
    const blob=new Blob(output,{type:'application/zip'});
    if(blob.size!==bytes)throw Error('Incomplete archive');
    return {blob,filename};
  }
  function install(){
    if(!/^https?:$/.test(location.protocol))return;
    const tr=OceanLocale.t,el=id=>document.getElementById(id);
    const button=el('offlineBtn'),link=el('offlineSave'),status=el('offlineStatus');
    el('offlineActions').classList.remove('hidden');
    button.onclick=async()=>{
      const progress=p=>{status.textContent=tr('准备中')+' '+Math.floor(100*p)+'%'};
      button.disabled=true;progress(0);
      try{
        const {blob,filename}=await prepare(progress);
        link.download=filename;link.href=URL.createObjectURL(blob);
        link.textContent=tr('保存 ZIP')+' · '+Math.ceil(blob.size/1e6)+' MB';
        status.textContent=tr('解压后打开 index.html');
        button.classList.add('hidden');link.classList.remove('hidden');
        if(document.activeElement===button)link.focus();
      }catch{
        status.textContent=tr('准备失败，请刷新重试');button.disabled=false;
      }
    };
  }
  return {install,prepare};
})();
