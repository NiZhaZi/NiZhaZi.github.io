/* Stock tracks work over https: and file:. Personal replacements stay in this browser. */
window.OceanAudio = (() => {
  const tracks = {
    reef: {name:'礁间晨光', file:'assets/audio/music-reef.mp3'},
    blue: {name:'蓝水航线', file:'assets/audio/music-blue.mp3'},
    deep: {name:'深水回声', file:'assets/audio/music-deep.mp3'}
  };
  const clamp = value => Math.max(0, Math.min(1, Number(value)||0));
  function trackForMap(map) { return map>=6?'deep':(map===3||map===5?'blue':'reef'); }
  let database;
  function openStore() {
    if(!database) database=new Promise((resolve,reject)=>{
      try {
        const request=indexedDB.open('ocean-feast-audio',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('overrides');
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
        request.onblocked=()=>reject(new Error('音频存储暂时不可用'));
      } catch(error){reject(error);}
    });
    return database;
  }
  async function stored(key, mode, value) {
    const db=await openStore();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('overrides',mode==='read'?'readonly':'readwrite');
      const table=tx.objectStore('overrides');
      const request=mode==='read'?table.get(key):mode==='delete'?table.delete(key):table.put(value,key);
      tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error||request.error);
    });
  }
  function validateFile(url) {
    return new Promise((resolve,reject)=>{
      const audio=new Audio();
      const finish=ok=>{clearTimeout(timer);audio.onloadedmetadata=null;audio.onerror=null;audio.removeAttribute('src');audio.load();
        if(ok)resolve();else reject(new Error('浏览器无法播放该文件。请试试 MP3、WAV 或 Ogg。'));};
      const timer=setTimeout(()=>finish(false),8000);
      audio.preload='metadata';audio.onloadedmetadata=()=>finish(Number.isFinite(audio.duration)&&audio.duration>0);audio.onerror=()=>finish(false);audio.src=url;
    });
  }
  class Engine {
    constructor(){
      this.enabled=true;this.volume=.56;this.musicVolume=.65;this.effectsVolume=.85;this.musicEnabled=true;
      this.ctx=null;this.map=0;this.running=false;this.previewing=false;this.unlocked=false;
      this.stock={};this.personal={};this.voices=new Map();this.playVersion=0;this.edits={music:0,gulp:0};this.status='准备就绪';
    }
    async restore(){
      await Promise.all(['music','gulp'].map(async slot=>{
        const edit=this.edits[slot];
        try{const file=await stored(slot,'read');if(file?.blob&&edit===this.edits[slot])this.setFile(slot,{name:file.name,url:URL.createObjectURL(file.blob)});}catch{}
      }));
    }
    setFile(slot,file){
      const prior=this.personal[slot];if(file)this.personal[slot]=file;else delete this.personal[slot];
      if(slot==='music')this.syncMusic();else this.clearVoices();
      if(prior)URL.revokeObjectURL(prior.url);
      this.onChange?.();
    }
    async importFile(slot,file){
      const edit=++this.edits[slot],url=URL.createObjectURL(file);
      try{await validateFile(url);}catch(error){URL.revokeObjectURL(url);throw error;}
      if(edit!==this.edits[slot]){URL.revokeObjectURL(url);return null;}
      this.setFile(slot,{url,name:file.name});
      try{await stored(slot,'write',{name:file.name,blob:file});return true;}catch{return false;}
    }
    async resetFile(slot){++this.edits[slot];this.setFile(slot,null);try{await stored(slot,'delete');return true;}catch{return false;}}
    configure(settings){
      this.enabled=!!settings.sound;this.volume=clamp(settings.volume);this.musicEnabled=settings.musicEnabled!==false;
      this.musicVolume=clamp(settings.musicVolume??.65);this.effectsVolume=clamp(settings.effectsVolume??.85);
      if(!this.enabled)this.clearVoices();
      else for(const pool of this.voices.values())for(const voice of pool)voice.volume=this.volume*this.effectsVolume;
      this.syncMusic();
    }
    unlock(){
      this.unlocked=true;
      if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{}}
      if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{});
      if(this.running||this.previewing)this.syncMusic();
    }
    scene(map, running){this.map=map;this.running=running;this.previewing=false;this.syncMusic();}
    previewMusic(map){this.map=map;this.previewing=!this.previewing;this.syncMusic();}
    stopPreview(){if(this.previewing){this.previewing=false;this.syncMusic();}}
    trackLabel(){return this.personal.music?.name||tracks[trackForMap(this.map)].name;}
    syncMusic(){
      const shouldPlay=this.enabled&&this.musicEnabled&&this.musicVolume>0&&(this.running||this.previewing)&&this.unlocked;
      const src=this.personal.music?.url||tracks[trackForMap(this.map)].file;
      if(!shouldPlay){if(this.music){this.playVersion++;this.music.pause();}this.status='已暂停';this.onChange?.();return;}
      if(!this.music){this.music=new Audio();this.music.loop=true;this.music.preload='auto';}
      this.music.volume=this.volume*this.musicVolume;
      if(this.musicSource!==src){this.music.pause();this.music.src=src;this.musicSource=src;this.playVersion++;}
      if(!this.music.paused){this.status='正在播放';this.onChange?.();return;}
      const version=++this.playVersion;this.status='载入中';
      this.music.play().then(()=>{if(version===this.playVersion){this.status='正在播放';this.onChange?.();}}).catch(()=>{if(version===this.playVersion){this.status='未播放，点击试听';this.onChange?.();}});
    }
    clearVoices(){for(const pool of this.voices.values())for(const voice of pool){voice.pause();voice.removeAttribute('src');voice.load();}this.voices.clear();}
    eat(chain, size=38){
      if(!this.enabled||!this.unlocked||this.effectsVolume<=0)return;
      const band=size<52?'small':size<94?'medium':'large';const source=this.personal.gulp?.url||'assets/audio/gulp-'+band+'.wav';
      let pool=this.voices.get(source);if(!pool){pool=[];this.voices.set(source,pool);}
      let voice=pool.find(a=>a.paused||a.ended);
      if(!voice&&pool.length<3){voice=new Audio(source);voice.preload='auto';pool.push(voice);}
      if(!voice){voice=pool.shift();pool.push(voice);voice.pause();}
      voice.volume=this.volume*this.effectsVolume;voice.playbackRate=this.personal.gulp?1:1+Math.min(chain-1,8)*.022;
      voice.currentTime=0;voice.play().catch(()=>{});
    }
    tone(freq,length=.08,type='sine',gain=.10,end){
      if(!this.enabled||!this.ctx||this.effectsVolume<=0)return;
      try{const c=this.ctx,o=c.createOscillator(),a=c.createGain(),now=c.currentTime;o.type=type;o.frequency.setValueAtTime(freq,now);if(end)o.frequency.exponentialRampToValueAtTime(end,now+length);a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(Math.max(.00011,gain*this.volume*this.effectsVolume),now+.012);a.gain.exponentialRampToValueAtTime(.0001,now+length+.02);o.connect(a);a.connect(c.destination);o.start(now);o.stop(now+length+.03);}catch{}
    }
    hit(){this.tone(150,.3,'triangle',.18,50);}
    dash(){this.tone(240,.16,'sine',.08,70);}
    win(){[0,110,220,360].forEach((delay,i)=>setTimeout(()=>this.tone([523,659,784,1047][i],.3,'sine',.14),delay));}
  }
  return {Engine,trackForMap,tracks};
})();
