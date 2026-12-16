'use strict';
// All coordinates here are projected map pixels. Use centroids rather than a
// grid so two neighbours don't separate just because they cross a grid line.
function clusterPoints(points, spacing) {
  const groups = points.map(p => ({x:p.x,y:p.y,members:[p.site]}));
  for (;;) {
    let pair, best=spacing*spacing;
    for(let i=0;i<groups.length;i++){
      for(let j=i+1;j<groups.length;j++){
        const a=groups[i], b=groups[j];
        const distance=(a.x-b.x)**2+(a.y-b.y)**2;
        if(distance<best){best=distance;pair=[i,j]}
      }
    }
    if(!pair)return groups;
    const [i,j]=pair, a=groups[i], b=groups[j];
    const weight=b.members.length/(a.members.length+b.members.length);
    a.x+=(b.x-a.x)*weight;
    a.y+=(b.y-a.y)*weight;
    a.members.push(...b.members);
    groups.splice(j,1);
  }
}

// Minimum pixels per degree needed to keep each requested site independent.
// Include neighbours outside the group, which may enter the view after zooming.
function separationScale(members,all,aspect,spacing){
  let nearest=Infinity;
  for(const a of members)for(const b of all){
    if(a!==b)nearest=Math.min(nearest,Math.hypot(a.x-b.x,(a.y-b.y)*aspect));
  }
  return spacing/nearest;
}
