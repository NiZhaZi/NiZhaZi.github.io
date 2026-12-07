/* Campaign progress is the number of consecutive stages cleared, independent
   of which sea is being previewed or explored. */
window.OceanCampaign=(()=>{
  const count=OceanData.levels.length;
  function restore(save){
    // Older saves allowed isolated wins anywhere. Keep those personal records,
    // but only a continuous run from stage one counts towards the new route.
    const gap=save.stars.findIndex(n=>!n);
    const consecutive=gap<0?count:gap;
    save.cleared=Number.isInteger(save.cleared)
      ?Math.max(0,Math.min(save.cleared,consecutive)):consecutive;
    delete save.lastLevel;
  }
  const complete=save=>save.cleared===count;
  const current=save=>Math.min(save.cleared,count-1);
  const unlocked=(save,id)=>Number.isInteger(id)&&id>=0&&id<=current(save);
  function record(save,run,won,stars){
    if(run.runSaved)return;
    run.runSaved=true;
    save.totalEaten+=run.eaten;
    save.bestChain=Math.max(save.bestChain,run.maxChain);
    const id=run.level.id;
    if(run.mode!=='classic'||!unlocked(save,id))return;
    save.best[id]=Math.max(save.best[id],run.score);
    if(!won)return;
    save.stars[id]=Math.max(save.stars[id],stars);
    if(id===save.cleared)save.cleared++;
  }
  return {restore,complete,current,unlocked,record};
})();
