import test from 'node:test';import assert from 'node:assert';
import {stepCar} from '../src/physics.js';import {makeTraffic,stepTraffic,collide} from '../src/traffic.js';
const car=()=>({x:0,s:0,v:0,wheel:0,heading:0,w:1.85,l:4.5});
const run=(c,i,n)=>{for(let k=0;k<n;k++)stepCar(c,{gas:0,brake:0,steer:0,center:4,...i},1/60)};
test('gaz, fren, direksiyon',()=>{const c=car();run(c,{gas:1},300);assert(c.v>15);run(c,{steer:1},60);assert(c.x>.2);run(c,{brake:1},600);assert.equal(c.v,0)});
test('trafik iç içe geçmez',()=>{const t=makeTraffic(),p=car();p.s=-60;for(let k=0;k<7200;k++){stepTraffic(t,p,1/60);p.s+=20/60}
  for(const a of t)for(const b of t)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.s-b.s)>=(a.l+b.l)/2-.5)});
test('çarpışma ayırır',()=>{const p={...car(),v:20},c={x:0,s:4,v:5,w:1.8,l:4.5};assert(collide(p,[c])>0);assert(c.s-p.s>=4.49)});
