export const LANES=[-3.6,0,3.6];
const COL=[0x2458c6,0xb3261e,0xe9ecee,0x16181b,0x8a9096,0x2f7d5b];
const TYPES=[[1.8,1.45,4.5],[1.75,1.55,3.9],[1.95,1.85,4.7],[2.2,2.8,7]];
export function makeTraffic(n=14){return Array.from({length:n},(_,i)=>{const [w,h,l]=TYPES[i%4],lane=i%3,v=18+(i*7%11);
  return{lane,x:LANES[lane],s:i<3?-25-i*18:(i-2)*24,v,cruise:v,w,h,l,color:COL[i%6],t:2+i%5,sig:0}})}
const gap=(a,lane,all)=>all.reduce((m,b)=>b!==a&&Math.abs(b.x-LANES[lane])<2&&b.s>a.s?Math.min(m,b.s-a.s-(a.l+b.l)/2):m,999);
const free=(a,lane,all)=>all.every(b=>b===a||(b.lane!==lane&&Math.abs(b.x-LANES[lane])>2)||Math.abs(b.s-a.s)>18);
export function stepTraffic(cars,p,dt){
  const all=[...cars,p];
  for(const c of cars){
    const g=gap(c,c.lane,all),want=g<8+c.v*1.1?Math.max(0,c.cruise*(g-6)/(8+c.v)):c.cruise;
    c.v=Math.max(0,c.v+Math.max(-8,Math.min(2,want-c.v))*dt);
    c.t-=dt;
    if(c.t<0&&g<40){const to=[c.lane-1,c.lane+1].find(l=>l>=0&&l<3&&free(c,l,all));
      if(to!==undefined){c.sig=to>c.lane?1:-1;c.lane=to;c.t=6}}
    c.x+=Math.max(-1.3*dt,Math.min(1.3*dt,LANES[c.lane]-c.x));
    if(Math.abs(c.x-LANES[c.lane])<0.05)c.sig=0;
    c.s+=c.v*dt;
    const rel=c.s-p.s;
    if(rel<-120||rel>320){const s=p.s+(rel<0?220+Math.random()*90:-100);
      if(all.every(b=>Math.abs(b.s-s)>15)){c.s=s;c.v=c.cruise}}
  }
  for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dz=b.s-a.s,o=(a.l+b.l)/2-Math.abs(dz);
    if(o>0&&Math.abs(a.x-b.x)<(a.w+b.w)/2){const d=Math.sign(dz)||1;a.s-=d*o/2;b.s+=d*o/2;[a.v,b.v]=[b.v,a.v]}}
}
export function collide(p,cars){
  let hit=0;
  for(const c of cars){const dx=p.x-c.x,ds=p.s-c.s,ox=(p.w+c.w)/2-Math.abs(dx),os=(p.l+c.l)/2-Math.abs(ds);
    if(ox<=0||os<=0)continue;
    hit=Math.max(hit,Math.abs(p.v-c.v)+1);
    if(ox<os){const d=Math.sign(dx)||1;p.x+=d*ox/2;c.x-=d*ox/2;p.heading=d*0.05;p.v*=0.97}
    else{const d=Math.sign(ds)||1;p.s+=d*os/2;c.s-=d*os/2;const m=(p.v+c.v)/2;p.v=Math.max(0,m+d*2);c.v=Math.max(0,m-d*2)}}
  return hit;
}
