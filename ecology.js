/* Fish-to-fish feeding and the two interactive reef creatures. */
window.OceanEcology=(()=>{
  const tr=window.OceanLocale?.t||((s)=>s);
  const G=OceanGeometry,M=OceanMotion;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const isPuffer=f=>OceanData.species[f.id]?.puffer===true;
  const puffed=f=>isPuffer(f)&&(f.puff||0)>.12;
  const ordinary=f=>f.kind!=='hazard'&&f.id!==53&&!f.pull&&OceanData.species[f.id]?.role!=='neutral'&&!f.clam;
  const canNpcEat=(a,b)=>a!==b&&ordinary(a)&&ordinary(b)&&!puffed(a)&&!puffed(b)&&b.size<=a.size*.76;

  function chooseTarget(game,hunter){
    if(!ordinary(hunter)||puffed(hunter)||hunter.size<58)return null;
    const facing=Math.cos(M.yaw(hunter)),mouth=G.mouth(hunter);
    const visible=(target,range)=>{
      const b=G.body(target),dx=b.x-mouth.x,dy=b.y-mouth.y,d=Math.hypot(dx,dy);
      return target.x>0&&target.x<game.r.W&&d<range&&dx*facing>-(target.size*.1)?d:null;
    };
    let best=null,weight=Infinity;
    // Nearby NPC prey take priority; a single pursuer may target the player.
    for(const target of game.fish){
      if(!canNpcEat(hunter,target))continue;
      const d=visible(target,210);
      if(d!==null&&d*.65<weight){best=target;weight=d*.65;}
    }
    if(['large','predator'].includes(hunter.kind)&&game.isDanger(hunter)&&game.vulnerable&&
      !game.fish.some(f=>f!==hunter&&f.chasing&&f.chaseLeft>0)){
      const d=visible(game.p,150);
      if(d!==null&&d*1.35<weight)best=game.p;
    }
    return best;
  }
  function updatePuffer(game,f,dt){
    if(!isPuffer(f))return;
    f.puff=f.puff||0;f.puffCooldown=Math.max(0,(f.puffCooldown||0)-dt);
    if(!f.puffState&&f.puffCooldown===0){
      const nearby=[game.p,...game.fish].some(other=>other!==f&&ordinary(other)&&other.size>f.size*.85&&
        Math.hypot(other.x-f.x,other.y-f.y)<f.size*.65+other.size*.32+38);
      if(nearby){f.puffState='inflate';f.prey=null;f.chaseLeft=0;f.chasing=false;}
    }
    if(f.puffState==='inflate'){
      f.puff=Math.min(1,f.puff+dt/.50);
      if(f.puff===1){f.puffState='hold';f.puffHold=2.4;}
    }else if(f.puffState==='hold'){
      f.puffHold-=dt;if(f.puffHold<=0)f.puffState='deflate';
    }else if(f.puffState==='deflate'){
      f.puff=Math.max(0,f.puff-dt/.85);
      if(f.puff===0){f.puffState='';f.puffCooldown=2.5;}
    }
  }
  function driftKnockback(f,dt){
    f.x+=(f.knockX||0)*dt;f.y+=(f.knockY||0)*dt;
    const decay=Math.exp(-dt*5.5);f.knockX=(f.knockX||0)*decay;f.knockY=(f.knockY||0)*decay;
    f.bounceWait=Math.max(0,(f.bounceWait||0)-dt);
  }
  function bouncePuffers(game,previous){
    const actors=[game.p,...game.fish,...game.ambient],b=game.bounds();
    const moved=new Set(),done=new Set();
    for(const puff of game.fish){
      if(!puffed(puff))continue;
      for(const other of actors){
        if(other===puff||other.kind==='hazard'||other.clam||done.has(other))continue;
        const hit=G.contact(puff,other);if(!hit)continue;
        const {nx,ny,depth}=hit;
        other.x+=nx*(depth+2);other.y+=ny*(depth+2);
        if(other===game.p){other.x=clamp(other.x,b.left,b.right);other.y=clamp(other.y,b.top+10,b.bottom);}
        if(!other.bounceWait){
          other.knockX=nx*250;other.knockY=ny*250;other.bounceWait=.45;
          puff.knockX=-nx*45;puff.knockY=-ny*45;
          if(other===game.p){other.stun=Math.max(other.stun,.18);game.mouse=null;
            game.float(other.x,other.y-26,tr('弹开'),'#b9ede3');game.audio.effect('pufferBounce',180,.12,'sine',.065,450);}
          game.burst(other.x,other.y,'#c3eee7',4);game.bounces++;
        }
        moved.add(other);moved.add(puff);
      }
      done.add(puff);
    }
    // A collision correction is not a feeding dash through intervening fish.
    for(const actor of moved)previous.set(actor,G.snapshot(actor));
    return moved.has(game.p);
  }
  function feedNpcs(game,previous){
    const eaten=new Set();
    for(const hunter of [...game.fish].sort((a,b)=>b.size-a.size)){
      if(eaten.has(hunter)||(hunter.digest||0)>0||!ordinary(hunter)||puffed(hunter))continue;
      for(const prey of game.fish){
        if(eaten.has(prey)||!canNpcEat(hunter,prey))continue;
        if(!G.bite(hunter,previous.get(hunter),prey,previous.get(prey)))continue;
        eaten.add(prey);game.npcEaten++;hunter.digest=1.1;hunter.prey=null;
        hunter.chaseLeft=0;hunter.chasing=false;hunter.rest=Math.max(hunter.rest,2);
        M.bitePose(hunter);const mouth=G.mouth(hunter);game.burst(mouth.x,mouth.y,'#c3ddd3',4);
        if(Math.hypot(mouth.x-game.p.x,mouth.y-game.p.y)<300)game.audio.cue('bite2',.17,850);
        break;
      }
    }
    if(eaten.size)game.fish=game.fish.filter(f=>!eaten.has(f));
  }
  function makeClams(game){
    return game.map.ambient.includes(52)?[{id:52,clam:true,anchorX:.72,x:game.r.W*.72,
      y:game.bounds().bottom-55,size:156,dir:-1,vx:0,vy:0,alpha:1,shellOpen:0,
      clamState:'closed',stateTime:1.8,cycle:0,snapFired:false}]:[];
  }
  function pearlPoint(clam){return {x:clam.x,y:clam.y+clam.size*.04};}
  function rollPearl(game,clam){
    const chance=Math.random();
    if(chance>=.8)return null;
    const pearl={...pearlPoint(clam),kind:chance<.15?'blackPearl':'whitePearl',life:8.2,clam};
    game.pickups.push(pearl);return pearl;
  }
  function inClam(clam,fish){
    const body=G.body(fish),center=pearlPoint(clam);
    // The opening, not the whole background shell, is the trap's contact area.
    return ((body.x-center.x)/(clam.size*.34+Math.min(body.rx,clam.size*.18)))**2+
      ((body.y-center.y)/(clam.size*.15+Math.min(body.ry,clam.size*.12)))**2<=1;
  }
  function snapClam(game,clam){
    if(clam.snapFired)return;
    clam.snapFired=true;
    const center=pearlPoint(clam);
    game.pickups=game.pickups.filter(q=>q.clam!==clam);
    let count=0;
    for(const pool of ['fish','ambient'])game[pool]=game[pool].filter(f=>{
      if(!inClam(clam,f))return true;
      count++;game.burst(f.x,f.y,'#d3e7df',5);return false;
    });
    game.clamEaten+=count;
    if(game.vulnerable&&inClam(clam,game.p)){game.damage(clam);game.clamEaten++;}
    game.burst(center.x,center.y,'#e2ecd5',9);
    if(game.state==='playing'&&Math.hypot(game.p.x-clam.x,game.p.y-clam.y)<420)game.audio.effect('bite4',120,.09,'triangle',.09,60);
  }
  function updateClams(game,dt){
    for(const clam of game.clams){
      clam.x=game.r.W*clam.anchorX;clam.y=game.bounds().bottom-55;
      clam.stateTime-=dt;
      if(clam.clamState==='opening')clam.shellOpen=clamp(1-clam.stateTime/.8,0,1);
      else if(clam.clamState==='closing'){
        clam.shellOpen=clamp(clam.stateTime/.38,0,1);
        if(clam.shellOpen<.48)snapClam(game,clam);
      }
      if(clam.stateTime<=0){
        switch(clam.clamState){
          case 'closed':clam.clamState='opening';clam.stateTime=.8;clam.snapFired=false;break;
          case 'opening':clam.clamState='open';clam.stateTime=6.0;clam.shellOpen=1;rollPearl(game,clam);break;
          case 'open':clam.clamState='warning';clam.stateTime=1.2;break;
          case 'warning':clam.clamState='closing';clam.stateTime=.38;break;
          case 'closing':clam.clamState='closed';clam.stateTime=3.2;clam.shellOpen=0;clam.cycle++;break;
        }
      }
      for(const q of game.pickups)if(q.clam===clam)Object.assign(q,pearlPoint(clam));
      if(Math.hypot(clam.x-game.p.x,clam.y-game.p.y)<300)game.encounter(52);
      if(game.state!=='playing')return;
    }
  }
  return {isPuffer,puffed,canNpcEat,chooseTarget,updatePuffer,driftKnockback,bouncePuffers,
    feedNpcs,makeClams,pearlPoint,rollPearl,inClam,snapClam,updateClams};
})();
