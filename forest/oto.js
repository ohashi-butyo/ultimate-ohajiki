/* 音：電子音のメロディは使わない。木・太鼓・弦・石・紙・声を、鳴り方から計算して作る */
const OTO=(()=>{let ac,out,on=true,bed=0;const str={};
 const start=()=>{if(!on)return false;try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const d=ac.createDynamicsCompressor(),v=ac.createConvolver(),w=ac.createGain(),n=ac.sampleRate*.9|0,b=ac.createBuffer(2,n,ac.sampleRate);
   for(let c=0;c<2;c++){const x=b.getChannelData(c);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,5)*(i<400?.3:1)}v.buffer=b;w.gain.value=.16;out=ac.createGain();out.gain.value=.8;out.connect(d);out.connect(v);v.connect(w).connect(d);d.connect(ac.destination)}
   if(ac.state==='suspended')ac.resume();return true}catch(e){return false}};
 const env=(t,v,l,a=.002)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+l);g.connect(out);return g};
 const tone=(f,t,v,l,to)=>{const o=ac.createOscillator();o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+l*.6);o.connect(env(t,v,l));o.start(t);o.stop(t+l+.05)};
 let nb;const noise=(t,v,l,f,q=1,type='bandpass',to)=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=nb;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+l);b.Q.value=q;s.connect(b).connect(env(t,v,l,.004));s.start(t,Math.random());s.stop(t+l+.05)};
 const now=()=>ac.currentTime+.005,r=(a,b)=>a+Math.random()*(b-a);
 const wood=(f,t,v=.3)=>{tone(f,t,v,.07);tone(f*2.71,t,v*.4,.035);noise(t,v*.7,.018,f*3,.8)},drum=(t,v=.6,f=92)=>{tone(f*1.7,t,v,.42,f);noise(t,v*.35,.05,420,.7)};
 // 弦：張った糸をはじいた時の減り方をまねる
 const pluck=(f,t,v=.35)=>{const k=Math.round(f);if(!str[k]){const n=ac.sampleRate*1.1|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),p=Math.round(ac.sampleRate/f);for(let i=0;i<p;i++)d[i]=(Math.random()*2-1)*(i<p*.5?1:.4);for(let i=p;i<n;i++)d[i]=(d[i-p]*.56+d[i-p+1]*.436);str[k]=b}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=str[k];g.gain.value=v;s.connect(g).connect(out);s.start(t);noise(t,v*.5,.02,1900,1)};
 const S={
  tap(t){wood(r(420,480),t,.18)},hit(t){wood(r(620,980),t,r(.16,.3));noise(t,.14,.03,r(1800,2600),2)},
  turn(t){drum(t,.5,105);pluck(147,t+.16);pluck(196,t+.34);pluck(156,t+.5,.28)},
  gem(t){for(let i=0;i<3;i++){const u=t+i*r(.05,.09),f=r(1700,2500);tone(f,u,.07,.2);tone(f*1.83,u,.05,.13);tone(f*2.9,u,.03,.07)}noise(t,.06,.12,900,.6)},
  paper(t){noise(t,.16,.16,1800,.6,'bandpass',4200)},
  rub(t){for(let i=0;i<5;i++)noise(t+i*.1,.17,.085,i%2?900:1400,.9,'bandpass',i%2?1500:800)},
  bad(t){drum(t,.5,70);pluck(110,t+.05,.3);pluck(104,t+.07,.3)},
  event(t){wood(880,t,.3);wood(880,t+.13,.24);wood(700,t+.22,.24);drum(t+.36,.45,120)},
  stamp(t){drum(t,.35,160);noise(t,.2,.03,700,.7)},
  win(t){const b=.19;[0,1,1.5,2,3,3.5,4,4.5,5,6].forEach((x,i)=>drum(t+x*b,i%3?.3:.6,i%3?130:88));[0,.5,1,2,2.5,3,4,5,5.5,6].forEach((x,i)=>pluck([294,392,311,294,440,392,311,294,220,294][i],t+x*b+.02,.28));[1,3,5].forEach(x=>wood(1040,t+x*b,.2))},
  end(t){drum(t,.9,48);drum(t+.42,.7,46);noise(t,.3,1.6,160,.8,'lowpass',60)},
  // 魔物の声：名前ごとに高さ・うなり・かすれが違う
  voice(t,k){let h=7;for(const c of String(k))h=(h*31+c.charCodeAt(0))%9973;const q=n=>(h*n%97)/97,f=60+q(7)*260,l=.35+q(13)*.5,o=ac.createOscillator(),m=ac.createOscillator(),mg=ac.createGain(),a=ac.createBiquadFilter(),b=ac.createBiquadFilter(),g=env(t,.5,l,.04);
   o.type='sawtooth';o.frequency.setValueAtTime(f*(.8+q(17)*.5),t);o.frequency.linearRampToValueAtTime(f*(1+q(19)*.5),t+l*.3);o.frequency.exponentialRampToValueAtTime(f*.55,t+l);m.frequency.value=12+q(23)*45;mg.gain.value=f*.25;m.connect(mg).connect(o.frequency);a.type=b.type='bandpass';a.frequency.setValueAtTime(350+q(29)*500,t);a.frequency.linearRampToValueAtTime(250+q(31)*700,t+l);b.frequency.value=1100+q(37)*1400;a.Q.value=b.Q.value=5;o.connect(a).connect(g);o.connect(b).connect(g);o.start(t);m.start(t);o.stop(t+l+.1);m.stop(t+l+.1);noise(t,.08+q(41)*.14,l*.8,700+q(43)*1200,1.2);drum(t,.5,64)}};
 // 夜の森：ときどき虫と、遠くの木の音
 const forest=()=>{if(on&&ac&&ac.state==='running'&&!document.hidden&&S.live){const t=now();if(Math.random()<.7){const f=r(3900,4700);for(let i=0;i<8;i++)tone(f,t+i*.055,.006,.03)}else wood(r(240,330),t,.035)}bed=setTimeout(forest,3000+Math.random()*4500)};
 return{play(n,...a){if(start())try{S[n](now(),...a)}catch(e){}},live(v){S.live=v;if(v&&!bed)forest()},set(v){on=v;if(ac&&!v)ac.suspend();else if(ac)ac.resume()}}})();

