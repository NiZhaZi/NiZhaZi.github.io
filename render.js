/* Standalone species textures and live animal poses; all assets are local. */
window.OceanRender = (() => {
  const TAU=Math.PI*2;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  class Renderer {
    constructor(canvas){
      this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.images={};this.sprites=[];this.ready=false;this.quality=true;this.labels=true;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.snow=Array.from({length:70},(_,i)=>({x:Math.random(),y:Math.random(),s:.3+Math.random()*1.6,v:3+Math.random()*13,phase:i}));
      this.resize();window.addEventListener('resize',()=>this.resize());
    }
    resize(){const b=this.canvas.getBoundingClientRect();this.width=b.width;this.height=b.height;this.dpr=Math.min(devicePixelRatio||1,this.quality?2:1.25);this.canvas.width=Math.round(b.width*this.dpr);this.canvas.height=Math.round(b.height*this.dpr);this.W=b.width<700?800:1440;this.H=this.W*b.height/b.width;this.scale=b.width/this.W;this.bgCache=null;}
    readImage(src){
      return new Promise((resolve,reject)=>{
        const image=new Image();image.onload=()=>resolve(image);
        image.onerror=()=>reject(new Error('素材加载失败：'+src));image.src=src;
      });
    }
    async load(progress){
      if(OceanSpeciesAssets.length!==OceanData.species.length)throw new Error('生物清单不完整');
      this.sheets=new Map();this.sheetQueue=[];this.pending=0;this.mapSheets=new Set();
      const jobs=['biomes-a.png','biomes-b.png'].map(file=>async()=>{this.images[file]=await this.readImage('assets/'+file)});
      for(const entry of OceanSpeciesAssets)jobs.push(async()=>{this.sprites[entry.id]=await this.readImage(entry.poster)});
      let next=0,done=0;
      const worker=async()=>{while(next<jobs.length){const job=jobs[next++];await job();progress(++done,jobs.length)}};
      await Promise.all(Array.from({length:8},worker));this.ready=true;
    }
    requestSheet(id,priority=false){
      let item=this.sheets.get(id);
      if(item){item.lastUse=performance.now();return item;}
      item={id,image:null,error:null,lastUse:performance.now()};this.sheets.set(id,item);
      item.ready=new Promise(resolve=>{
        const load=async()=>{
          try{item.image=await this.readImage(OceanSpeciesAssets[id].sheet);}
          catch(error){item.error=error;}
          resolve(item);
        };
        if(priority)this.sheetQueue.unshift(load);else this.sheetQueue.push(load);
      });
      this.fillSheetQueue();return item;
    }
    fillSheetQueue(){
      while(this.pending<4&&this.sheetQueue.length){
        const load=this.sheetQueue.shift();this.pending++;
        load().finally(()=>{this.pending--;this.trimSheets();this.fillSheetQueue();});
      }
    }
    trimSheets(){
      const unused=[...this.sheets.values()].filter(item=>item.image&&!this.mapSheets.has(item.id));
      unused.sort((a,b)=>b.lastUse-a.lastUse);
      for(const old of unused.slice(12))this.sheets.delete(old.id);
    }
    async prepareMap(map,player,progress){
      const ids=new Set([player,...map.small,...map.medium,...map.large,...map.predators,...map.hazards,...map.ambient,...map.bonuses]);
      this.mapSheets=ids;this.trimSheets();
      let done=0;
      const items=await Promise.all([...ids].map(async id=>{
        if(this.sheets.get(id)?.error)this.sheets.delete(id);
        const item=await this.requestSheet(id,id===player).ready;
        progress(++done,ids.size);return item;
      }));
      const failed=items.find(item=>item.error);
      if(failed)throw failed.error;
    }
    biome(ctx,map,x,y,w,h){
      const im=this.images[map<4?'biomes-a.png':'biomes-b.png'];if(!im){ctx.fillStyle='#0b4051';ctx.fillRect(x,y,w,h);return;}
      const tile=map%4,tw=Math.floor(im.width/2),th=Math.floor(im.height/2),sx=(tile%2)*tw+1,sy=Math.round(Math.floor(tile/2)*im.height/2)+1;
      const sw=tw-2,sh=th-2,ratio=Math.max(w/sw,h/sh),cw=w/ratio,ch=h/ratio;
      ctx.drawImage(im,sx+(sw-cw)/2,sy+(sh-ch)/2,cw,ch,x,y,w,h);
    }
    thumbnail(canvas,map){const c=canvas.getContext('2d');this.biome(c,map,0,0,canvas.width,canvas.height);}
    specimen(canvas,id){const c=canvas.getContext('2d'),sp=this.sprites[id];c.clearRect(0,0,canvas.width,canvas.height);if(!sp)return;const factor=Math.min((canvas.width-12)/sp.width,(canvas.height-10)/sp.height);c.drawImage(sp,(canvas.width-sp.width*factor)/2,(canvas.height-sp.height*factor)/2,sp.width*factor,sp.height*factor);}
    fish(c,e,time,player=false){
      const entry=OceanSpeciesAssets[e.id],pose=OceanMotion.frame(e),sheet=this.requestSheet(e.id,player).image;
      const size=e.size,h=size*pose.cell.h/pose.cell.w;
      c.save();c.translate(e.x,e.y);c.rotate(OceanGeometry.angle(e));c.globalAlpha=e.alpha??1;
      if(player){
        c.save();c.globalAlpha=e.invincible>0?.4+.3*Math.sin(time*14):.6;
        c.strokeStyle=e.frenzy>0?'#f6df95':'#cdf5dc';c.lineWidth=1.4;
        const breadth=pose.action==='turn'?[1,.78,.42,.78,1][pose.index]:1;
        c.beginPath();c.ellipse(0,0,size*.55*breadth,h*.51+6,0,0,TAU);c.stroke();c.restore();
      }
      if(e.invincible>0&&Math.floor(time*12)%2===0)c.globalAlpha*=.45;
      if(sheet){
        if(pose.mirror)c.scale(-1,1);
        const f=pose.cell;c.drawImage(sheet,f.x,f.y,f.w,f.h,-size/2,-h/2,size,h);
      }else if(this.sprites[e.id]){
        if((pose.action==='turn'?pose.index>2:pose.mirror))c.scale(-1,1);
        c.drawImage(this.sprites[e.id],-size/2,-h/2,size,h);
      }
      c.restore();
    }
    preview(canvas,id,action,index){
      const c=canvas.getContext('2d'),entry=OceanSpeciesAssets[id];c.clearRect(0,0,canvas.width,canvas.height);
      const aspect=Math.max(...entry.rows[action].map(cell=>cell.h/cell.w));
      this.fish(c,{id,displayAction:action,displayIndex:index,dir:-1,vx:0,vy:0,
        size:Math.min(canvas.width*.94,canvas.height*.95/aspect),
        x:canvas.width/2,y:canvas.height/2},0);
    }
    background(map,t){
      const c=this.ctx,w=this.W,h=this.H;
      if(!this.bgCache||this.bgCache.map!==map){const cv=document.createElement('canvas');cv.width=this.canvas.width;cv.height=this.canvas.height;this.biome(cv.getContext('2d'),map,0,0,cv.width,cv.height);this.bgCache={map,canvas:cv};}
      c.drawImage(this.bgCache.canvas,0,0,w,h);
      c.fillStyle=map>=6?'#02142428':'#03263517';c.fillRect(0,0,w,h);
      if(this.quality&&!this.reduced&&map<6){c.save();c.globalCompositeOperation='screen';for(let i=0;i<4;i++){const x=(.15+i*.23)*w+Math.sin(t*.13+i)*24;const g=c.createLinearGradient(x,0,x+150,h*.85);g.addColorStop(0,'#b6eae210');g.addColorStop(1,'#9ee3e400');c.fillStyle=g;c.beginPath();c.moveTo(x-20,0);c.lineTo(x+15,0);c.lineTo(x+270,h);c.lineTo(x+75,h);c.closePath();c.fill();}c.restore();}
      const count=this.quality?this.snow.length:24;c.fillStyle=map>=6?'#b9c8f3':'#d9f6f0';
      for(let i=0;i<count;i++){const p=this.snow[i],y=(p.y*h-(this.reduced?0:t*p.v)+h*20)%h,x=p.x*w+Math.sin(t*.3+p.phase)*8;c.globalAlpha=.09+(i%4)*.035;c.beginPath();c.arc(x,y,p.s,0,TAU);c.fill();}c.globalAlpha=1;
    }
    start(){this.ctx.setTransform(this.dpr*this.scale,0,0,this.dpr*this.scale,0,0);}
    ambient(map,t,home=true,zone=0){
      this.start();this.background(map,t);if(!this.ready)return;const c=this.ctx,w=this.W,h=this.H,m=OceanData.atZone(map,zone);
      for(let i=0;i<11;i++){const id=[...m.small,...m.medium][i%([...m.small,...m.medium].length)],speed=17+i*2,x=((i*.16*w+t*speed)%(w+200))-100,y=h*(.22+(i%4)*.11)+Math.sin(t*.4+i)*12;this.fish(c,{animClock:this.reduced?0:t,id,x,y,size:31+(i%4)*12,dir:i%3?1:-1,alpha:.18+(i%3)*.1,phase:i},t);}
      if(home){const narrow=this.width<700;const hero=m.player;
        this.fish(c,{animClock:this.reduced?0:t,id:m.ambient[0]??m.predators[0],x:w*.79+Math.sin(t*.07)*28,y:h*.24,size:narrow?210:300,dir:-1,alpha:.25,phase:3},t);
        this.fish(c,{animClock:this.reduced?0:t,id:hero,x:w*(narrow?.83:.73)+Math.sin(t*.24)*22,y:h*(narrow?.32:.43)+Math.sin(t*.45)*13,size:narrow?310:390,dir:-1,alpha:narrow?.62:1},t);
        if(!narrow)this.fish(c,{animClock:this.reduced?0:t,id:m.small[Math.min(2,m.small.length-1)],x:w*.91+Math.sin(t*.28)*10,y:h*.59+Math.sin(t*.4)*14,size:100,dir:-1,alpha:.8,phase:4},t);
      }
    }
    drawStar(star,t){
      const c=this.ctx,rad=star.size*.78;
      c.save();c.translate(star.x,star.y);
      const glow=c.createRadialGradient(0,0,2,0,0,rad);
      glow.addColorStop(0,'#ffec9ddb');glow.addColorStop(.55,'#fff0ad75');glow.addColorStop(1,'#ffde8a00');
      c.fillStyle=glow;c.fillRect(-rad,-rad,rad*2,rad*2);
      if(!this.reduced)for(let i=0;i<6;i++){
        const a=(t*.95+i*.164)%1;
        c.fillStyle='#ffedb9';c.globalAlpha=.9*(1-a);c.beginPath();
        c.arc(13*Math.sin(star.phase+i*8+a*3),-17-a*49,1.9-a,0,TAU);c.fill();
      }
      c.restore();this.fish(c,star,t);
      if(this.labels){
        c.save();c.textAlign='center';c.font='600 '+(12/this.scale)+'px sans-serif';c.lineJoin='round';
        c.strokeStyle='#062438e6';c.lineWidth=3/this.scale;c.fillStyle='#ffeab0';
        const y=star.y-star.size*.55;
        c.strokeText('+500',star.x,y);c.fillText('+500',star.x,y);c.restore();
      }
    }
    drawSuction(mouth,radius,t){
      const c=this.ctx;c.save();c.translate(mouth.x,mouth.y);
      c.strokeStyle='#b9eeea6e';c.lineWidth=1.4;c.setLineDash([3,10]);
      c.beginPath();c.arc(0,0,radius,0,TAU);c.stroke();c.setLineDash([]);
      if(!this.reduced){
        c.lineCap='round';c.strokeStyle='#d3ffff';
        for(let i=0;i<18;i++){
          const a=(t*1.95+i*.618)%1,near=radius*(1-a),far=Math.min(radius,near+25);
          c.save();c.rotate(i*2.39+t*.24);c.globalAlpha=.56*Math.sin(a*Math.PI);
          c.beginPath();c.moveTo(near,0);c.quadraticCurveTo(near+10,1,far,6);c.stroke();c.restore();
        }
      }
      c.strokeStyle='#e3ffe2cd';c.beginPath();c.arc(0,0,mouth.r,0,TAU);c.stroke();c.restore();
    }
    drawDizzy(p,t){
      const c=this.ctx,body=OceanGeometry.body(p),s=1/this.scale;
      const x=clamp(body.x,48*s,this.W-48*s),y=Math.max(99*s,body.y-body.ry-19*s);
      c.save();c.translate(x,y);c.scale(s,s);
      c.lineWidth=1.5;c.strokeStyle='#d5b9ff';c.fillStyle='#102342dc';
      c.beginPath();c.ellipse(0,0,24,6,0,0,TAU);c.fill();c.stroke();
      c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
      c.strokeStyle='#14223c';c.lineWidth=3;c.font='bold 17px sans-serif';
      for(let i=0;i<3;i++){
        const a=(this.reduced?0:t*5)+i*TAU/3,dx=Math.cos(a)*24,dy=Math.sin(a)*6;
        c.fillStyle='#ffe394';c.strokeText('★',dx,dy);c.fillText('★',dx,dy);
      }
      const label='眩晕 '+(Math.ceil(p.dizzy*10)/10).toFixed(1)+' 秒';
      c.font='600 14px sans-serif';c.fillStyle='#f4e7ff';c.strokeText(label,0,-23);c.fillText(label,0,-23);
      c.restore();
    }
    game(g,t){
      this.start();const c=this.ctx;this.background(g.map.id,t);
      if(g.shake>0)c.translate((Math.random()-.5)*g.shake*10,(Math.random()-.5)*g.shake*10);
      for(const f of g.ambient)this.fish(c,f,t);
      for(const clam of g.clams){
        c.save();c.fillStyle='#092e4270';c.beginPath();c.ellipse(clam.x,clam.y+clam.size*.39,clam.size*.42,8,0,0,TAU);c.fill();c.restore();
        this.fish(c,clam,t);
        const warning=clam.clamState==='warning'||clam.clamState==='closing';
        if(warning){c.save();c.strokeStyle='#ffbe88';c.globalAlpha=.5+.4*Math.sin(t*19)**2;c.lineWidth=2;c.beginPath();c.ellipse(clam.x,clam.y+clam.size*.04,clam.size*.39,clam.size*.20,0,0,TAU);c.stroke();c.restore();}
        if(this.labels){
          const label=warning?(g.free?'砗磲即将闭合':'即将闭合 · 快离开'):clam.clamState==='open'?'开口 · 用嘴拾取珍珠':'砗磲 · 固定在礁底';
          const y=clam.y-clam.size*.47-12;
          c.save();c.font='600 '+(13/this.scale)+'px sans-serif';c.textAlign='center';
          c.lineJoin='round';c.strokeStyle='#09273cdc';c.lineWidth=3/this.scale;c.strokeText(label,clam.x,y);
          c.fillStyle=warning?'#ffe1bd':'#e3f3ea';c.fillText(label,clam.x,y);c.restore();
        }
      }
      for(const f of g.fish){
        this.fish(c,f,t);const dist=Math.hypot(f.x-g.p.x,f.y-g.p.y),edible=g.canEat(f),danger=g.isDanger(f),sp=this.sprites[f.id],fh=f.size*(sp?sp.height/sp.width:.4);
        if(dist<220&&this.labels){if(edible||danger){c.fillStyle=edible?'#c6ebc5':f.kind==='hazard'?'#d9bfff':'#f4ba99';c.globalAlpha=.85;c.beginPath();c.arc(f.x,f.y-fh*.55-9,2.3,0,TAU);c.fill();c.globalAlpha=1;}if(danger&&f.chasing){c.font='bold 16px sans-serif';c.textAlign='center';c.fillStyle='#ffe1b8';c.fillText('!',f.x,f.y-fh*.55-18);}}
        if(OceanEcology.puffed(f)&&this.labels&&dist<300){c.font='12px sans-serif';c.textAlign='center';c.fillStyle='#d5eee6';c.fillText('膨胀 · 会弹开',f.x,f.y-f.size*.52-10);}
      }
      const mouth=OceanGeometry.mouth(g.p);
      if(g.suction>0)this.drawSuction(mouth,g.suctionRadius,t);
      for(const star of g.stars)this.drawStar(star,t);
      for(const p of g.pickups){
        const black=p.kind==='blackPearl',pearl=p.kind!=='bubble',radius=black?10:9;
        c.save();c.globalAlpha=.85+Math.sin(t*4+p.x)*.12;
        const shine=c.createRadialGradient(p.x-3,p.y-4,0,p.x,p.y,radius);
        shine.addColorStop(0,black?'#dbd4f5':pearl?'#fffef0':'#e0ffff');shine.addColorStop(.28,black?'#7d7397':pearl?'#f2e9cb':'#acdfe7');shine.addColorStop(1,black?'#161d32':pearl?'#9f9b80':'#5cbbc8');
        c.fillStyle=shine;c.strokeStyle=black?'#c4abe8':'#f2f6dcaa';c.lineWidth=1.4;c.beginPath();c.arc(p.x,p.y,radius,0,TAU);c.fill();c.stroke();
        c.globalAlpha=.22;c.beginPath();c.arc(p.x,p.y,radius+7+Math.sin(t*3),0,TAU);c.stroke();c.restore();
      }
      this.fish(c,g.p,t,true);
      if(g.p.biteFlash>0){c.save();c.globalAlpha=g.p.biteFlash/.19;c.strokeStyle='#efffd3';c.lineWidth=1.6;c.beginPath();c.arc(mouth.x,mouth.y,mouth.r+4+(1-g.p.biteFlash/.19)*7,0,TAU);c.stroke();c.restore();}
      if(g.elapsed<9&&!g.p.dizzy){c.fillStyle='#e2f4db';c.font='12px sans-serif';c.textAlign='center';c.fillText('你',g.p.x,g.p.y-g.p.size*.35-19);}
      if(g.map.dark){const grad=c.createRadialGradient(g.p.x,g.p.y,100,g.p.x,g.p.y,Math.max(this.W,this.H)*.7);grad.addColorStop(0,'#01081700');grad.addColorStop(1,`rgba(1,5,18,${g.map.dark})`);c.fillStyle=grad;c.fillRect(0,0,this.W,this.H);}
      for(const p of g.particles){c.globalAlpha=Math.min(1,p.life/p.max);c.fillStyle=p.color;if(p.text){c.font=`${p.big?'600 23':'15'}px sans-serif`;c.textAlign='center';c.fillText(p.text,p.x,p.y);}else{c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill();}}c.globalAlpha=1;
      if(g.p.frenzy>0){const grad=c.createLinearGradient(0,0,0,this.H);grad.addColorStop(0,'#f9d68414');grad.addColorStop(.5,'#f9d68400');grad.addColorStop(1,'#f9d68414');c.fillStyle=grad;c.fillRect(0,0,this.W,this.H);}
      if(g.p.dizzy>0)this.drawDizzy(g.p,t);
    }
  }
  return {Renderer,clamp};
})();
