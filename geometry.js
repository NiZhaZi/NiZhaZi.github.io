/* Mouth and torso landmarks belong to the exact visible atlas frame. */
window.OceanGeometry = (() => {
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const profiles = [];
  const motion = OceanMotion;
  for (const sprite of OceanSpeciesAssets) {
    const aspect = sprite.height / sprite.width;
    const cells=Object.values(sprite.rows).flat();
    profiles[sprite.id]={aspect,mouth:sprite.mouth,body:sprite.body,
      mouthReach:Math.max(...cells.map(({mouth:[x,y],w,h})=>Math.hypot(x-.5,(y-.5)*h/w))),
      bodyReach:Math.max(...cells.map(({body:[x,y,rx,ry],w,h})=>Math.hypot(Math.abs(x-.5)+rx,(Math.abs(y-.5)+ry)*h/w)))};
  }
  const anatomy = id => profiles[id];
  const radius = (size,player=false) => player?Math.max(10.5,size*.11):Math.max(2.2,size*.028);

  function angle(fish) {
    const pitch = (fish.vy || 0) / Math.max(70, Math.abs(fish.vx || 0));
    return clamp(pitch, -.30, .30) * Math.cos(motion.yaw(fish)) + (fish.roll||0);
  }
  function snapshot(fish) {
    const {id, x, y, size, dir = 1, vx = 0, vy = 0} = fish;
    return {id,x,y,size,dir,vx,vy,yaw:motion.yaw(fish),gape:fish.gape||0,
      roll:fish.roll||0,phase:fish.phase||0,animClock:fish.animClock||0,biteTime:fish.biteTime||0,closing:fish.closing,
      isPlayer:!!fish.isPlayer,puff:fish.puff||0,clam:!!fish.clam,shellOpen:fish.shellOpen||0};
  }
  function point(fish,nx,ny,mirror=motion.frame(fish).mirror){
    const dx=(nx-.5)*fish.size*(mirror?-1:1);
    const cell=motion.frame(fish).cell,dy=(ny-.5)*fish.size*cell.h/cell.w;
    const pitch=angle(fish),cos=Math.cos(pitch),sin=Math.sin(pitch);
    return {x:fish.x+dx*cos-dy*sin,y:fish.y+dx*sin+dy*cos};
  }
  function mouth(fish){
    const {cell,mirror}=motion.frame(fish);
    return {...point(fish,cell.mouth[0],cell.mouth[1],mirror),r:radius(fish.size,fish.isPlayer)};
  }
  function body(fish){
    const {cell,mirror}=motion.frame(fish),[x,y,rx,ry]=cell.body;
    return {...point(fish,x,y,mirror),rx:rx*fish.size,ry:ry*fish.size*cell.h/cell.w,angle:angle(fish)};
  }
  function poseBetween(start, end, t) {
    const mix = (a, b) => a + (b - a) * t;
    return {id: end.id, dir: end.dir, x: mix(start.x, end.x), y: mix(start.y, end.y),
      yaw: mix(motion.yaw(start), motion.yaw(end)), gape: mix(start.gape||0, end.gape||0),
      animClock:mix(start.animClock||0,end.animClock||0),roll:mix(start.roll||0,end.roll||0),phase:end.phase||0,
      biteTime:mix(start.biteTime||0,end.biteTime||0),closing:end.closing,isPlayer:!!end.isPlayer,
      puff:mix(start.puff||0,end.puff||0),clam:!!end.clam,shellOpen:mix(start.shellOpen||0,end.shellOpen||0),
      size: mix(start.size, end.size), vx: mix(start.vx, end.vx), vy: mix(start.vy, end.vy)};
  }
  function beforeTurn(start, end) {
    // A sprite mirror is instant. Do not trace a bite through the fish's own belly.
    return Number.isFinite(end.yaw) || start.dir === end.dir ? start : {...start, dir:end.dir, yaw:motion.yaw(end), vx:end.vx, vy:end.vy};
  }
  function inBodyFrame(point, target) {
    const dx = point.x - target.x, dy = point.y - target.y;
    const cos = Math.cos(target.angle), sin = Math.sin(target.angle);
    return {x: dx * cos + dy * sin, y: -dx * sin + dy * cos};
  }
  function segmentMeetsEllipse(start, end, rx, ry) {
    const x = start.x / rx, y = start.y / ry;
    const dx = (end.x - start.x) / rx, dy = (end.y - start.y) / ry;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? clamp(-(x * dx + y * dy) / lengthSquared, 0, 1) : 0;
    return (x + t * dx) ** 2 + (y + t * dy) ** 2 <= 1;
  }
  function bite(attacker, attackerStart, target, targetStart) {
    const startA = attackerStart || attacker, startB = targetStart || target;
    const sizeA = Math.max(startA.size, attacker.size), sizeB = Math.max(startB.size, target.size);
    const reach = anatomy(attacker.id).mouthReach * sizeA + radius(sizeA,attacker.isPlayer) + anatomy(target.id).bodyReach * sizeB;
    // Reject distant pairs before computing any rotated ellipses. Check the
    // whole travel interval, so neither a dash nor moving prey can be skipped.
    const x0 = startA.x - startB.x, x1 = attacker.x - target.x;
    const y0 = startA.y - startB.y, y1 = attacker.y - target.y;
    if (Math.min(x0, x1) > reach || Math.max(x0, x1) < -reach ||
        Math.min(y0, y1) > reach || Math.max(y0, y1) < -reach) return false;

    const previousA = beforeTurn(startA, attacker), previousB = beforeTurn(startB, target);
    const pitchChange = Math.max(Math.abs(angle(attacker) - angle(previousA)), Math.abs(angle(target) - angle(previousB)));
    const yawChange=Math.max(Math.abs(motion.yaw(attacker)-motion.yaw(previousA)),Math.abs(motion.yaw(target)-motion.yaw(previousB)));
    const steps=Math.max(1, Math.ceil(pitchChange/.045), Math.ceil(yawChange/.075));
    let oldMouth=mouth(previousA), oldBody=body(previousB), oldFace=motion.biteSide(previousA);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const nextPose=i===steps?attacker:poseBetween(previousA,attacker,t);
      const newMouth=mouth(nextPose), newFace=motion.biteSide(nextPose);
      const newBody = body(i === steps ? target : poseBetween(previousB, target, t));
      const reachMouth = Math.max(oldMouth.r, newMouth.r);
      // Do not trace a bite between opposite sides or through an occluded mouth.
      if (oldFace!==0 && oldFace===newFace &&
          segmentMeetsEllipse(inBodyFrame(oldMouth, oldBody), inBodyFrame(newMouth, newBody),
          Math.max(oldBody.rx, newBody.rx) + reachMouth, Math.max(oldBody.ry, newBody.ry) + reachMouth)) return true;
      oldFace = newFace;
      oldMouth = newMouth;
      oldBody = newBody;
    }
    return false;
  }
  function contact(first, second) {
    const a = body(first), b = body(second), dx = b.x - a.x, dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    const direction = distance===0?0:Math.atan2(dy, dx);
    const radialExtent = ellipse => 1 / Math.hypot(Math.cos(direction - ellipse.angle) / ellipse.rx,
      Math.sin(direction - ellipse.angle) / ellipse.ry);
    const overlap=radialExtent(a)+radialExtent(b)-distance;
    return overlap>=0?{nx:distance?dx/distance:1,ny:distance?dy/distance:0,depth:overlap}:null;
  }
  const touches=(a,b)=>!!contact(a,b);
  return {anatomy, angle, snapshot, point, mouth, body, bite, touches,contact};
})();
