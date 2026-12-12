import * as T from '../vendor/three.js';
import {stepCar} from './physics.js';
import {makeTraffic,stepTraffic,collide,LANES} from './traffic.js';
import {makeAudio} from './audio.js';
const $=id=>document.getElementById(id);
const set={quality:1.5,volume:.8,engine:1,sens:1,center:4,gas:1,brake:1,fov:68,mirror:384};
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true});R.shadowMap.enabled=true;R.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color(0x8fa9c4);scene.fog=new T.Fog(0x8fa9c4,90,330);
scene.add(new T.HemisphereLight(0xcfe0ff,0x4a4438,1.3));
const sun=new T.DirectionalLight(0xffd9a8,1.8);sun.position.set(-20,30,10);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-20,right:20,top:40,bottom:-40});scene.add(sun);
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.7,...o});
function mesh(geo,m,x,y,z,parent=scene,layer=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.layers.set(layer);o.receiveShadow=true;parent.add(o);return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const grain=document.createElement('canvas');grain.width=grain.height=256;const gx=grain.getContext('2d');
for(let i=0;i<65536;i++){const k=55+Math.random()*35;gx.fillStyle=`rgb(${k},${k},${k+3})`;gx.fillRect(i%256,i>>8,1,1)}
const asphalt=new T.CanvasTexture(grain);asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(3,120);asphalt.colorSpace=T.SRGBColorSpace;
mesh(new T.PlaneGeometry(13,700),mat(0xffffff,{map:asphalt,roughness:.95}),0,0,0).rotation.x=-Math.PI/2;
mesh(new T.PlaneGeometry(500,700),mat(0x66704a),0,-.05,0).rotation.x=-Math.PI/2;
const white=mat(0xe8e8e0),steel=mat(0xaab2b8,{metalness:.5,roughness:.4}),scroll=new T.Group();scene.add(scroll);
for(const x of[-5.5,5.5])mesh(box(.15,.01,700),white,x,.01,0);
for(const x of[-6.6,6.6])mesh(box(.12,.3,700),steel,x,.7,0);
for(let z=-384;z<144;z+=12){for(const x of[-1.8,1.8])mesh(box(.14,.01,5),white,x,.012,z,scroll);
  for(const x of[-6.65,6.65])mesh(box(.1,.8,.1),steel,x,.4,z,scroll)}
for(let z=-384;z<144;z+=24)for(const x of[-14,15]){const h=3+(z*z%7)/2;mesh(new T.ConeGeometry(1.6,h,7),mat(0x35513a),x+(z%5),h/2,z,scroll)}
const glass=mat(0x1b2733,{metalness:.6,roughness:.15}),tyre=mat(0x111111),wheelGeo=new T.CylinderGeometry(.34,.34,.25,16).rotateZ(Math.PI/2);
const traffic=makeTraffic();
for(const c of traffic){const g=new T.Group(),paint=mat(c.color,{metalness:.35,roughness:.3});
  mesh(box(c.w,c.h*.45,c.l),paint,0,c.h*.22+.3,0,g).castShadow=true;
  mesh(box(c.w*.9,c.h*.4,c.l*(c.h>2?.95:.55)),c.h>2?paint:glass,0,c.h*.65+.3,c.h>2?0:.2,g).castShadow=true;
  for(const x of[-1,1])for(const z of[-1,1])mesh(wheelGeo,tyre,x*c.w/2,.34,z*c.l*.32,g);
  c.lamps=[-1,1].map(x=>mesh(box(.28,.14,.06),mat(0x552200,{emissive:0xff8800}),x*c.w*.38,.75,c.l/2+.04,g));
  for(const z of[-1,1])for(const x of[-1,1])mesh(box(.3,.12,.04),mat(z>0?0xaa0000:0xffffee,{emissive:z>0?0x550000:0x333322}),x*c.w*.22,.75,z*(c.l/2+.02),g);
  scene.add(g);c.g=g}
const car=new T.Group();scene.add(car);
const P={x:0,s:0,v:0,wheel:0,heading:0,w:1.85,l:4.5};
const trim=mat(0x20252b,{roughness:.55}),soft=mat(0x353b42,{roughness:.9}),alu=mat(0x9aa0a6,{metalness:.6,roughness:.3});
const add=(g,m,x,y,z,p=car)=>mesh(g,m,x,y,z,p,1);
add(box(2,.34,.4),trim,0,.67,-.78);add(box(2,.04,.5),soft,0,.85,-.82);add(box(1.9,.015,.02),alu,0,.76,-.57);
add(box(1.8,.06,.9),mat(0x2458c6,{metalness:.35,roughness:.25}),0,.76,-1.55);
for(const s of[-1,1]){add(box(.09,1.1,.09),trim,s*1.02,1.3,-.72).rotation.set(.45,0,s*.18);
  add(box(.1,.65,1.6),soft,s*1.03,.55,.1);add(box(.14,.06,.7),trim,s*.96,.82,0);
  for(let k=0;k<4;k++)add(box(.2,.012,.02),alu,s*.12+.1,.7+k*.022,-.575)}
add(box(2.1,.1,.35),trim,0,1.75,-.45);add(box(.42,.2,.03),mat(0x07131d,{emissive:0x0a2030}),.12,.72,-.565);
add(box(.55,.14,.02),soft,.62,.68,-.575);add(box(.26,.12,.7),trim,0,.46,-.3);add(box(.05,.14,.05),alu,0,.58,-.3);
const wheel=new T.Group();wheel.position.set(-.38,.675,-.4);wheel.rotation.x=-.3;car.add(wheel);
const spin=new T.Group();wheel.add(spin);
add(new T.TorusGeometry(.19,.022,12,48),trim,0,0,0,spin);add(new T.CylinderGeometry(.06,.06,.04,24).rotateX(Math.PI/2),soft,0,0,0,spin);
for(const a of[0,Math.PI,-Math.PI/2])add(box(.14,.028,.02),alu,Math.cos(a)*.11,Math.sin(a)*.11,0,spin).rotation.z=a;
const wipers=[-.55,.25].map(x=>{const g=new T.Group();g.position.set(x,.9,-1);car.add(g);add(box(.55,.014,.014),tyre,.27,0,0,g);return g});
const lamps=[-1,1].map(s=>add(box(.1,.03,.05),mat(0x442200,{emissive:0xff8800}),s*.82,.82,-1.7));
const beam=new T.SpotLight(0xfff1d0,0,120,.5,.5,1);beam.position.set(0,.8,-2.3);beam.target.position.set(0,0,-30);car.add(beam,beam.target);
const dash=document.createElement('canvas');dash.width=512;dash.height=192;const dc=dash.getContext('2d'),dtex=new T.CanvasTexture(dash);dtex.colorSpace=T.SRGBColorSpace;
add(new T.PlaneGeometry(.44,.165),new T.MeshBasicMaterial({map:dtex,toneMapped:false}),-.38,.845,-.555).rotation.x=-.2;
const cam=new T.PerspectiveCamera(set.fov,1,.05,500);cam.layers.enable(1);cam.position.set(-.38,1.22,.2);car.add(cam);
const mirrors=[[-1,1.04,-.66,.28,.17,.1],[.6,1.03,-.75,.28,.17,-.1],[-.02,1.46,-.55,.36,.11,0]].map(([x,y,z,w,h,yaw],i)=>{
  const rt=new T.WebGLRenderTarget(set.mirror,Math.round(set.mirror*h/w));rt.texture.repeat.x=-1;rt.texture.offset.x=1;
  const view=new T.PerspectiveCamera(i<2?26:18,w/h,.3,250);view.position.set(i<2?x*1.1:0,i<2?1.15:1.5,i<2?-.6:2.3);view.rotation.y=Math.PI+yaw;car.add(view);
  const face=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:rt.texture}),x,y,z);face.lookAt(-.38,1.22,.2);
  add(box(w+.035,h+.035,.03),trim,x,y,z).translateZ(-.025);car.children.at(-1).quaternion.copy(face.quaternion);
  car.children.at(-1).position.set(x,y,z).addScaledVector(new T.Vector3(0,0,1).applyQuaternion(face.quaternion),-.025);
  return{rt,view,h:h/w}});
