export function stepCar(c,i,dt){
  const v=c.v,drive=i.gas*5.2*Math.max(0,1-v/62),brake=i.brake*9.5+(i.hand?4:0),drag=v>0?0.12+0.00042*v*v:0;
  c.v=Math.max(0,v+(drive-brake-drag)*dt);
  c.wheel+=(i.steer*0.5/(1+v/14)-c.wheel)*Math.min(1,dt*(i.steer?6:i.center));
  const yaw=Math.max(-0.35,Math.min(0.35,v*c.wheel/2.7));
  c.heading+=(yaw-c.heading*(i.steer?0.8:2.5))*dt;
  c.heading=Math.max(-0.2,Math.min(0.2,c.heading));
  c.x+=Math.sin(c.heading)*c.v*dt;c.s+=Math.cos(c.heading)*c.v*dt;
}
