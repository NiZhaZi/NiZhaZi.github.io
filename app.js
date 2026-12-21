(() => {
  'use strict';
  const tr=window.OceanLocale?.t||((s)=>s);
  const $=id=>document.getElementById(id),D=OceanData,C=OceanCampaign,KEY='ocean-feast-wild-v2';
  const language=$('lang');
  language.value=OceanLocale.preference;
  language.onchange=()=>{
    try{localStorage.setItem(OceanLocale.key,language.value);location.reload()}
    catch{notice(tr('浏览器暂不能保存语言设置。'));language.value=OceanLocale.preference;}
  };
  const defaultSave=()=>({version:2,stars:Array(48).fill(0),best:Array(48).fill(0),seen:[],playerChoice:-1,totalEaten:0,bestChain:0,settings:{sound:true,volume:.52,musicEnabled:true,musicVolume:.65,effectsVolume:.85,classicEffects:true,classicMusic:true,quality:true,labels:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}});
  let save=defaultSave(),storageAvailable=true;
  try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');if(raw&&raw.version===2){save={...save,...raw,settings:{...save.settings,...raw.settings}};save.stars=Array.from({length:48},(_,i)=>Math.max(0,Math.min(3,Number(raw.stars?.[i])||0)));save.best=Array.from({length:48},(_,i)=>Math.max(0,Number(raw.best?.[i])||0));save.seen=Array.isArray(raw.seen)?[...new Set(raw.seen.filter(n=>Number.isInteger(n)&&n>=0&&n<D.species.length))]:[];}}catch{storageAvailable=false;}
  C.restore(save);
  const stageNumber=id=>String(id+1).padStart(2,'0');
  const stageName=l=>tr('第 ')+stageNumber(l.id)+tr(' 关 · ')+l.title;
  let discoveryTimer=null,latestDiscovery=null;
  function persist(){
    if(discoveryTimer!==null){clearTimeout(discoveryTimer);discoveryTimer=null}
    try{localStorage.setItem(KEY,JSON.stringify(save))}catch{if(storageAvailable)notice(tr('浏览器暂不能保存进度，本次仍可正常游玩。'));storageAvailable=false;}}
  // Several nearby fish can enter the field guide on the same tick.
  // Record them synchronously in memory, then save and present the batch once.
  function discover(id){
    if(save.seen.includes(id))return;
    save.seen.push(id);
    if(g.state==='playing')latestDiscovery=id;
    if(discoveryTimer!==null)return;
    discoveryTimer=setTimeout(()=>{
      persist();
      const last=latestDiscovery;latestDiscovery=null;
      if(last===null||g.state!=='playing')return;
      clearTimeout(encounterTimer);
      const toast=$('encounterToast');
      toast.innerHTML='<span>✧</span><div><small>NEW DISCOVERY</small>'+D.species[last].name+'</div>';
      toast.classList.remove('hidden');
      encounterTimer=setTimeout(()=>toast.classList.add('hidden'),2600);
    },160);
  }
  function flushDiscoveries(){if(discoveryTimer!==null)persist()}
  window.addEventListener('pagehide',flushDiscoveries);
  const r=new OceanRender.Renderer($('ocean')),sound=new OceanEngine.AudioEngine();
  const zoneChoice=D.maps.map(()=>0);
  const localMap=()=>D.atZone(mapChoice,zoneChoice[mapChoice]);
  const explore=()=>startGame(mapChoice*6+zoneChoice[mapChoice],'explore');
  let activePreview=null,stageLoad=0,loadingStage=false;
  let view='home',mapChoice=D.levels[C.current(save)].map,filter='all',lastUI=0,toastTimer,encounterTimer,noticeTimer,dialogClose=()=>closeDialog(),lastFocus=null;
  r.quality=save.settings.quality;r.labels=save.settings.labels;r.reduced=save.settings.reduced;r.resize();sound.configure(save.settings);
  const g=new OceanEngine.Game(r,sound,{
    onStart(){
      latestDiscovery=null;
      $('tutorialMode').textContent=g.free?tr('无敌探索 · 光圈标记着你的鱼'):tr('光圈标记着你的鱼');
      $('tutorialGoal').textContent=g.free?tr('已是最大形态，水母会致晕，河豚会弹开'):tr('用嘴吞食小鱼，填满成长条即可过关');
      $('dangerHint').textContent=g.free?tr('河豚会弹开，角色不会死亡'):tr('避开大鱼嘴和闭合的砗磲');
      $('hud').classList.toggle('exploring',g.free);
      $('hud').classList.remove('clearing');
      $('clearTitle').classList.add('hidden');
      $('tutorial').classList.toggle('hidden',!g.free);
      updateHUD(true);
    },
    onApproach(returning){
      if(!returning)$('tutorial').classList.remove('hidden');
    },
    onRespawn(){
      latestDiscovery=null;
      $('tutorial').classList.add('hidden');$('encounterToast').classList.add('hidden');
      clearTimeout(toastTimer);
      const toast=$('gameToast'),timer=document.createElement('small');
      timer.setAttribute('aria-hidden','true');
      toast.replaceChildren(tr('即将重新入水'),timer);
      showRespawnTime(g.respawnWait);toast.classList.add('show');
      updateHUD(true);
    },
    onRespawnTick:showRespawnTime,
    onLanded(){
      // The HUD was populated on entry. Only the two ability states change.
      updateAbilities(g.p);lastUI=performance.now();
    },
    onClear(){
      $('hud').classList.add('clearing');
      $('tutorial').classList.add('hidden');$('encounterToast').classList.add('hidden');
      $('gameToast').classList.remove('show');updateHUD(true);
    },
    onFanfare(){$('clearTitle').classList.remove('hidden')},
    onToast:gameToast,
    onEncounter:discover,
    onPause:showPause,
    onFinish:showResult,
    onUpdate(){updateHUD()}
  });
  function showRespawnTime(seconds){
    const toast=$('gameToast');
    if(seconds<=0){toast.classList.remove('show');return}
    const timer=toast.querySelector('small');
    const text=(Math.ceil(seconds*10-1e-8)/10).toFixed(1)+' '+tr('秒');
    if(timer&&timer.textContent!==text)timer.textContent=text;
  }
  function applySound(){sound.configure(save.settings);$('soundBtn').classList.toggle('muted',!sound.enabled);$('soundBtn').textContent=sound.enabled?'♫':'♪';$('soundBtn').setAttribute('aria-label',sound.enabled?tr('关闭声音'):tr('开启声音'));}
  function notice(text){clearTimeout(noticeTimer);$('notice').textContent=text;$('notice').classList.add('show');noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),3200)}
  function gameToast(title,sub=''){clearTimeout(toastTimer);$('gameToast').textContent=title;if(sub){const small=document.createElement('small');small.textContent=sub;$('gameToast').appendChild(small)}$('gameToast').classList.add('show');toastTimer=setTimeout(()=>$('gameToast').classList.remove('show'),2400)}
  function makeCanvas(w=260,h=140){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function makeSpecimen(id,w=260,h=140){const c=makeCanvas(w,h);r.specimen(c,id);return c;}
  function starsHTML(n){return Array.from({length:3},(_,i)=>'<span class="'+(i<n?'earned':'')+'">'+(i<n?'★':'☆')+'</span>').join('')}
  function showView(next){
    if(next==='jaws'){filter='new';next='codex';}
    if(!['home','worlds','scenes','codex'].includes(next))next='home';
    if(g.phase==='clearing')return;
    if(g.active||g.state==='paused')recordRun(false);
    if(loadingStage){stageLoad++;loadingStage=false;$('loading').classList.add('hidden');}
    r.releaseMap();if(g.state!=='idle')g.stop();view=next;closeDialog();sound.showMenu(mapChoice);$('header').classList.remove('hidden');$('menus').classList.remove('hidden');$('hud').classList.add('hidden');$('shade').classList.remove('playing');$('shade').classList.toggle('subpage',next!=='home');
    document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===next));document.querySelectorAll('.nav').forEach(el=>el.classList.toggle('active',el.dataset.view===next));
    history.replaceState(null,'','#'+(next==='codex'&&filter==='new'?'jaws':next));
    if(next==='scenes')renderScenes();if(next==='worlds')renderWorlds();if(next==='codex')renderCodex();if(next==='home')updateHome();
  }
  function updateHome(){
    const hero=localMap().player,s=D.species[hero];$('heroSpecies').textContent=s.name;$('heroLatin').textContent=s.latin;
    document.querySelectorAll('.rail-card').forEach((b,i)=>{b.classList.toggle('selected',i===mapChoice);b.setAttribute('aria-pressed',i===mapChoice)});
    const level=D.levels[C.current(save)];
    $('campaignLabel').textContent=C.complete(save)?tr('全关通关 · 重玩'):save.cleared?tr('继续闯关'):tr('开始闯关');
    $('campaignHint').textContent=C.complete(save)?tr('选择已通过的关卡'):stageName(level);
    const selected=localMap();$('exploreHint').textContent=(selected.scene?.file?selected.scene.name:selected.region)+tr(' · 最大形态');
  }
  function buildRail(){const rail=$('worldRail');rail.replaceChildren();D.maps.forEach(m=>{const b=document.createElement('button');b.className='rail-card';b.title=m.name;b.setAttribute('aria-label',tr('选择探索海域 · ')+m.name);b.innerHTML='<small>0'+(m.id+1)+'</small><strong>'+m.name+'</strong><span class="arrow">↗</span>';const c=makeCanvas(400,180);r.thumbnail(c,m.id);b.prepend(c);b.onclick=()=>{mapChoice=m.id;updateHome()};rail.appendChild(b)});updateHome()}
  function renderScenes(){
    const grid=$('sceneGrid');
    if(grid.childElementCount)return;
    for(const scene of D.scenes){
      const ids=scene.levels,level=D.levels[ids[0]-1],m=D.forLevel(level);
      const b=document.createElement('button'),art=makeCanvas(920,518);
      const numbers=ids.length===1?stageNumber(level.id):
        ids.length===ids.at(-1)-ids[0]+1?stageNumber(level.id)+'–'+stageNumber(ids.at(-1)-1):
        ids.map(n=>stageNumber(n-1)).join(' / ');
      const where=OceanLocale.english&&ids.length>1?'Levels '+numbers:tr('第 ')+numbers+tr(' 关');
      b.className='scene-card';
      b.setAttribute('aria-label',scene.name+' · '+tr('无敌探索')+' · '+where);
      b.innerHTML='<span class="scene-level">'+where+'</span>'+
        '<span class="scene-name"><strong>'+scene.name+'</strong><small>'+m.name+' · '+m.region+'</small></span>'+
        '<span class="scene-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.7v14.6L19 12z"/></svg></span>';
      r.thumbnail(art,m.id,scene);b.prepend(art);
      b.onclick=()=>startGame(level.id,'explore');
      grid.appendChild(b);
    }
  }
  function renderWorlds(){
    const current=C.current(save),stage=D.levels[current],complete=C.complete(save);
    $('completedCount').textContent=String(save.cleared).padStart(2,'0');
    $('routeState').textContent=complete?tr('已通过全部 48 关'):tr('当前进度 · ')+D.maps[stage.map].name;
    $('routeTitle').textContent=complete?tr('所有海域均可重玩'):stageName(stage);
    $('routePlay').textContent=complete?tr('从第 1 关重玩'):save.cleared?tr('继续闯关'):tr('开始闯关');
    $('routePlay').onclick=()=>startGame(complete?0:current);
    const tabs=$('mapTabs');tabs.replaceChildren();
    for(const m of D.maps){const b=document.createElement('button');b.className='map-tab'+(m.id===mapChoice?' selected':'');b.setAttribute('role','tab');b.setAttribute('aria-selected',m.id===mapChoice);b.innerHTML='<small>0'+(m.id+1)+'</small>'+m.name;b.onclick=()=>{mapChoice=m.id;renderWorlds()};tabs.appendChild(b)}
    const m=localMap(),zones=$('zoneSelect');
    zones.replaceChildren(...m.stops.map(local=>{
      const stop=D.atZone(m.id,local);
      return new Option(stop.region+(stop.scene?' · '+stop.scene.name:''),local);
    }));
    zones.value=zoneChoice[mapChoice];zones.onchange=()=>{zoneChoice[mapChoice]=Number(zones.value);renderWorlds();};
    renderPlayerChoice();r.thumbnail($('worldFeatureImage'),m.id,m.scene);
    $('worldFeatureImage').style.objectPosition=(m.scene?.focus?.[0]??.5)*100+'% center';
    $('worldDepth').textContent=m.depth;
    $('worldEnglish').textContent=m.scene?m.name+' · '+m.region:OceanLocale.english?m.region:m.en;
    $('worldTitle').textContent=m.scene?.name||m.name;
    $('worldDescription').textContent=m.desc;
    const levels=D.levels.filter(l=>l.map===m.id);
    $('worldCompletion').textContent=levels.filter(l=>l.id<save.cleared).length+' / '+levels.length+tr(' 已通过');
    const grid=$('levelGrid');grid.replaceChildren();
    for(const l of levels){
      const b=document.createElement('button'),locked=!C.unlocked(save,l.id),active=!complete&&l.id===current;
      const status=locked?tr('通过第 ')+l.id+tr(' 关解锁'):active?tr('当前关卡'):tr('已通过 · 可重玩');
      const best=save.best[l.id]?tr('最佳 ')+save.best[l.id].toLocaleString()+tr(' 分'):'';
      b.className='level-tile'+(active?' current':'');b.disabled=locked;
      if(active)b.setAttribute('aria-current','step');
      b.setAttribute('aria-label',stageName(l)+tr('，')+D.forLevel(l).region+tr('，')+status+(best?tr('，')+best:''));
      const mark=locked?'<svg class="lock-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>':starsHTML(save.stars[l.id]);
      b.innerHTML='<div class="level-number">'+stageNumber(l.id)+'</div><div class="level-stars">'+mark+'</div><div class="level-title">'+l.title+'</div><div class="level-caption">'+D.forLevel(l).region+(best?'<br>'+best:'')+'</div>';
      b.title=status+' · '+(D.forLevel(l).scene?.name||D.forLevel(l).region)+(best?' · '+best:'');
      if(!locked)b.onclick=()=>startGame(l.id);
      grid.appendChild(b);
    }
    const f=$('mapFauna');f.replaceChildren();[...new Set([m.player,...m.small.slice(0,2),m.medium[0],m.large[0],m.predators[0],...m.ambient])].slice(0,6).forEach(id=>{const b=document.createElement('button');b.className='fauna-peek';b.setAttribute('aria-label',D.species[id].name);b.title=D.species[id].name;b.appendChild(makeSpecimen(id,150,100));b.onclick=()=>showSpecies(id);f.appendChild(b)});
  }
  function renderPlayerChoice(){
    const select=$('playerSelect');select.replaceChildren();
    const choices=[[-1,tr('栖息地推荐 · ')+D.species[localMap().player].name],...D.classicPlayers.map(id=>[id,D.species[id].name+' · '+D.species[id].character])];
    for(const [id,label] of choices){const option=document.createElement('option');option.value=id;option.textContent=label;select.appendChild(option)}
    const selected=D.classicPlayers.includes(Number(save.playerChoice))?Number(save.playerChoice):-1;select.value=selected;
    $('playerChoiceHint').textContent=selected<0?tr('每关按栖息地推荐主角，探索时直接使用最大形态'):tr('所有海域使用所选主角 · 探索时直接使用最大形态');
    select.onchange=()=>{save.playerChoice=Number(select.value);persist();renderPlayerChoice()};
  }
  function renderCodex(){
    $('discoveredCount').textContent=String(save.seen.length).padStart(2,'0');document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('selected',b.dataset.filter===filter));
    const query=$('speciesSearch').value.trim().toLowerCase();const matches=D.species.filter(s=>{const category=filter==='all'||filter==='new'&&s.id>=96||filter==='classic'&&s.classic||filter==='seen'&&save.seen.includes(s.id)||filter==='reef'&&s.maps.some(m=>[0,1,2,4].includes(m))||filter==='pelagic'&&s.maps.some(m=>[3,5].includes(m))||filter==='deep'&&s.maps.some(m=>m>=6);return category&&(!query||(s.name+' '+(s.zh||'')+' '+s.en+' '+s.latin+' '+s.character).toLowerCase().includes(query))});
    const grid=$('speciesGrid');grid.replaceChildren();for(const s of matches){const b=document.createElement('button');b.className='species-card';b.setAttribute('aria-label',tr('查看')+s.name);b.innerHTML='<div class="specimen-id">SPECIMEN '+String(s.id+1).padStart(2,'0')+(save.seen.includes(s.id)?tr('<span class="seen-dot" title="已遇见"></span>'):'')+'</div>';b.appendChild(makeSpecimen(s.id,320,180));const label=document.createElement('div');label.innerHTML='<h3>'+s.name+'</h3><div class="latin">'+s.latin+'</div><div class="species-role">'+D.roleNames[s.role]+(s.classic?tr(' · 一代经典原型'):'')+'</div>';b.appendChild(label);b.onclick=()=>showSpecies(s.id);grid.appendChild(b)}$('emptySpecies').classList.toggle('hidden',matches.length>0);
  }
  function openDialog(html,setup,close){activePreview=null;sound.stopPreview();lastFocus=document.activeElement;const d=$('dialog');d.innerHTML=html;$('dialogBackdrop').classList.remove('hidden');dialogClose=close||(()=>closeDialog());const x=d.querySelector('.dialog-close');if(x)x.onclick=()=>dialogClose();setup?.(d);const f=d.querySelector('button:not(.dialog-close),input,button');f?.focus({preventScroll:true});}
  function closeDialog(){activePreview=null;sound.stopPreview();const wasOpen=!$('dialogBackdrop').classList.contains('hidden');$('dialogBackdrop').classList.add('hidden');$('dialog').replaceChildren();if(wasOpen&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});}
  function showSpecies(id){
    const s=D.species[id],art=OceanSpeciesAssets[id];
    const showJaws=['fish','eel','cetacean','turtle'].includes(art.motion);
    const interaction=id===53?tr('从上方落下，用嘴接住得 500 分'):id===52?tr('开口拾珍珠，闭合会吞食附近的鱼。无敌探索时玩家安全'):s.puffer?tr('鼓胀时不能吞食，接触只会弹开'):s.role==='neutral'?tr('安全的环境生物'):s.role==='hazard'?tr('触碰后眩晕 1.5 秒，不扣生命'):tr('用嘴接触较小猎物，避开大鱼的嘴');
    openDialog(`<button class="dialog-close" aria-label="${tr("关闭")}">×</button>
      <div class="specimen-dialog"><div class="eyebrow">FIELD GUIDE / ${String(id+1).padStart(2,'0')}</div>
      <h2 id="dialogTitle">${s.name}</h2><em>${s.latin}</em><div id="specimenArt"></div>
      <div class="motion-actions" role="group" aria-label="${tr("生物动作")}">
        ${id===52?tr('<button data-action="clam">开合 / 捕食</button>'):`<button data-action="eat">${OceanMotion.actionName(id)}</button><button data-action="swim">${tr("游动")}</button>${s.puffer?tr('<button data-action="puff">膨胀 / 缩回</button>'):''}<button data-action="turn">${tr("转身")}</button>`}
        ${showJaws?tr('<button data-action="jaws">嘴型对照</button>'):''}</div>
      <div class="frame-tools"><button id="toggleFrames" type="button">${tr("暂停")}</button>
        <input id="poseFrame" type="range" min="1" step="1" aria-label="${tr("动作帧")}">
        <output id="frameNumber" for="poseFrame"></output></div>
      <div class="sheet-links"><a href="${art.sheet}" target="_blank" rel="noopener">${tr("查看完整动作图 ↗")}</a>
        <a id="saveSheet" href="${art.sheet}" download="${art.slug}-actions.png">${tr("下载 PNG 图集 ↓")}</a></div>
      <p>${s.note}</p><div class="specimen-info">
        <div><small>${tr("真实原型栖息环境")}</small><strong>${s.habitat}</strong></div>
        <div><small>${tr("游戏中的互动")}</small><strong>${interaction}</strong></div></div>
      <p class="small-note">${tr("出没地点 · ")}${s.id===53?tr('所有海域的下落奖励'):s.regions.join(OceanLocale.english?', ':tr('、'))}<br>
        ${s.en}${s.character?' · '+s.character:''} · ${save.seen.includes(id)?tr('已在旅途中遇见'):tr('尚未在旅途中遇见')}</p></div>`,dialog=>{
      const canvas=makeCanvas(760,320),slider=$('poseFrame'),toggle=$('toggleFrames'),number=$('frameNumber');
      canvas.setAttribute('aria-label',s.name+tr('动作预览'));$('specimenArt').appendChild(canvas);
      const p={id,action:id===52?'clam':'swim',index:0,count:0,time:0,playing:!r.reduced,next:0,last:performance.now(),ready:false};
      function paint(){
        r.preview(canvas,id,p.action,p.index);slider.value=String(p.index+1);
        number.value=String(p.index+1).padStart(2,'0')+' / '+String(p.count).padStart(2,'0');
        toggle.textContent=p.playing?tr('暂停'):tr('播放');
      }
      p.advance=now=>{
        if(p.action==='jaws')return;
        if(p.playing&&p.ready){p.time+=(now-p.last)/1000;p.index=OceanMotion.previewIndex(p.action,p.time,p.count);}
        p.last=now;paint();
      };
      function select(action){
        const comparing=action==='jaws';
        p.action=action;p.index=0;p.count=comparing?3:art.rows[action].length;p.time=0;p.last=performance.now();
        dialog.querySelector('.frame-tools').classList.toggle('hidden',comparing);
        canvas.setAttribute('aria-label',s.name+' · '+(comparing?tr('嘴型对照'):tr('动作预览')));
        slider.max=String(p.count);
        dialog.querySelectorAll('[data-action]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.action===action)));
        paint();
      }
      slider.oninput=()=>{p.playing=false;p.index=Number(slider.value)-1;p.time=p.index/({turn:4,eat:3.8,puff:5,clam:2.4}[p.action]||10);paint();};
      toggle.onclick=()=>{p.playing=!p.playing;p.last=performance.now();paint();};
      dialog.querySelectorAll('[data-action]').forEach(btn=>btn.onclick=()=>select(btn.dataset.action));
      if(!art.sheet.endsWith('.png'))$('saveSheet').onclick=async event=>{
        event.preventDefault();
        const item=await r.requestSheet(id,true).ready;
        if(!item.image){notice(tr('图集尚未载入，请稍后再试。'));return;}
        const bitmap=makeCanvas(item.image.naturalWidth,item.image.naturalHeight);
        bitmap.getContext('2d').drawImage(item.image,0,0);
        bitmap.toBlob(blob=>{
          if(!blob){notice(tr('未能导出图集，请打开原图保存。'));return;}
          const link=document.createElement('a'),url=URL.createObjectURL(blob);
          link.href=url;link.download=art.slug+'-actions.png';document.body.appendChild(link);link.click();link.remove();
          setTimeout(()=>URL.revokeObjectURL(url),30000);
        },'image/png');
      };
      activePreview=p;select(showJaws&&view==='codex'&&filter==='new'?'jaws':p.action);
      r.requestSheet(id,true).ready.then(item=>{
        if(activePreview!==p)return;
        if(item.error){p.playing=false;notice(tr('这张动作图未载入，请重新打开图鉴。'));r.sheets.delete(id);}
        else p.ready=true;
        p.last=performance.now();paint();
      });
    });
  }
  async function startGame(level,mode='classic'){
    if(!r.ready||loadingStage||!D.levels[level])return;
    if(mode==='classic'&&!C.unlocked(save,level)){notice(tr('请先通过第 ')+(C.current(save)+1)+tr(' 关。'));return;}
    const token=++stageLoad;loadingStage=true;sound.unlock();closeDialog();
    const map=D.forLevel(D.levels[level]),selected=Number(save.playerChoice);
    const player=D.classicPlayers.includes(selected)?selected:map.player;
    const overlay=$('loading');overlay.style.opacity='1';overlay.classList.remove('hidden');
    $('loadProgress').textContent=tr('正在准备')+map.name+tr('的动作图集…');
    try{
      await r.prepareMap(map,player,(n,total)=>{
        if(token===stageLoad)$('loadProgress').textContent=map.name+tr(' · 生物图集 ')+n+' / '+total;
      });
    }catch(error){
      if(token===stageLoad){loadingStage=false;showView('worlds');overlay.classList.add('hidden');notice(tr('海域素材未载入。请再选择一次关卡。'));}
      return;
    }
    if(token!==stageLoad)return;
    loadingStage=false;overlay.classList.add('hidden');
    view='play';$('header').classList.add('hidden');$('menus').classList.add('hidden');$('hud').classList.remove('hidden');
    $('shade').classList.add('playing');$('shade').classList.remove('subpage');
    mapChoice=map.id;zoneChoice[map.id]=D.levels[level].stop;g.start(level,mode,player);
    $('hudChapter').textContent=g.free?g.map.name+tr(' · 无敌探索'):tr('第 ')+stageNumber(level)+' / '+D.levels.length+tr(' 关 · ')+g.map.region;
    $('hudTitle').textContent=g.free?(g.map.scene?.name||g.map.region):g.level.title;
    $('encounterToast').classList.add('hidden');$('comboBox').classList.add('hidden');
  }
  function recordRun(won,stars=0){C.record(save,g,won,stars);persist();}
  function showPause(){
    if(g.phase==='clearing'){
      openDialog(tr('<div class="eyebrow">PAUSED</div><h2 id="dialogTitle">已暂停</h2><button id="resumeBtn" class="button primary">继续结算</button>'),()=>{
        $('resumeBtn').onclick=resumeGame;
      },resumeGame);return;
    }
    const fromScenes=g.free&&location.hash==='#scenes';
    const where=(g.free&&g.map.scene?g.map.scene.name+' · ':'')+g.map.region+' · '+(g.free?tr('无敌探索'):stageName(g.level));
    openDialog(tr('<div class="eyebrow">PAUSED</div><h2 id="dialogTitle">已暂停</h2><p>')+where+tr('<br>分数 ')+g.score.toLocaleString()+tr(' · 已吞食 ')+g.eaten+tr(' 条 · 海星 ')+g.starsCaught+tr(' 颗</p>')+
      tr('<button id="resumeBtn" class="button primary">继续游动</button>')+
      '<button id="restartBtn" class="button ghost">'+(g.free?tr('重新探索'):tr('重新开始本关'))+'</button>'+
      tr('<button id="pauseSettings" class="button ghost">声音与画面设置</button>')+
      '<button id="backToWorlds" class="button ghost">'+(fromScenes?tr('返回经典场景'):g.free?tr('结束探索，返回海域'):tr('返回闯关航线'))+tr('</button><div class="page-footnote">Esc / P 继续</div>'),()=>{
      $('resumeBtn').onclick=resumeGame;
      $('restartBtn').onclick=()=>{recordRun(false);startGame(g.level.id,g.mode)};
      $('pauseSettings').onclick=()=>showSettings(true);
      $('backToWorlds').onclick=()=>showView(fromScenes?'scenes':'worlds');
    },resumeGame);
  }
  function resumeGame(){closeDialog();sound.unlock();g.resume()}
  function showResult(result){
    $('clearTitle').classList.add('hidden');recordRun(result.won,result.stars);updateHUD(true);
    const won=result.won,next=D.levels[result.level+1],final=won&&!next;
    const title=final?tr('48 关全部通过！'):won?tr('第 ')+(result.level+1)+tr(' 关通过'):g.remaining<=0?tr('时间到了'):tr('生命已用完');
    const detail=final?tr('八片海域的旅程已完成，可以重玩任意关卡。'):won?
      tr('下一关 · ')+D.maps[next.map].name+' · '+next.title:tr('可以从本关重试，之前的进度已保留。');
    const action=final?tr('查看通关记录'):won?tr('进入第 ')+(next.id+1)+tr(' 关'):tr('重试第 ')+(result.level+1)+tr(' 关');
    openDialog('<div class="eyebrow">'+(final?'CAMPAIGN COMPLETE':won?'LEVEL COMPLETE':'TRY AGAIN')+'</div>'+
      '<h2 id="dialogTitle">'+title+'</h2><p>'+g.map.region+' · '+g.level.title+tr(' · 海星 ')+g.starsCaught+tr(' 颗</p>')+
      (won?'<div class="result-stars">'+'★'.repeat(result.stars)+'☆'.repeat(3-result.stars)+'</div>':'')+
      '<div class="result-stats"><div><b>'+result.score.toLocaleString()+tr('</b><small>本关分数</small></div><div><b>')+result.eaten+tr('</b><small>吞食数量</small></div><div><b>')+result.maxChain+tr('</b><small>最高连吃</small></div></div>')+
      '<p>'+detail+'</p><button id="resultPrimary" class="button primary">'+action+'</button>'+
      '<button id="resultWorlds" class="button ghost">'+(final?tr('返回首页'):tr('返回闯关航线'))+'</button>',()=>{
        $('resultPrimary').onclick=()=>final?showView('worlds'):startGame(won?next.id:result.level);
        $('resultWorlds').onclick=()=>showView(final?'home':'worlds');
      },()=>showView('worlds'));
  }
  function showSettings(fromPause=false){
    const settings=save.settings;
    const row=(name,detail,control)=>`<div class="setting-row"><div>${name}<small>${detail}</small></div>${control}</div>`;
    const toggle=(id,on)=>`<button id="${id}" class="toggle ${on?'on':''}" aria-pressed="${on}">${on?tr('已开启'):tr('已关闭')}</button>`;
    const slider=(id,label,value)=>`<input id="${id}" type="range" min="0" max="100" value="${Math.round(value*100)}" aria-label="${label}">`;
    const source=(slot,label)=>`<div class="audio-source"><div><strong>${label}</strong><small data-source="${slot}"></small></div><label class="file-button">${tr("选择文件")}<input type="file" data-file="${slot}" accept="audio/*,.mp3,.wav,.ogg,.m4a,.opus" aria-label="${tr("选择")}${label}${tr("文件")}"></label><button data-reset="${slot}" class="audio-reset">${tr("恢复内置")}</button></div>`;
    const html=tr('<button class="dialog-close" aria-label="关闭设置">×</button><div class="eyebrow">SOUND &amp; MOTION</div><h2 id="dialogTitle">声音与画面</h2>')
      +row(tr('游戏声音'),tr('M 键可随时切换'),toggle('settingSound',settings.sound))
      +row(tr('总音量'),tr('控制音乐和所有音效'),slider('volumeInput',tr('总音量'),settings.volume))
      +row(tr('背景配乐'),tr('主菜单与八个海域自动切换'),toggle('settingMusic',settings.musicEnabled))
      +row(tr('经典配乐'),tr('菜单曲和四首海域曲，关闭后使用三首原创曲'),toggle('classicMusic',settings.classicMusic))
      +row(tr('音乐音量'),tr('背景配乐'),slider('musicVolume',tr('音乐音量'),settings.musicVolume))
      +row(tr('原版音效'),tr('关闭后使用内置原创音效'),toggle('classicEffects',settings.classicEffects))
      +row(tr('音效音量'),tr('吞咽、冲刺、环境声与奖励'),slider('effectsVolume',tr('音效音量'),settings.effectsVolume))
      +tr('<div class="sound-listen"><select id="trackSelect" aria-label="选择试听配乐"></select><button id="listenMusic">试听配乐</button><button id="listenGulp">试听吞食</button><small id="musicStatus" aria-live="polite"></small></div>')
      +tr('<details class="local-audio" id="sampleSet"><summary>试听原版音效 · ')+Object.keys(OceanAudio.samples).length+tr(' 段</summary>')
      +tr('<div class="sound-listen"><select id="sampleSelect" aria-label="选择原版音效"></select><button id="samplePlay">播放</button></div>')
      +tr('<p>已匹配游戏动作的音效会自动播放。其余片段可在这里试听。自选吞食音频优先。</p></details>')
      +tr('<details class="local-audio"><summary>替换本地音频</summary><p>选择有权使用的音频，供当前浏览器播放。配乐会循环，短音效用于吞食。</p>')+source('music',tr('背景音乐'))+source('gulp',tr('吞食音效'))+'</details>'
      +row(tr('细腻画面'),tr('鱼尾摆动、光束与海洋微粒'),toggle('settingQuality',settings.quality))
      +row(tr('附近生物提示'),tr('绿色可吞食，橙色会伤害，紫色会致晕'),toggle('settingLabels',settings.labels))
      +row(tr('减少动态效果'),tr('减少装饰性摆动与漂浮光影'),toggle('settingMotion',settings.reduced))
      +tr('<div class="keys"><span><kbd>鼠标</kbd>移动 / 触控拖动</span><span><kbd>WASD</kbd>方向键移动</span><span><kbd>左键</kbd>冲刺 / 空格</span><span><kbd>右键</kbd>吸食 / E</span><span><kbd>Esc</kbd>暂停 / 继续</span><span><kbd>M</kbd>切换声音</span></div><div class="page-footnote">本地已记录 ')+save.totalEaten+tr(' 次吞食 · 最佳连吃 ')+save.bestChain+'</div>';
    openDialog(html,d=>{
      const bindToggle=(id,key,apply)=>{const el=$(id);el.onclick=()=>{
        settings[key]=!settings[key];el.textContent=settings[key]?tr('已开启'):tr('已关闭');el.classList.toggle('on',settings[key]);el.setAttribute('aria-pressed',settings[key]);apply();persist();
      }};
      bindToggle('settingSound','sound',()=>{sound.unlock();applySound()});
      bindToggle('classicMusic','classicMusic',()=>{sound.stopPreview();sound.unlock();applySound()});
      bindToggle('classicEffects','classicEffects',()=>{sound.unlock();applySound()});
      bindToggle('settingMusic','musicEnabled',()=>{sound.unlock();applySound()});
      bindToggle('settingQuality','quality',()=>{r.quality=settings.quality;r.resize()});
      bindToggle('settingLabels','labels',()=>r.labels=settings.labels);
      bindToggle('settingMotion','reduced',()=>r.reduced=settings.reduced);
      for(const [id,key] of [['volumeInput','volume'],['musicVolume','musicVolume'],['effectsVolume','effectsVolume']])$(id).oninput=e=>{settings[key]=+e.target.value/100;applySound();persist()};
      const enableForPreview=music=>{if(!settings.sound)$('settingSound').click();if(music&&!settings.musicEnabled)$('settingMusic').click();sound.unlock()};
      const tracks=$('trackSelect');
      for(const [key,track] of Object.entries(OceanAudio.tracks))tracks.add(new Option(track.name,key));
      tracks.value=sound.menu&&sound.classicMusic?'menu':OceanAudio.trackForMap(mapChoice,sound.classicMusic);
      tracks.onchange=()=>{if(sound.previewing)sound.previewMusic(mapChoice,tracks.value)};
      const clips=$('sampleSelect');
      for(const [key,name] of Object.entries(OceanAudio.samples))clips.add(new Option(name,key));
      clips.onchange=()=>sound.stopSample();
      $('sampleSet').ontoggle=()=>{if(!$('sampleSet')?.open)sound.stopSample()};
      $('samplePlay').onclick=()=>{
        if(sound.sample){sound.stopSample();return;}
        enableForPreview(false);sound.stopPreview();
        if(settings.effectsVolume*settings.volume===0){notice(tr('请先调高总音量和音效音量'));return;}
        sound.listen(clips.value);
      };
      $('listenMusic').onclick=()=>{enableForPreview(true);sound.stopSample();if(!settings.musicVolume||!settings.volume){notice(tr('请先调高总音量和音乐音量'));return;}sound.previewMusic(mapChoice,tracks.value)};
      let sample=0;$('listenGulp').onclick=()=>{enableForPreview(false);sound.stopSample();sound.eat(1,[35,70,125][sample++%3])};
      d.querySelectorAll('[data-file]').forEach(input=>{input.onchange=async()=>{
        const f=input.files[0];if(!f)return;
        try{const saved=await sound.importFile(input.dataset.file,f);if(saved!==null)notice(saved?tr('已应用本地音频'):tr('音频已应用，本次浏览可用'));}
        catch(error){notice(error.message);}finally{input.value='';refreshAudioUI();}
      }});
      d.querySelectorAll('[data-reset]').forEach(button=>{button.onclick=async()=>{const saved=await sound.resetFile(button.dataset.reset);notice(saved?tr('已恢复内置音频'):tr('本次已恢复内置音频'));refreshAudioUI()}});
      refreshAudioUI();
    },()=>fromPause?showPause():closeDialog());
  }
  function refreshAudioUI(){
    const label=$('musicStatus');if(!label)return;label.textContent=sound.trackLabel()+' · '+sound.status;
    $('samplePlay').textContent=sound.sample?tr('停止'):tr('播放');
    $('listenMusic').textContent=sound.previewing?tr('停止试听'):tr('试听配乐');
    document.querySelectorAll('[data-source]').forEach(node=>{node.textContent=sound.personal[node.dataset.source]?.name||(node.dataset.source==='gulp'&&sound.classic?tr('原版吞食音效'):node.dataset.source==='music'&&sound.classicMusic?tr('经典配乐'):tr('内置原创音频'))});
    document.querySelectorAll('[data-reset]').forEach(button=>{button.disabled=!sound.personal[button.dataset.reset]});
  }
  sound.onChange=refreshAudioUI;
  function showAbout(){openDialog(tr('<button class="dialog-close" aria-label="关闭">×</button><div class="eyebrow">OCEAN FEAST · NATURE EDITION</div><h2 id="dialogTitle">关于这片海</h2><p>一款致敬《Feeding Frenzy》一代核心玩法的原创浏览器游戏。吞食小鱼、躲避大鱼，经历三段成长，按顺序通过 8 个海域的 48 道关卡。已通关的关卡可重玩。无敌探索可任选海域，始终保持最大形态，不限时、不会死亡，也不改变闯关进度。</p><p>120 种生物使用 AI 生成的写实自然史插画，参考真实生物的体形、鳞片和鳍部。8 个海域细分为 19 处栖息地。按水温、深度和地理分区安排生物，体型与捕食关系保留街机玩法的调整。</p><p>鲸鲨、座头鲸、宽吻海豚、海龟、翻车鱼、皇带鱼、吸血鬼乌贼及部分海底生物为安全环境生物。蓑鲉恢复为按相对体型可吞食的经典鱼类；触碰水母只会眩晕 1.5 秒，期间无法移动、进食或使用技能。砗磲固定在礁底，开口可能产出白珍珠（250 分）或黑珍珠（1,000 分），预警后合拢会吞食附近的 NPC 和闯关中的玩家。两种河豚接近较大鱼时鼓胀，接触会弹开，不直接扣生命。NPC 大鱼也会用嘴捕食小鱼，优先分散对玩家的追击。从上方落下的海星每颗 500 分，用嘴接住即可。右键吸食会把附近可吞食的鱼拉到嘴边。蓝色气泡恢复冲刺并在闯关中增加 8 秒。</p><p>图鉴的“一代经典原型”筛选，将原版鱼类类别映射为真实生物参照，并不表示原作逐一指定了这些物种。可在海域页选择神仙鱼、蓑鲉、鮟鱇、海鲂或虎鲸作为主角。</p><p>每种生物都有独立动作素材。菜单和八个海域使用五首经典配乐，也可切回三首原创配乐。声音设置里可切换音效，试听导入的 43 段 Xbox 360 音效，也可替换本机音频。</p><div class="divider"></div><div class="eyebrow">继续了解真实海洋</div><div class="about-links"><a href="https://australian.museum/learn/animals/fishes/john-dory-zeus-faber/" target="_blank" rel="noopener">澳大利亚博物馆 · 海鲂</a><a href="https://www.mbari.org/education/animals-of-the-deep/" target="_blank" rel="noopener">MBARI · 深海生物</a><a href="https://www.montereybayaquarium.org/visit/exhibits/open-sea/" target="_blank" rel="noopener">蒙特雷湾水族馆 · 外海</a><a href="https://www.montereybayaquarium.org/visit/exhibits/kelp-forest" target="_blank" rel="noopener">海带森林</a><a href="https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/moon-jelly" target="_blank" rel="noopener">海月水母</a></div><p class="page-footnote">原创美术与程序 · 非官方作品 · 浏览器本地存档</p>'))}
  function updateAbilities(p){
    $('dashBtn').disabled=g.state!=='playing'||p.dizzy>0||p.stun>0||p.dashCooldown>0||p.energy<28;
    $('suckBtn').disabled=g.state!=='playing'||p.dizzy>0||g.suckCooldown>0;
  }
  function updateHUD(force=false){
    const now=performance.now();if(!force&&now-lastUI<75)return;lastUI=now;const p=g.p;if(!p)return;
    $('hudScore').textContent=String(Math.round(g.score)).padStart(6,'0');
    $('hudHearts').innerHTML=g.free?tr('无敌'):Array.from({length:3},(_,i)=>i<p.lives?'♥':'<i>♥</i>').join(' ');
    $('hudHearts').setAttribute('aria-label',g.free?tr('无敌，不会损失生命'):tr('剩余 ')+p.lives+tr(' 条生命'));
    const time=Math.ceil(g.remaining);
    $('hudTime').textContent=g.free?'∞':String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
    $('hudTime').style.color=!g.free&&time<25?'#f6ae99':'';
    const f=Math.min(1,p.xp/g.level.goal),stage=Math.min(2,Math.floor(f*3));
    $('growthStage').textContent=g.free?tr('最大形态'):[tr('幼鱼'),tr('成长'),tr('成熟')][stage]+tr(' · 阶段 ')+(stage+1)+' / 3';
    $('growthPercent').textContent=g.free?tr('不限时'):Math.floor(f*100)+'%';
    $('growthFill').style.width=(f*100)+'%';
    $('growthHint').textContent=p.dizzy>0?tr('水母眩晕 · 暂时无法行动'):g.free?tr('用嘴接住海星 +500 分'):[tr('用嘴接触小鱼，逐渐长大'),tr('现在可以捕食中型鱼'),tr('填满成长条即可过关')][stage];
    $('eatenCount').textContent=g.eaten+tr(' 条');
    $('dashEnergy').style.width=p.energy+'%';$('suckEnergy').style.width=((1-g.suckCooldown/8)*100)+'%';
    updateAbilities(p);
    $('comboBox').classList.toggle('hidden',g.chain<3&&p.frenzy===0);$('comboNum').textContent=p.frenzy>0?'FRENZY':'×'+Math.min(5,1+Math.floor(g.chain/5));$('comboNum').style.fontSize=p.frenzy>0?'25px':'';$('comboText').textContent=p.frenzy>0?tr('吞食狂潮 · ')+Math.ceil(p.frenzy)+tr(' 秒'):g.chain+tr(' 连吃 · 得分倍率');$('comboFill').style.width=(p.frenzy>0?p.frenzy/8:g.chainTime/2.8)*100+'%';
    if(g.elapsed>12)$('tutorial').classList.add('hidden');
  }
  function worldPoint(e){const b=$('ocean').getBoundingClientRect();return {x:(e.clientX-b.left)/b.width*r.W,y:(e.clientY-b.top)/b.height*r.H}}
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
  document.querySelector('.brand').addEventListener('click',e=>{e.preventDefault();showView('home')});
  $('startBtn').onclick=()=>C.complete(save)?showView('worlds'):startGame(C.current(save));
  $('continueBtn').onclick=explore;$('exploreMapBtn').onclick=explore;
  document.addEventListener('pointerdown',e=>{
    if(!sound.unlocked&&e.target.id!=='soundBtn')sound.unlock();
    if(!e.target.closest('button:not(:disabled)')||view==='play'||e.target.closest('.sound-listen'))return;
    if(sound.enabled&&sound.classic){sound.unlock();sound.cue('mouseDown',.65,100);}
  },true);
  $('settingsBtn').onclick=()=>showSettings();$('aboutBtn').onclick=showAbout;$('soundBtn').onclick=()=>{sound.unlock();save.settings.sound=!save.settings.sound;applySound();persist()};
  $('exitPlayBtn').onclick=()=>g.pause();$('dismissTutorial').onclick=()=>$('tutorial').classList.add('hidden');
  $('dashBtn').onclick=()=>{sound.unlock();g.dash()};$('suckBtn').onclick=()=>{sound.unlock();g.suck()};
  $('fullscreenBtn').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{notice(tr('当前浏览器不支持全屏，请使用浏览器的全屏功能。'))}};
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;history.replaceState(null,'',filter==='new'?'#jaws':'#codex');renderCodex()});$('speciesSearch').oninput=renderCodex;
  $('dialogBackdrop').addEventListener('click',e=>{if(e.target===$('dialogBackdrop'))dialogClose()});
  // Mouse actions fire once per button press, including when both buttons
  // are used together. Touch/pen dragging is steering only.
  $('ocean').addEventListener('mousedown',e=>{
    if(!g.acceptsSteering||e.sourceCapabilities?.firesTouchEvents||![0,2].includes(e.button))return;
    e.preventDefault();sound.unlock();g.mouse=worldPoint(e);
    if(g.state!=='playing')return;
    if(e.button===0)g.dash(g.mouse);else g.suck();
  });
  $('ocean').addEventListener('pointerdown',e=>{
    if(!g.acceptsSteering||e.pointerType==='mouse')return;
    e.preventDefault();sound.unlock();g.mouse=worldPoint(e);
    $('ocean').setPointerCapture?.(e.pointerId);
  });
  $('ocean').addEventListener('pointermove',e=>{if(g.acceptsSteering&&(e.pointerType==='mouse'||e.buttons))g.mouse=worldPoint(e)});
  $('ocean').addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')g.mouse=null});$('ocean').addEventListener('pointercancel',()=>g.mouse=null);
  $('ocean').addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{
    if(!sound.unlocked)sound.unlock();
    const input=['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName);if(input&&e.key!=='Escape')return;
    if(e.key==='Tab'&&!$('dialogBackdrop').classList.contains('hidden')){const list=[...$('dialog').querySelectorAll('button,a,input,select,summary')].filter(x=>!x.disabled);if(!list.length)return;const first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}return;}
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if(key==='Escape'||key==='p'){if(e.repeat)return;e.preventDefault();if(g.active)g.pause();else if(!$('dialogBackdrop').classList.contains('hidden'))dialogClose();return;}
    if(key==='m'){if(e.repeat)return;save.settings.sound=!save.settings.sound;sound.unlock();applySound();persist();return;}
    if(!g.acceptsSteering)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d'].includes(key)){
      e.preventDefault();g.keys.add(key);
    }else if(key===' '||key==='e'){
      e.preventDefault();
      if(g.state==='playing'&&!e.repeat){if(key===' ')g.dash();else g.suck()}
    }
  });
  window.addEventListener('keyup',e=>g.keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){flushDiscoveries();sound.stopPreview();g.pause()}sound.syncMusic()});window.addEventListener('blur',()=>{if(g.active)g.pause()});
  window.addEventListener('hashchange',()=>{const route=location.hash.slice(1);if(route==='codex')filter='all';if(['home','worlds','scenes','codex','jaws'].includes(route))showView(route)});
  let last=performance.now(),time=0;function frame(now){const dt=Math.max(0,(now-last)/1000);last=now;time+=Math.min(.04,dt);if(r.ready){if(view==='play'&&g.p){g.update(dt);r.game(g,g.sceneTime)}else r.ambient(mapChoice,time,view==='home',zoneChoice[mapChoice])}if(activePreview&&now>=activePreview.next){activePreview.next=now+1000/30;activePreview.advance(now);}
    requestAnimationFrame(frame)}requestAnimationFrame(frame);
  async function init(){try{sound.restore();await r.load((n,total)=>$('loadProgress').textContent=tr('已准备 ')+n+' / '+total+tr(' 份海洋素材'));buildRail();applySound();showView(location.hash.slice(1)||'home');$('loading').style.opacity='0';setTimeout(()=>{if(!loadingStage)$('loading').classList.add('hidden')},500);if(!storageAvailable)notice(tr('浏览器存储不可用，进度暂不能保留。'));}catch(err){$('loadProgress').textContent=err.message+tr('，请刷新重试。');const b=document.createElement('button');b.className='button primary';b.textContent=tr('重新加载');b.onclick=()=>location.reload();$('loading').appendChild(b);console.error(err)}}
  OceanOffline.install();
  init();
})();
