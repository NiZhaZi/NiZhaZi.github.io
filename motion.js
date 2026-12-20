/* Rendering and collision select the same registered atlas frame. */
window.OceanMotion = (() => {
  const tr=window.OceanLocale?.t||((s)=>s);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t);};
  const poses=OceanSpeciesAssets.map(art=>Object.fromEntries(
    Object.entries(art.rows).map(([action,frames])=>[action,frames.map((cell,index)=>[
      {action,index,cell,mirror:false},{action,index,cell,mirror:true}
    ])])));
  function yaw(e){return Number.isFinite(e.yaw)?e.yaw:(e.dir<0?Math.PI:0);}
  function frame(e){
    const rows=poses[e.id];
    if(e.displayAction)return rows[e.displayAction][e.displayIndex][0];
    const heading=yaw(e);
    if(e.clam&&rows.clam)return rows.clam[Math.round(clamp(e.shellOpen||0,0,1)*(rows.clam.length-1))][0];
    if(e.puff>.03&&rows.puff)return rows.puff[Math.round(clamp(e.puff,0,1)*(rows.puff.length-1))][heading<Math.PI/2?1:0];
    if(heading>.0001&&heading<Math.PI-.0001){
      return rows.turn[Math.round((1-heading/Math.PI)*(rows.turn.length-1))][0];
    }
    const mirror=heading<Math.PI/2?1:0;
    if(e.gape>.10||e.biteTime>0){
      const opening=Math.round(clamp(e.gape||0,0,1)*2);
      return rows.eat[e.closing?4-opening:opening][mirror];
    }
    return rows.swim[Math.floor(((e.animClock||0)+(e.phase||0))*12)%rows.swim.length][mirror];
  }
  function biteSide(e){
    const chosen=frame(e);
    if(chosen.action==='puff'||chosen.action==='clam')return 0;
    if(chosen.action!=='turn')return chosen.mirror?1:-1;
    if(chosen.index===0)return -1;
    if(chosen.index===4)return 1;
    return 0;
  }
  function turn(e,direction,dt){
    const current=yaw(e),goal=direction<0?Math.PI:0;
    const duration=e.dash>0?.21:clamp(.23+e.size*.0009,.25,.53);
    e.yaw=current+clamp(goal-current,-Math.PI*dt/duration,Math.PI*dt/duration);
    e.dir=direction<0?-1:1;
  }
  function bitePose(e){e.gape=1;e.closing=true;e.biteTime=.24;}
  const idleMotion={jelly:.88,shell:.45,cephalopod:.48,crustacean:.38,soft:.30,star:.18,ray:.32};
  function jaw(e,dt,anticipate,time){
    e.animClock=(e.animClock||0)+dt;
    e.biteTime=Math.max(0,(e.biteTime||0)-dt);
    if(e.biteTime>0){e.gape=smooth(e.biteTime/.18);e.closing=true;return;}
    const idle=idleMotion[OceanSpeciesAssets[e.id].motion]??.06;
    const goal=anticipate?.95:idle*(1+Math.sin(time*2.6+(e.phase||0)))/2;
    const previous=e.gape||0;e.closing=goal<previous;
    e.gape=previous+(goal-previous)*(1-Math.exp(-dt*(anticipate?20:13)));
  }
  function actionName(id){
    return ({jelly:tr('伞体搏动'),shell:tr('贝壳开合'),star:tr('腕部伸展'),soft:tr('伸展'),crustacean:tr('附肢活动'),ray:tr('胸鳍起伏'),cephalopod:tr('腕足收展')})[OceanSpeciesAssets[id].motion]||tr('张嘴 / 合嘴');
  }
  function previewIndex(action,time,count){
    if(action==='turn'||action==='puff'||action==='clam'){
      const step=Math.floor(time*(action==='turn'?4:action==='puff'?5:2.4))%(2*(count-1));
      return Math.min(step,2*(count-1)-step);
    }
    return Math.floor(time*(action==='eat'?3.8:10))%count;
  }
  return {yaw,frame,biteSide,turn,bitePose,jaw,actionName,previewIndex};
})();