/* サイコロ：立体のまま転がして、出目の面を手前に向けて止める */
const SAI=(()=>{const mul=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j])),rot=(x,y,z,t)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;const c=Math.cos(t),s=Math.sin(t),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
 const N={1:[0,0,1],6:[0,0,-1],2:[1,0,0],5:[-1,0,0],3:[0,1,0],4:[0,-1,0]},PIPS={1:[[0,0]],2:[[-.45,-.45],[.45,.45]],3:[[-.5,-.5],[0,0],[.5,.5]],4:[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]],5:[[-.5,-.5],[.5,-.5],[0,0],[-.5,.5],[.5,.5]],6:[[-.45,-.55],[-.45,0],[-.45,.55],[.45,-.55],[.45,0],[.45,.55]]};
 const to=d=>d===1?rot(0,1,0,0):d===6?rot(0,1,0,Math.PI):d===2?rot(0,1,0,-Math.PI/2):d===5?rot(0,1,0,Math.PI/2):d===3?rot(1,0,0,Math.PI/2):rot(1,0,0,-Math.PI/2),rest=(d,z=.3)=>mul(rot(1,.55,0,.5),mul(rot(0,0,1,z),to(d)));
 const ap=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
 function paint(x,M,X,Y,s,h=0){const poly=p=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath()};x.fillStyle='rgba(23,20,26,.55)';poly([[-1.3,-.2],[.2,-1],[1.5,-.1],[1.2,1],[-.3,1.3]].map(([a,b])=>[X+(a+.4)*s*(1-h*.002)+h*.5,Y+(b+.45)*s+h*.25]));x.fill();
  for(let d=1;d<7;d++){const n=N[d],u=n[0]?[0,1,0]:[1,0,0],w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],c=ap(M,n);if(c[2]<=.02)continue;const at=(a,b)=>{const q=ap(M,[0,1,2].map(i=>n[i]+u[i]*a+w[i]*b));return[X+q[0]*s,Y-h+q[1]*s]};
   poly([at(-1,-1),at(1,-1),at(1,1),at(-1,1)]);x.fillStyle=c[2]>.7?'#f3f1ea':c[0]-c[1]>0?'#d8d3c6':'#b9b2a2';x.fill();x.lineWidth=s*.11;x.lineJoin='bevel';x.strokeStyle='#17141a';x.stroke();
   for(const[a,b]of PIPS[d]){const z=d===1?.36:.19;poly([at(a-z,b-z*.5),at(a-z*.3,b-z),at(a+z*.9,b-z*.7),at(a+z,b+z*.5),at(a+z*.2,b+z),at(a-z*.8,b+z*.7)]);x.fillStyle=d===1?'#e0392b':'#17141a';x.fill()}}}
 return{still(c,d){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);paint(x,rest(d),c.width*.47,c.height*.47,c.width*.27)},
  throw(c,d,ms,from,hit){const w=innerWidth,h=innerHeight,k=Math.min(2,devicePixelRatio||1),x=c.getContext('2d');c.width=w*k;c.height=h*k;c.hidden=false;const[sx,sy,ex,ey]=from,ax=[Math.random()-.5,Math.random()-.5,(Math.random()-.5)*.6],F=rest(d,Math.random()*.8-.4),turn=9+Math.random()*5,cuts=[.34,.6,.78,.9];let b=0;
   if(ms<60||matchMedia('(prefers-reduced-motion:reduce)').matches){hit();return Promise.resolve()}
   return new Promise(r=>{const t0=performance.now(),f=()=>{const t=Math.min(1,(performance.now()-t0)/ms),e=1-Math.pow(1-t,2.2);while(b<4&&t>cuts[b]){hit(b++)}const i=cuts.findIndex(q=>t<q),a=i<1?0:cuts[i-1],z=i<0?0:cuts[i],u=i<0?0:(t-a)/(z-a),H=i<0?0:[150,70,28,10][i]*4*u*(1-u);x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,w,h);paint(x,mul(rot(...ax,turn*Math.pow(1-t,1.6)),F),sx+(ex-sx)*e,sy+(ey-sy)*e,32,H);t<1?requestAnimationFrame(f):r()};f()})},clear(c){c.hidden=true}}})();
