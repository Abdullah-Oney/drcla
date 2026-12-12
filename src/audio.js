export function makeAudio(set){
  const a=new AudioContext(),out=a.createGain();out.connect(a.destination);
  const gain=()=>{const g=a.createGain();g.gain.value=0;g.connect(out);return g};
  const osc=(type,f,g)=>{const o=a.createOscillator();o.type=type;o.frequency.value=f;o.connect(g);o.start();return o};
  const buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const noise=(f,g)=>{const n=a.createBufferSource(),q=a.createBiquadFilter();n.buffer=buf;n.loop=true;q.frequency.value=f;n.connect(q).connect(g);n.start()};
  const eg=gain(),e1=osc('sawtooth',40,eg),e2=osc('square',20,eg),road=gain(),skid=gain(),horn=gain(),amb=gain();
  noise(500,road);noise(2500,skid);noise(180,amb);osc('square',420,horn);osc('square',525,horn);
  const blip=(f,v,len)=>{const g=gain(),o=osc('triangle',f,g);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+len);o.stop(a.currentTime+len)};
  return{update(c,i,rpm,h){const t=a.currentTime,s=(n,v)=>n.gain.setTargetAtTime(v,t,.05);
      out.gain.value=set.volume;e1.frequency.setTargetAtTime(rpm/30,t,.04);e2.frequency.setTargetAtTime(rpm/60,t,.04);
      s(eg,set.engine*(.05+i.gas*.09));s(road,c.v/300);s(skid,c.v>3?i.brake**3*.12:0);s(horn,h?.12:0);s(amb,.04)},
    tick:()=>blip(1400,.12,.04),crash:()=>{blip(70,.8,.5);blip(140,.4,.25)}};
}