const keys=new Set(),touch={steer:0,gas:0,brake:0};
let sig=0,haz=false,light=0,wipe=false,audio,running=false,damage=0,km=0,shake=0,pedal=0,brk=0,blink=false,passed=0,clean=0,inlane=0,cool=0,pitch=0;
function press(k){if(k==='KeyQ')sig=sig===-1?0:-1;if(k==='KeyE')sig=sig===1?0:1;if(k==='KeyH')haz=!haz;
  if(k==='KeyL'){light=(light+1)%3;beam.intensity=[0,60,160][light];beam.distance=light===2?220:90;beam.target.position.y=light===2?.6:0}
  if(k==='KeyR')wipe=!wipe}
addEventListener('keydown',e=>{if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(!e.repeat)press(e.code);keys.add(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;b.onpointerdown=()=>{press(k);keys.add(k)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys.delete(k)}
function pad(id,fn){const e=$(id);const move=ev=>{if(e.hasPointerCapture(ev.pointerId)){const r=e.getBoundingClientRect();touch[id]=fn((ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height)}};
  e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);move(ev)};e.onpointermove=move;e.onpointerup=e.onpointercancel=e.onlostpointercapture=()=>touch[id]=0}
pad('steer',x=>Math.max(-1,Math.min(1,x*2-1)));for(const id of['gas','brake'])pad(id,(x,y)=>Math.max(.15,Math.min(1,1.15-y)));
function resize(){R.setPixelRatio(Math.min(devicePixelRatio,set.quality));R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=set.fov;cam.updateProjectionMatrix();
  sun.castShadow=set.quality>1;for(const m of mirrors)m.rt.setSize(set.mirror,Math.round(set.mirror*m.h))}
addEventListener('resize',resize);
for(const [k,n,min,max,step] of[['quality','Grafik kalitesi',1,2,.5],['volume','Ses',0,1,.1],['engine','Motor sesi',0,1,.1],['sens','Direksiyon hassasiyeti',.4,1.6,.1],['center','Merkezleme hızı',1,10,1],['gas','Gaz hassasiyeti',.4,1.6,.1],['brake','Fren hassasiyeti',.4,1.6,.1],['fov','Görüş açısı',55,85,1],['mirror','Ayna kalitesi',128,512,128]]){
  const l=document.createElement('label');l.innerHTML=`${n}<input type="range" min="${min}" max="${max}" step="${step}" value="${set[k]}">`;l.lastChild.oninput=e=>{set[k]=+e.target.value;resize()};$('settings').append(l)}
$('gear').onclick=()=>$('settings').hidden=!$('settings').hidden;
$('full').onclick=()=>document.documentElement.requestFullscreen?.();
$('go').onclick=()=>{audio=makeAudio(set);running=true;$('start').hidden=true;$('go').blur()};
function drawDash(rpm){const c=dc;c.fillStyle='#070d13';c.fillRect(0,0,512,192);c.textAlign='center';
  for(const[x,val,max,label]of[[95,P.v*3.6,240,'km/sa'],[417,rpm/1000,8,'x1000 d/dk']]){c.lineWidth=10;c.strokeStyle='#26333f';c.beginPath();c.arc(x,100,72,2.4,7);c.stroke();
    c.strokeStyle='#e8a33d';c.beginPath();c.arc(x,100,72,2.4,2.4+4.6*Math.min(1,val/max));c.stroke();c.fillStyle='#fff';c.font='bold 38px sans-serif';c.fillText(max>10?val.toFixed(0):val.toFixed(1),x,108);c.font='14px sans-serif';c.fillText(label,x,135)}
  const fuel=Math.max(0,1-km/500),gear=P.v<.5&&!pedal?'P':'D'+Math.min(6,1+Math.floor(P.v/9));
  c.font='bold 30px sans-serif';c.fillText(gear,256,95);c.font='15px sans-serif';c.fillText(km.toFixed(2)+' km',256,125);c.fillText('Yakıt %'+(fuel*100).toFixed(0),256,148);
  c.font='bold 17px sans-serif';const icon=(t,x,on,col)=>{c.fillStyle=on?col:'#26333f';c.fillText(t,x,35)};
  icon('◀',175,blink&&(sig<0||haz),'#3f6');icon('▶',337,blink&&(sig>0||haz),'#3f6');icon(light===2?'UZUN':'FAR',210,light,light===2?'#59f':'#3f6');
  icon('▲',250,haz&&blink,'#f43');icon('MOTOR',297,damage>50,'#fa0');c.font='12px sans-serif';c.fillStyle=keys.has('Space')?'#f43':'#26333f';c.fillText('FREN',225,175);c.fillStyle='#3f6';c.fillText('KEMER ✓',285,175);dtex.needsUpdate=true}
let last=performance.now(),acc=0,lastBlink=false,frame=0;const rels=new Map();
function tick(now){const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;acc+=dt;frame++;
  const down=(...k)=>k.some(x=>keys.has(x))?1:0;
  if(running){
    pedal+=(Math.max(down('KeyW','ArrowUp'),touch.gas)-pedal)*Math.min(1,dt*4);brk+=(Math.max(down('KeyS','ArrowDown'),touch.brake)-brk)*Math.min(1,dt*6);
    const steer=(down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'))||touch.steer;
    const i={gas:Math.min(1,pedal*set.gas)*(damage>=100?.3:1),brake:Math.min(1,brk*set.brake),hand:down('Space'),steer:steer*set.sens,center:set.center};
    const v0=P.v,s0=P.s;stepCar(P,i,dt);stepTraffic(traffic,P,dt);
    const hit=collide(P,traffic);cool-=dt;
    if(Math.abs(P.x)>5.5){P.x=Math.sign(P.x)*5.5;P.heading=0;P.v*=1-dt}
    if(hit&&cool<0){cool=1;damage=Math.min(100,damage+hit*3);shake=.5;clean=0;audio.crash()}
    km+=Math.max(0,P.s-s0)/1000;clean+=dt;
    inlane=LANES.some(l=>Math.abs(P.x-l)<.7)&&P.v>15?inlane+dt:0;
    for(const c of traffic){const rel=c.s-P.s,old=rels.get(c);if(old>0&&old<20&&rel<=0)passed++;rels.set(c,rel)}
    blink=acc%.8<.4;if((sig||haz)&&blink!==lastBlink)audio.tick();lastBlink=blink;
    const rpm=850+(P.v%9)*420+pedal*900;audio.update(P,i,rpm,down('KeyK'));
    pitch+=((P.v-v0)/(dt||1)*.0022-pitch)*Math.min(1,dt*5);shake*=1-dt*5;
    if(frame%3===0)drawDash(rpm);
    $('msg').textContent=cool>0?'Çarpışma! Hasar %'+damage.toFixed(0):'';
    $('task').innerHTML=[['1 km sür',km,1],['10 araç solla',passed,10],['60 sn çarpmadan git',clean,60],['20 sn şeritte kal',inlane,20]].map(([n,v,g])=>`${v>=g?'✓':'○'} ${n} ${Math.floor(Math.min(v,g)*10)/10}/${g}`).join('<br>');
  }
  car.position.x=P.x;car.rotation.y=-P.heading;spin.rotation.z=-P.wheel*7;
  cam.rotation.set(-.13+pitch+(Math.random()-.5)*shake*.08,0,P.wheel*.03);
  scroll.position.z=P.s%24;asphalt.offset.y=(P.s*120/700)%1;
  for(const c of traffic){c.g.position.set(c.x,0,-(c.s-P.s));c.lamps.forEach((l,i)=>l.visible=c.sig===(i?1:-1)&&blink)}
  lamps.forEach((l,i)=>l.material.emissiveIntensity=blink&&(haz||sig===(i?1:-1))?2:0);
  wipers.forEach(w=>w.rotation.z=wipe?(1-Math.cos(acc*4))*.95:0);
  if(frame%(set.quality<1.5?2:1)===0)for(const m of mirrors){R.setRenderTarget(m.rt);R.render(scene,m.view)}
  R.setRenderTarget(null);R.render(scene,cam);requestAnimationFrame(tick)}
resize();drawDash(850);requestAnimationFrame(tick);
window.sim={P,traffic};
