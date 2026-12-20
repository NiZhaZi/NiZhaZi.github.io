/* Stock tracks work over https: and file:. Personal replacements stay in this browser. */
window.OceanAudio = (() => {
  const tr=window.OceanLocale?.t||((s)=>s);
  const tracks = {
    menu: {name:tr('01 · 主菜单'),file:'assets/audio/soundtrack/01.mp3',gain:.61},
    '02': {name:tr('02 · 浅礁与藻林'),file:'assets/audio/soundtrack/02.mp3',gain:1.42},
    '03': {name:tr('03 · 河口与远洋'),file:'assets/audio/soundtrack/03.mp3',gain:.59},
    '04': {name:tr('04 · 沉船与冰海'),file:'assets/audio/soundtrack/04.mp3',gain:1.7},
    '05': {name:tr('05 · 暮光与深渊'),file:'assets/audio/soundtrack/05.mp3',gain:.64},
    reef: {name:tr('礁间晨光'), file:'assets/audio/music-reef.mp3'},
    blue: {name:tr('蓝水航线'), file:'assets/audio/music-blue.mp3'},
    deep: {name:tr('深水回声'), file:'assets/audio/music-deep.mp3'}
  };
  const clamp = value => Math.max(0, Math.min(1, Number(value)||0));
  function trackForMap(map,classic=true) {
    if(classic)return ['02','03','04','05'][Math.floor(map/2)]||'02';
    return map>=6?'deep':(map===3||map===5?'blue':'reef'); }
  // The attached Xbox 360 WAV set, including unused cues for audition only.
  const samples={
    playerEat:tr('吞食小鱼'),eatGulp:tr('吞咽大鱼'),bite1:tr('咬合 1'),bite2:tr('咬合 2'),bite3:tr('咬合 3'),bite4:tr('咬合 4'),
    playerDash:tr('冲刺'),playerSuck:tr('吸食'),playerGrow:tr('成长'),playerStunned:tr('水母眩晕'),pufferBounce:tr('河豚弹开'),
    starPickup:tr('拾取海星'),oysterPearl:tr('砗磲珍珠'),barracudaWarn:tr('大魣追击'),schoolBonus:tr('鱼群奖励'),
    feedingFrenzyChime:tr('连吃提示'),feedingFrenzy:tr('吞食狂潮语音'),doubleFrenzy:tr('双倍狂潮语音'),furyStart:tr('狂潮开始'),furyEnd:tr('狂潮结束'),
    playerSpawn:tr('出生'),playerDie:tr('损失生命'),stageIntro:tr('进入关卡'),stageClear:tr('关卡完成'),gameOver:tr('游戏结束'),
    mouseDown:tr('点击'),mouseOver:tr('悬停'),waterLoop:tr('水下环声'),waterAmb1:tr('水下环境 1'),waterAmb2:tr('水下环境 2'),
    bubbles1:tr('气泡 1'),bubbles2:tr('气泡 2'),bubbleLoop:tr('气泡环声'),wave1:tr('海浪 1'),wave2:tr('海浪 2'),
    mermaid:tr('美人鱼'),angerLureLoop:tr('诱饵'),freeLife:tr('额外生命'),mineExplode:tr('水雷'),playerPoison:tr('中毒'),
    speedStart:tr('加速开始'),speedEnd:tr('加速结束'),stunBubble:tr('眩晕气泡')
  };
  const pathFor=name=>'assets/audio/classic/'+name+'.wav';
  const levels={playerDash:.46,playerEat:.72,playerSuck:.72,playerGrow:.55,playerSpawn:.76,stageIntro:.68,
    stageClear:.54,gameOver:.55,mouseDown:.18,mouseOver:.33,feedingFrenzy:.55,doubleFrenzy:.55,
    feedingFrenzyChime:.36,furyStart:.3,furyEnd:.34,schoolBonus:.44,waterLoop:.28,
    waterAmb1:.19,waterAmb2:.18,wave1:.16,wave2:.16,bubbles1:.46,bubbles2:.52};
  let database;
  function openStore() {
    if(!database) database=new Promise((resolve,reject)=>{
      try {
        const request=indexedDB.open('ocean-feast-audio',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('overrides');
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
        request.onblocked=()=>reject(new Error(tr('音频存储暂时不可用')));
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
        if(ok)resolve();else reject(new Error(tr('浏览器无法播放该文件。请试试 MP3、WAV 或 Ogg。')));};
      const timer=setTimeout(()=>finish(false),8000);
      audio.preload='metadata';audio.onloadedmetadata=()=>finish(Number.isFinite(audio.duration)&&audio.duration>0);audio.onerror=()=>finish(false);audio.src=url;
    });
  }
  class Engine {
    constructor(){
      this.enabled=true;this.volume=.56;this.musicVolume=.65;this.effectsVolume=.85;this.musicEnabled=true;
      this.ctx=null;this.map=0;this.running=false;this.previewing=false;this.unlocked=false;
      this.classicMusic=true;this.menu=false;this.previewKey=null;this.classic=true;this.lastCue=new Map();this.personal={};this.voices=new Map();this.playVersion=0;this.edits={music:0,gulp:0};this.status=tr('准备就绪');
    }
    async restore(){
      await Promise.all(['music','gulp'].map(async slot=>{
        const edit=this.edits[slot];
        try{const file=await stored(slot,'read');if(file?.blob&&edit===this.edits[slot])this.setFile(slot,{name:file.name,url:URL.createObjectURL(file.blob)});}catch{}
      }));
    }
    setFile(slot,file){
      const prior=this.personal[slot];if(file)this.personal[slot]=file;else delete this.personal[slot];
      if(slot==='music')this.syncMusic();else{this.clearVoices();this.syncWater();}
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
      const classic=settings.classicEffects!==false;
      if(classic!==this.classic)this.clearVoices();
      this.classic=classic;this.classicMusic=settings.classicMusic!==false;
      this.enabled=!!settings.sound;this.volume=clamp(settings.volume);this.musicEnabled=settings.musicEnabled!==false;
      this.musicVolume=clamp(settings.musicVolume??.65);this.effectsVolume=clamp(settings.effectsVolume??.85);
      if(!this.enabled)this.clearVoices();
      else for(const pool of this.voices.values())for(const voice of pool)voice.volume=this.volume*this.effectsVolume*(voice.mix??1);
      this.syncWater();
      this.syncMusic();
    }
    unlock(){
      this.unlocked=true;
      if(!this.ctx){try{this.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{}}
      if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{});
      if(this.running||this.previewing||this.menu)this.syncMusic();
    }
    showMenu(map){
      this.menu=true;this.running=false;this.map=map;this.previewing=false;
      this.syncMusic();
    }
    scene(map,running){
      this.menu=false;
      this.map=map;this.running=running;this.previewing=false;
      this.stopEffects();this.syncWater();this.syncMusic();
      if(running&&this.enabled&&this.classic&&this.unlocked&&this.effectsVolume&&this.volume){
        // Keep the first bite and controls responsive on a cold network cache.
        for(const name of ['playerEat','playerDash','playerSuck','starPickup','stageClear']){
          const src=pathFor(name);
          if(!this.voices.has(src)){
            const voice=new Audio(src);voice.preload='auto';this.voices.set(src,[voice]);
          }
        }
      }
    }
    syncWater(){
      if(this.enabled&&this.classic&&this.running&&this.unlocked&&this.effectsVolume>0&&this.volume>0){
        if(!this.water||this.water.paused)this.water=this.playFile(pathFor('waterLoop'),levels.waterLoop,1,1,true);
      }else if(this.water){this.water.pause();this.water=null;}
    }
    stopEffects(){
      for(const pool of this.voices.values())for(const voice of pool)voice.pause();
      this.water=null;this.stopSample();this.lastCue.clear();
    }
    stopSample(){
      if(this.sample){this.sample.pause();this.sample.onended=null;this.sample=null;this.syncMusic();}
    }
    listen(key){
      this.stopSample();
      if(!Object.hasOwn(samples,key))return;
      const voice=this.playFile(pathFor(key),Math.min(1,(levels[key]??1)*1.3));
      if(!voice)return;
      this.sample=voice;voice.onended=()=>this.stopSample();this.syncMusic();
    }
    previewMusic(map,key=null){
      this.map=map;
      this.previewing=!(this.previewing&&key===this.previewKey);
      this.previewKey=key;this.syncMusic();
    }
    stopPreview(){this.stopSample();if(this.previewing){this.previewing=false;this.syncMusic();}}
    track(){
      if(this.previewing&&Object.hasOwn(tracks,this.previewKey))return tracks[this.previewKey];
      if(this.personal.music)return {...this.personal.music,file:this.personal.music.url};
      const key=this.menu&&this.classicMusic?'menu':trackForMap(this.map,this.classicMusic);
      return tracks[key];
    }
    trackLabel(){return this.track().name;}
    syncMusic(){
      const shouldPlay=this.enabled&&this.musicEnabled&&this.musicVolume>0&&this.volume>0&&!this.sample&&
        (this.running||this.previewing||this.menu)&&this.unlocked&&!globalThis.document?.hidden;
      const {file:src,gain=1}=this.track();
      if(!shouldPlay){if(this.music){this.playVersion++;this.music.pause();}this.status=tr('已暂停');this.onChange?.();return;}
      if(!this.music){this.music=new Audio();this.music.loop=true;this.music.preload='auto';}
      this.music.volume=clamp(this.volume*this.musicVolume*gain);
      if(this.musicSource!==src){this.music.pause();this.music.src=src;this.musicSource=src;this.playVersion++;}
      if(!this.music.paused){this.status=tr('正在播放');this.onChange?.();return;}
      const version=++this.playVersion;this.status=tr('载入中');
      this.music.play().then(()=>{if(version===this.playVersion){this.status=tr('正在播放');this.onChange?.();}}).catch(()=>{if(version===this.playVersion){this.status=tr('未播放，点击试听');this.onChange?.();}});
    }
    clearVoices(){
      this.stopEffects();
      for(const pool of this.voices.values())for(const voice of pool){voice.removeAttribute('src');voice.load();}
      this.voices.clear();
    }
    playFile(source,mix=1,rate=1,limit=1,loop=false){
      if(!this.enabled||!this.unlocked||!this.effectsVolume||!this.volume)return null;
      let pool=this.voices.get(source);if(!pool){pool=[];this.voices.set(source,pool);}
      let voice=pool.find(a=>a.paused||a.ended);
      if(!voice&&pool.length<limit){voice=new Audio(source);voice.preload='auto';pool.push(voice);}
      if(!voice){voice=pool.shift();pool.push(voice);voice.pause();}
      voice.mix=mix;voice.volume=clamp(this.volume*this.effectsVolume*mix);
      voice.loop=loop;voice.playbackRate=rate;voice.currentTime=0;
      voice.play().catch(()=>{if(voice===this.sample)this.stopSample()});
      return voice;
    }
    cue(key,mix=1,interval=0){
      if(!this.classic||!this.enabled||!this.unlocked||!Object.hasOwn(samples,key))return;
      const now=performance.now();
      if(now-(this.lastCue.get(key)??-Infinity)<interval)return;
      this.lastCue.set(key,now);
      return this.playFile(pathFor(key),(levels[key]??1)*mix);
    }
    eat(chain,size=38){
      if(this.personal.gulp)return this.playFile(this.personal.gulp.url,1,1,3);
      if(this.classic){
        const key=size<52?'playerEat':size<94?'bite'+(1+(chain-1)%4):'eatGulp';
        return this.playFile(pathFor(key),levels[key]??.92,1,3);
      }
      const band=size<52?'small':size<94?'medium':'large';
      return this.playFile('assets/audio/gulp-'+band+'.wav',1,1+Math.min(chain-1,8)*.022,3);
    }
    effect(key,...fallback){if(this.classic)this.cue(key);else this.tone(...fallback);}
    frenzy(chain){
      if(!this.classic){this.tone(850,.35,'triangle',.07,1250);return;}
      this.cue('furyStart');this.cue(chain>=20?'doubleFrenzy':'feedingFrenzy');
    }
    tone(freq,length=.08,type='sine',gain=.10,end){
      if(!this.enabled||!this.ctx||this.effectsVolume<=0)return;
      try{const c=this.ctx,o=c.createOscillator(),a=c.createGain(),now=c.currentTime;o.type=type;o.frequency.setValueAtTime(freq,now);if(end)o.frequency.exponentialRampToValueAtTime(end,now+length);a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(Math.max(.00011,gain*this.volume*this.effectsVolume),now+.012);a.gain.exponentialRampToValueAtTime(.0001,now+length+.02);o.connect(a);a.connect(c.destination);o.start(now);o.stop(now+length+.03);}catch{}
    }
    hit(){this.effect('playerDie',150,.3,'triangle',.18,50);}
    dash(){this.effect('playerDash',240,.16,'sine',.08,70);}
    win(){if(this.classic)return this.cue('stageClear');[0,110,220,360].forEach((delay,i)=>setTimeout(()=>this.tone([523,659,784,1047][i],.3,'sine',.14),delay));}
  }
  return {Engine,trackForMap,tracks,samples};
})();
