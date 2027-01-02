{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),wait=ms=>new Promise(r=>setTimeout(r,ms));
let g=null,me=null,choose=null,peek=false,fast=false,snd=true,ac=null,gen=0,net=null,hold=null;
const NAMES=['あなた','ミント','カリン','ヨモギ'];
let seats=[['あなた','human'],['ミント','cpu'],['カリン','cpu'],['ヨモギ','off']];
try{const s=JSON.parse(localStorage.getItem('yokubari-mori-1'));if(s&&s.seats.length===4){seats=s.seats;fast=!!s.fast;snd=s.snd!==false}}catch(e){}
const save=()=>{try{localStorage.setItem('yokubari-mori-1',JSON.stringify({seats,fast,snd}))}catch(e){}};
const beep=(...n)=>{if(!snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();n.forEach(([f,t,l=.12,w='triangle'])=>{const o=ac.createOscillator(),v=ac.createGain();o.type=w;o.frequency.value=f;o.connect(v).connect(ac.destination);const a=ac.currentTime+t;v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(.12,a+.01);v.gain.exponentialRampToValueAtTime(.0001,a+l);o.start(a);o.stop(a+l)})}catch(e){}};
const mine=p=>!p.cpu&&!p.remote,humans=()=>g.ps.filter(mine),solo=()=>humans().length===1,pace=()=>net&&!net.host?(net.q.length>2?.15:net.fast?.45:1):fast?.45:1;
const card=(c,cls='')=>`<span class="c ${c.item?'item':''} ${c.v>=8?'gold':''} ${c.v<0?'bad':''} ${cls}">${cardArt(c)}<b>${+c.v}</b><small>${c.item?'魔道具':c.v<0?'呪い':'宝石'}</small></span>`;
const back='<span class="c back">'+svg(P('M50 14 84 40 70 86H30L16 40Z','#f6ecae')+P('M50 14 84 40 50 50 16 40Z','#fff8d0'))+'</span>';
const say=(t,cs=[])=>{$('say').innerHTML=cs.slice(0,3).map(c=>card(c)).join('')+`<span>${esc(t)}${cs.length>3?` ほか${cs.length-3}枚`:''}</span>`};
// --- 待ち受けの画面
const dlg=(html,wide)=>{$('dlg').className=wide?'wide':'';$('dlg').innerHTML=html;$('veil').hidden=false;$('veil').scrollTop=0;const b=$('dlg').querySelector('button');if(b)b.focus({preventScroll:true})};
const close=()=>{$('veil').hidden=true};
const tap=()=>new Promise(r=>{$('dlg').onclick=e=>{const b=e.target.closest('[data-v]');if(b&&!b.disabled){$('dlg').onclick=null;close();r(b.dataset.v)}}});
const cover=async p=>{if(solo())return;if(p===me&&peek)return;dlg(`<h2>${esc(p.name)}</h2><div class="art">${face(p.i)}</div><p>手札を見て選びます。ほかの人は、画面を見ないでください。</p><button class="big" data-v="1">見る</button>`);await tap()};
const info=c=>`<div class="art sq">${cardArt(c)}</div><h2>${esc(c.name)}</h2><p><b>${+c.v}点</b>　${c.item?'魔道具':'宝石'}</p><p>${esc(c.text||'持っているだけで点になる。')}</p>${c.when?`<p class="who">使う時：${esc(c.when)}</p>`:''}`;
// --- 表示
function draw(){if(!g)return;
 $('who').innerHTML=g.ps.map(p=>{const t=[];if(p.next.skip||p.now.skip)t.push('休み');if(p.next.force)t.push('目が'+p.next.force);if(p.next.goblin)t.push('宝なし');if(p.whisper)t.push('1か6');if(p.stash.length)t.push('あずけ'+p.stash.length);if(p.away)t.push('CPU代行');
  return`<button class="pl ${g.ps[g.turn]===p?'on':''}" data-p="${p.i}">${face(p.i)}<b>${esc(p.name)}</b><span>${p.hand.length}枚${p.open?' 公開':''}</span>${t.length?`<i>${t.join('・')}</i>`:''}</button>`}).join('');
 const at=g.at,a=g.area;
 $('nodes').innerHTML=g.slots.map((s,i)=>{const[x,y]=NODE[i],r=i===12?24:17;return`<g class="node" data-n="${i}" role="button" aria-label="${i+1}番">${C(x,y+3,r,'#09282a')+C(x,y,r,s.up?'#cfe3cf':ACOL[areaOf(i)],i===at?'stroke="#f2603f" stroke-width="4"':'stroke="#09282a" stroke-width="2"')}${s.up?`<svg x="${x-r+2}" y="${y-r+2}" width="${2*r-4}" height="${2*r-4}" viewBox="0 0 100 100">${MON[s.m.k]}</svg>`:`<text x="${x}" y="${y+6}" text-anchor="middle">${i+1}</text>`}</g>`}).join('');
 const h=NODE[Math.max(0,at<0?12:at)];$('here').setAttribute('transform',`translate(${h[0]} ${h[1]-(at===12||at<0?6:0)})`);
 const fx=g.fx.map(f=>({storm:'大あらし',lucky:'大当たり',unlucky:'大はずれ'})[f.k]);if(g.chain)fx.push('道づれ');
 $('left').innerHTML=`宝の山 <b>${g.deck.length}</b><br>${AREAS[a<0?4:a].name}${g.dir<0?'・逆回り':''}${fx.length?'<br>'+fx.join('・'):''}`;
 const p=me,see=solo()||peek;$('h-name').textContent=p.name+'の手札';$('h-score').textContent=see?g.score(p)+'点':'';$('b-peek').hidden=solo();$('b-peek').textContent=peek?'かくす':'見る';
 $('hand').innerHTML=p.hand.length?p.hand.map((c,i)=>see?`<button data-c="${i}" aria-label="${esc(c.name)} ${c.v}点">${card(c,choose&&g.can(p,c)?'can':'')}</button>`:back).join(''):'<p>まだ何も持っていない</p>';
 $('b-roll').disabled=!choose;$('b-pass').hidden=!(choose&&choose.pass)}
const ui={
 update:draw,
 async turn(p){if(mine(p)){me=p;peek=false}say(mine(p)?`${p.name}の番。どうする？`:`${p.name}の番`);draw();if(!mine(p))await wait(650*pace());else beep([523,0],[784,.1])},
 choose:(p,o={})=>new Promise(r=>{me=p;choose={r,pass:o.pass};say(p.hand.some(c=>g.can(p,c))?'サイコロを振るか、赤い枠の魔道具を使おう':'サイコロを振ろう');draw()}),
 async say(t,cs=[],p){if(cs.only&&!(solo()&&cs.only.includes(me.i)))cs=[];say(t,cs);if(p){draw();const n=$('who').querySelector(`[data-p="${p.i}"]`);n&&n.classList.add('hit')}else draw();beep([330,0,.08]);await wait((900+t.length*32+(cs.length?450:0))*pace())},
 async gain(p,c){const s=c&&(p===me&&solo()||p.open);say(s?`${p.name}は「${c.name}」を手に入れた`:`${p.name}は宝を1枚引いた`,s?[c]:[]);draw();beep([659,0],[880,.07],[1175,.14]);await wait((s?1250:850)*pace())},
 async roll(p,d,why){say(why||`${p.name}がサイコロを振った`);const e=$('die');e.classList.add('go');for(let i=0;i<7;i++){e.innerHTML=dieArt(1+Math.floor(Math.random()*6));beep([180+i*30,0,.04,'square']);await wait(75*(fast?.6:1))}e.classList.remove('go');e.innerHTML=dieArt(d);say(`${p.name}の目は ${d}`);beep([d===1?196:587,0,.2]);await wait(650*pace())},
 async card(p,c){if(c.mon)beep([165,0,.3,'sawtooth'],[123,.18,.4,'sawtooth']);else beep([440,0],[554,.1],[659,.2]);
  dlg(`<p class="who">${esc(p.name)}に${c.mon?'魔物が現れた':'できごと'}</p><div class="art ${c.ev?'ev':''}">${c.mon?svg(MON[c.mon]):`<span>${esc(c.ev)}</span>`}</div><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p><button class="big" data-v="1">つぎへ</button>`);
  const t=tap();await(!mine(p)?Promise.race([t,wait(2600*pace())]):t);$('dlg').onclick=null;close();draw()},
 async target(p,ps,t){dlg(`<h2>${esc(t)}</h2><div class="pick">${ps.map(q=>`<button data-v="${q.i}">${face(q.i)}<b>${esc(q.name)}</b><span>${q.hand.length}枚</span></button>`).join('')}</div>`);return g.ps[+await tap()]},
 async pick(p,cs,n,t){await cover(p);return new Promise(r=>{const s=new Set;dlg(`<h2>${esc(t)}</h2><p>${esc(p.name)}が選ぶ</p><div class="cards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${card(c)}<em>${esc(c.name)}</em></button>`).join('')}</div><p id="d-note">カードを選ぶと、ここに説明が出る</p><button class="big" id="d-ok" disabled>これに決める</button>`,true);
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i;if(s.has(i))s.delete(i);else{if(s.size>=n)s.delete([...s][0]);s.add(i)}$('dlg').querySelectorAll('[data-i]').forEach(x=>x.setAttribute('aria-pressed',s.has(+x.dataset.i)));$('d-note').textContent=`${cs[i].name}：${cs[i].v}点。${cs[i].text||''}`;$('d-ok').disabled=s.size!==n;$('d-ok').textContent=s.size===n?'これに決める':`あと${n-s.size}枚`}
   else if(e.target.id==='d-ok'&&s.size===n){$('dlg').onclick=null;close();r([...s].map(i=>cs[i]))}}})},
 async order(p,cs){await cover(p);return new Promise(r=>{const s=[];const show=()=>{dlg(`<h2>次に引かれる順に選ぶ</h2><p>1番にした宝が、山のいちばん上になる。</p><div class="cards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="${s.includes(i)}">${card(c)}<em>${s.includes(i)?s.indexOf(i)+1+'番目':esc(c.name)}</em></button>`).join('')}</div><button class="big" id="d-ok" ${s.length<cs.length?'disabled':''}>この順で戻す</button>`,true)};show();
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i,k=s.indexOf(i);k<0?s.push(i):s.splice(k,1);show()}else if(e.target.id==='d-ok'&&s.length===cs.length){$('dlg').onclick=null;close();r(s.map(i=>cs[i]))}}})},
 async ask(p,c,t){await cover(p);dlg(`<p class="who">${esc(p.name)}</p>${info(c)}<h3>${esc(t)}</h3><div class="row"><button class="soft" data-v="0">使わない</button><button class="big" data-v="1">使う</button></div>`);return await tap()==='1'},
 async face(p){dlg(`<h2>どの目にする？</h2><div class="dice">${[1,2,3,4,5,6].map(d=>`<button data-v="${d}" aria-label="${d}">${dieArt(d)}</button>`).join('')}</div><p>1は魔物、2〜5は宝、6はできごと。</p>`);const d=+await tap();$('die').innerHTML=dieArt(d);return d},
 async pickEvent(p,es){dlg(`<h2>どのできごとを起こす？</h2><div class="pick">${es.map((e,i)=>`<button data-v="${i}"><b class="ch">${esc(e.ch)}</b><i><b>${esc(e.name)}</b><br>${esc(e.text)}</i></button>`).join('')}</div>`,true);return es[+await tap()]},
 async look(p,q){await cover(p);dlg(`<h2>${esc(q.name)}の手札</h2><div class="cards">${q.hand.map(c=>`<div>${card(c)}<em>${esc(c.name)}</em></div>`).join('')||'<p>1枚もない</p>'}</div><button class="big" data-v="1">とじる</button>`,true);await tap()}};
// --- 画面の操作
const done=v=>{const c=choose;choose=null;draw();c.r(v)};
$('b-roll').onclick=()=>choose&&done(null);$('b-pass').onclick=()=>choose&&done('pass');$('b-peek').onclick=()=>{peek=!peek;draw()};
const free=()=>$('veil').hidden||!$('dlg').onclick;
$('hand').onclick=async e=>{const b=e.target.closest('[data-c]');if(!b||!$('veil').hidden)return;const c=me.hand[+b.dataset.c],can=choose&&g.can(me,c);
 if(!choose)return;dlg(info(c)+`<div class="row"><button class="soft" data-v="0">とじる</button>${can?'<button class="big" data-v="1">使う</button>':''}</div>`);if(await tap()==='1'&&choose)done(c)};
$('who').onclick=async e=>{const b=e.target.closest('[data-p]');if(!b||!choose||!$('veil').hidden)return;const p=g.ps[+b.dataset.p];if(p.open&&p!==me)await ui.look(me,p)};
$('map').onclick=async e=>{const n=e.target.closest('[data-n]');if(!n||!choose||!$('veil').hidden)return;const i=+n.dataset.n,s=g.slots[i];
 dlg(s.up?`<div class="art">${svg(MON[s.m.k])}</div><h2>${esc(s.m.name)}</h2><p>${esc(s.m.text)}</p><button class="big" data-v="1">とじる</button>`:`<h2>${i+1}番 ${AREAS[areaOf(i)].name}</h2><p>${i===12?'出会った人は、何点あっても最下位。':'まだ見ぬ魔物がいる。このエリアにいるかもしれないのは'}</p>${i===12?'':`<ul>${MONS.filter(m=>m[1]===areaOf(i)).map(m=>`<li><b>${m[2]}</b> ${m[3]}</li>`).join('')}</ul>`}<button class="big" data-v="1">とじる</button>`,i<12&&!s.up);await tap()};
// 遊び方や「やめる？」を読んでいる間は、進行を止める
const pause=p=>{hold=p.then(()=>{hold=null});return p};
const rules=async()=>{if(!$('veil').hidden)return;dlg(`<h2>遊び方</h2><p>番が来たら、<b>サイコロを振る</b>か<b>魔道具を使う</b>か、どちらか1つ。</p><dl><dt>1</dt><dd>魔物に出会う。番号の小さい順に出てくる</dd><dt>2〜5</dt><dd>宝を1枚引く</dd><dt>6</dt><dd>できごとが起こる</dd></dl><p>最初に宝を3枚ずつ持って始まる。魔道具にも点がある。使うか、点として残すかが考えどころ。</p>
 <h3>終わり方</h3><ul><li>宝の山がなくなったら終わり。手札の合計点で勝負。</li><li>13番「森の終着点」に出会っても終わり。その人は何点あっても最下位。</li></ul>
 <details><summary>魔道具 22種</summary><dl>${ITEMS.map(i=>`<dt>${i[1]}（${i[2]}点）</dt><dd>${i[3]}</dd>`).join('')}</dl></details><details><summary>魔物 26種</summary><dl>${MONS.map(m=>`<dt>${m[2]}</dt><dd>${m[3]}</dd>`).join('')}</dl></details><details><summary>できごと 20種</summary><dl>${EVENTS.map(m=>`<dt>${m[2]}</dt><dd>${m[3]}</dd>`).join('')}</dl></details>
 <p class="note">ルールと効果は、ボードゲーム「FOREST&amp;FORTUNE 氷晶の深淵」（CALUX GAMES）を参考にしています。絵と名前と文章は別に作った、非公式の個人制作です。</p><button class="big" data-v="1">とじる</button>`,true);$('veil').scrollTop=0;await pause(tap())};
$('b-rule').onclick=$('b-rule0').onclick=rules;
const opts=()=>{$('b-fast').textContent=fast?'はやい':'ふつう';$('b-fast').setAttribute('aria-label','進む速さ：'+(fast?'はやい':'ふつう'));$('b-snd').textContent=snd?'音あり':'音なし'};
$('b-fast').onclick=()=>{fast=!fast;opts();save()};$('b-snd').onclick=()=>{snd=!snd;opts();save()};
$('b-quit').onclick=async()=>{if(!$('veil').hidden)return;dlg('<h2>冒険をやめる？</h2><p>'+(!net?'このゲームは保存されません。':net.host?'部屋が閉じて、全員のゲームが終わります。':'あなたの代わりに、CPUが続けます。')+'</p><div class="row"><button class="soft" data-v="1">やめる</button><button class="big" data-v="0">つづける</button></div>');if(await pause(tap())==='1')home()};
const home=()=>{gen++;leave();hold=null;$('dlg').onclick=null;close();g=null;choose=null;$('game').hidden=true;$('start').hidden=false;scrollTo(0,0)};
function setup(){$('seats').innerHTML=seats.map(([n,k],i)=>`<div class="seat">${face(i)}<input id="seat-${i}" maxlength="8" value="${esc(n)}" aria-label="${i+1}人目の名前" ${k==='off'?'disabled':''}><div class="seg">${[['human','人'],['cpu','CPU'],['off','なし']].map(([v,t])=>`<button data-s="${i}" data-k="${v}" aria-pressed="${k===v}">${t}</button>`).join('')}</div></div>`).join('');
 const n=seats.filter(s=>s[1]!=='off').length,h=seats.some(s=>s[1]==='human');$('b-go').disabled=n<2||!h;$('b-go').textContent=n<2?'2人以上で遊ぶ':!h?'人を1人入れる':'森に入る'}
$('seats').onclick=e=>{const b=e.target.closest('[data-s]');if(b){seats[+b.dataset.s][1]=b.dataset.k;setup();save()}};
$('seats').oninput=e=>{seats[+e.target.id.slice(5)][0]=e.target.value;save()};
const enter=(n)=>{choose=null;peek=false;hold=null;$('dlg').onclick=null;close();$('start').hidden=true;$('game').hidden=false;$('game').style.setProperty('--n',n);$('game').dataset.n=n;$('die').innerHTML=dieArt(6);$('b-fast').hidden=!!net&&!net.host;scrollTo(0,0)};
const result=(r,btn)=>{const top=r.rank.filter(x=>x.r===1);beep([523,0,.2],[659,.15,.2],[784,.3,.2],[1047,.45,.5]);
 dlg(`<h2>${top.map(x=>esc(x.p.name)).join('と')}の勝ち！</h2><p>${r.why==='boss'?`${esc(r.p.name)}が森の終着点に出会い、最下位になった。`:'宝の山がなくなった。'}</p>${r.rank.map(x=>`<div class="rank"><b>${+x.r}</b>${face(x.p.i)}<div><b>${esc(x.p.name)}</b><div class="gs">${[...x.p.hand,...x.p.stash].sort((a,b)=>b.v-a.v).map(c=>`<span title="${esc(c.name)}">${cardArt(c)}</span>`).join('')}</div></div><b>${+x.s}点</b></div>`).join('')}${btn}`,true)};
async function start(){const id=++gen;
 const ps=net?[{name:net.name},...net.mem.map(m=>({name:m.name,remote:m})),...Array.from({length:net.cpu},(_,i)=>({name:NAMES[3-i],cpu:true}))]:seats.map(([n,k],i)=>({name:n.trim()||NAMES[i],cpu:k==='cpu',k})).filter(p=>p.k!=='off');
 const live=new Proxy(ui,{get:(t,k)=>typeof t[k]!=='function'?t[k]:async(...a)=>{if(id===gen&&net)return hostCall(k,a,id);if(hold)await hold;return id===gen?t[k](...a):new Promise(()=>{})}});
 const ng=new Game(ps,live);g=ng;me=humans()[0];enter(ps.length);say('みんな、宝を3枚ずつ持って出発！');draw();
 if(net){net.on=true;net.mem.forEach(m=>{m.pend=null;m.left=false});for(const p of g.ps)if(p.remote)p.remote.p=p;net.mem.forEach(greet);awake()}
 await wait(900);if(id!==gen)return;const r=await ng.play();if(id!==gen)return;draw();
 if(net){net.on=false;cast(()=>({t:'end',r:{why:r.why,p:r.p&&{name:r.p.name},rank:r.rank.map(x=>({r:x.r,s:x.s,p:{i:x.p.i,name:x.p.name,hand:x.p.hand,stash:x.p.stash}}))}}));net.mem=net.mem.filter(m=>{clearTimeout(m.late);return m.c})}
 result(r,`<div class="row"><button class="soft" data-v="0">${net?'部屋に戻る':'人数を変える'}</button><button class="big" data-v="1">もう一度</button></div>`);
 const v=await tap();if(id!==gen)return;if(v==='1'&&(!net||1+net.mem.length+net.cpu>1))start();else if(net)lobby();else home()}

/* ===== オンライン対戦（PeerJS）=====
   部屋を作った人の端末がゲームを進め、ほかの人には「見せてよい分」だけを送る。
   人の手札は本人と、公開中の時にしか送らない。切れた人は20秒待ってCPUが代わり、戻れば席も戻る */
const ROOM='yokubari-mori-room-',SHOW=new Set(['say','gain','card','roll','turn','update']);
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';s.onload=r;s.onerror=()=>{s.remove();j()};document.head.append(s)});
const awake=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&net)awake()});
const send=(c,m)=>{try{if(c&&c.open)c.send(JSON.stringify(m))}catch(e){}};
const read=d=>{try{const m=JSON.parse(d);return m&&typeof m==='object'?m:{}}catch(e){return{}}};
const clean=n=>String(n||'').trim().slice(0,8)||'なまえなし';
function leave(){const n=net;if(!n)return;net=null;clearInterval(n.tick);if(n.host)n.mem.forEach(m=>{clearTimeout(m.late);send(m.c,{t:'bye'})});else send(n.c,{t:'leave'});setTimeout(()=>{try{n.peer&&n.peer.destroy()}catch(e){}},400)}
const notice=async(t,x)=>{home();dlg(`<h2>${esc(t)}</h2><p>${esc(x)}</p><button class="big" data-v="1">とじる</button>`);await tap()};
const blocked=()=>/claude/.test(location.hostname);
const noNet=()=>notice('ここではオンライン対戦ができません','このページは通信が止められています。GitHub Pagesのほうのページから開いてください。');
// --- 部屋を作った人
const cast=(f,skip)=>net.mem.forEach(m=>{if(m!==skip&&m.c)send(m.c,f(m))});
function state(v){const see=p=>p===v||p.open;return{turn:g.turn,dir:g.dir,chain:g.chain,cur:g.cur,deck:g.deck.length,lost:g.lost,evLost:g.evLost,fx:g.fx.map(f=>({k:f.k})),slots:g.slots.map(s=>s.up?s:{up:false}),
 ps:g.ps.map(p=>({i:p.i,name:p.name,n:p.hand.length,hand:see(p)?p.hand:null,sn:p.stash.length,stash:p===v?p.stash:null,next:p.next,now:p.now,whisper:p.whisper,open:p.open,away:p.away}))}}
const enc=(x,v)=>g.ps.includes(x)?{$p:x.i}:Array.isArray(x)?(x.only&&!x.only.includes(v.i)?[]:x.map(y=>enc(y,v))):x===undefined?null:x;
const args=(k,a,v)=>k==='gain'&&!(a[0]===v||a[0].open)?[enc(a[0],v),null]:k==='look'?[enc(a[0],v),{name:a[1].name,hand:a[1].hand}]:a.map(x=>enc(x,v));
const greet=m=>{send(m.c,{t:'start',you:m.p.i,fast,st:state(m.p)});if(m.pend)askM(m)};
const askM=m=>send(m.c,{t:'req',id:m.pend.id,f:m.pend.k,a:args(m.pend.k,m.pend.a,m.p),st:state(m.p),fast});
const request=(m,k,a)=>new Promise(r=>{m.pend={id:++net.id,k,a,r};askM(m)});
const settle=(m,v)=>{const q=m.pend;if(!q)return;m.pend=null;q.r(v)};
const idx=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
function answer(m,v){const{k,a}=m.pend,p=a[0],L=a[1],many=n=>Array.isArray(v)&&v.length===n&&new Set(v).size===n&&v.every(i=>idx(i,L.length));
 if(k==='choose')return v==='pass'&&L&&L.pass?'pass':idx(v,p.hand.length)&&g.can(p,p.hand[v])?p.hand[v]:null;
 if(k==='target')return L.find(q=>q.i===v)||L[0];if(k==='pick')return many(a[2])?v.map(i=>L[i]):auto(k,a);if(k==='order')return many(L.length)?v.map(i=>L[i]):L;
 if(k==='ask')return v===true;if(k==='face')return idx(v-1,6)?v:3;if(k==='pickEvent')return L[v]||L[0]}
function auto(k,a){const L=a[1]; // いない人の代わりに決める
 if(k==='choose')return g.ai(a[0]);if(k==='target')return L[Math.floor(Math.random()*L.length)];if(k==='pick')return[...L].sort((x,y)=>(g.worth(x)-g.worth(y))*(a[4]?-1:1)).slice(0,a[2]);
 if(k==='order')return L;if(k==='ask')return false;if(k==='face')return 3;if(k==='pickEvent')return L[0]}
async function hostCall(k,a,id){const never=new Promise(()=>{}),p=a[0],m=p&&p.remote;
 if(SHOW.has(k)){const own=k==='card'&&m?m:null;cast(x=>({t:'ev',f:k,a:args(k,a,x.p),st:state(x.p),fast}),own);const q=own?request(m,k,a):null;if(hold)await hold;if(id!==gen)return never;const r=await ui[k](...a);if(q)await q;return id===gen?r:never}
 const t=`${p.name}が考えている…`;cast(()=>({t:'ev',f:'note',a:[t]}),m);if(hold)await hold;if(id!==gen)return never;
 if(!p.remote)return p.cpu?auto(k,a):ui[k](...a);say(t);draw();const r=await request(p.remote,k,a);return id===gen?r:never}
function gone(m){if(!net||!net.host||!net.mem.includes(m))return;m.c=null;
 if(!net.on){net.mem=net.mem.filter(x=>x!==m);if(!$('b-open'))return;return lobby()}
 clearTimeout(m.late);m.late=setTimeout(()=>{if(!net||m.c||!net.on)return;m.p.away=true;m.p.cpu=true;m.p.remote=null;if(m.pend)settle(m,auto(m.pend.k,m.pend.a));draw()},m.left?0:20000)}
function joined(c){let m=null;c.on('data',d=>{const x=read(d);if(!net||!net.host)return;if(m){if(m.c!==c)return;m.seen=Date.now()}
  if(x.t==='hello'&&!m){const name=clean(x.name);m=net.mem.find(q=>q.token===x.token)||net.on&&net.mem.find(q=>!q.c&&q.name===name);
   if(m){const o=m.c;m.c=c;m.seen=Date.now();m.left=false;clearTimeout(m.late);if(o&&o!==c)try{o.close()}catch(e){}if(net.on){m.token=x.token;m.p.away=false;m.p.cpu=false;m.p.remote=m;greet(m);draw()}else lobby();return}
   if(net.on||net.mem.length>2){send(c,{t:'no',why:net.on?'もうゲームが始まっています。終わるまで待ってください。':'部屋がいっぱいです。'});return}
   m={token:String(x.token),name,c,seen:Date.now()};net.mem.push(m);net.cpu=Math.min(net.cpu,3-net.mem.length);beep([523,0],[784,.1]);if($('b-open'))lobby();else send(c,{t:'wait',code:net.code})}
  else if(x.t==='res'&&m&&m.pend&&x.id===m.pend.id)settle(m,answer(m,x.v));
  else if(x.t==='leave'&&m){m.left=true;gone(m)}});
 c.on('close',()=>{if(m&&m.c===c)gone(m)});c.on('error',()=>{if(m&&m.c===c)gone(m)})}
const link=()=>location.href.split(/[?#]/)[0]+'?room='+net.code;
function lobby(){gen++;g=null;choose=null;$('game').hidden=true;$('start').hidden=false;const n=1+net.mem.length+net.cpu,all=[net.name,...net.mem.map(m=>m.name)];
 dlg(`<h2>部屋番号</h2><div class="code">${net.code}</div><p>番号か、招待リンクを送ってください。</p><button class="soft" id="b-copy">招待リンクをコピー</button>${all.map((x,i)=>`<div class="mem">${face(i)}<b>${esc(x)}</b><span>${i?'参加中':'あなた'}</span></div>`).join('')}
 <p>CPUを入れる人数</p><div class="seg">${[0,1,2,3].map(k=>`<button data-cpu="${k}" aria-pressed="${k===net.cpu}" ${k+all.length>4?'disabled':''}>${k}</button>`).join('')}</div><button class="big" id="b-open" ${n<2?'disabled':''}>${n<2?'参加を待っています':`${n}人で始める`}</button><button class="soft" id="b-out">部屋を閉じる</button>`,true);
 cast(()=>({t:'lobby',code:net.code,all,cpu:net.cpu}));
 $('dlg').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.cpu){net.cpu=+b.dataset.cpu;lobby()}else if(b.id==='b-out')home();else if(b.id==='b-open')start();
  else if(b.id==='b-copy'){const u=link();try{await navigator.clipboard.writeText(u);b.textContent='コピーしました'}catch(x){b.outerHTML=`<input readonly value="${esc(u)}" aria-label="招待リンク">`}}}}
async function host(){if(blocked())return noNet();dlg('<h2>部屋を作っています…</h2>');const id=++gen;try{await loadPeer()}catch(e){return notice('つながりませんでした','通信を確かめて、もう一度試してください。')}if(id!==gen)return;
 const open=k=>{const code=String(10000+Math.floor(Math.random()*90000)),peer=new Peer(ROOM+code,{debug:0});let up=false;const fail=setTimeout(()=>{if(!up&&id===gen){peer.destroy();notice('部屋を作れませんでした','通信を確かめて、もう一度試してください。')}},15000);
  peer.on('open',()=>{if(up)return;up=true;clearTimeout(fail);if(id!==gen)return peer.destroy();
   net={host:true,peer,code,name:clean(seats[0][0]),mem:[],cpu:0,id:0,on:false};const me=net;net.tick=setInterval(()=>{const t=Date.now();me.mem.forEach(m=>{send(m.c,{t:'ping'});if(m.c&&t-m.seen>15000){const c=m.c;gone(m);try{c.close()}catch(e){}}})},4000);lobby();awake()});
  peer.on('connection',joined);peer.on('disconnected',()=>{if(net&&net.peer===peer)setTimeout(()=>{try{if(net&&net.peer===peer&&!peer.destroyed)peer.reconnect()}catch(e){}},1500)});
  peer.on('error',e=>{if(!up){clearTimeout(fail);peer.destroy();if(id!==gen)return;if(e.type==='unavailable-id'&&k<5)open(k+1);else notice('部屋を作れませんでした','通信を確かめて、もう一度試してください。')}})};open(0)}
// --- 部屋に入った人
function view(s,you){const v=Object.create(Game.prototype),hid={k:'raw',v:0,name:'?'};Object.assign(v,s,{deck:Array(s.deck),ps:s.ps.map(p=>({...p,remote:p.i!==you,hand:p.hand||Array(p.n).fill(hid),stash:p.stash||Array(p.sn).fill(hid)}))});return v}
const dec=x=>Array.isArray(x)?x.map(dec):x&&typeof x==='object'&&'$p'in x?g.ps[x.$p]:x===null?undefined:x;
const out=(f,a,v)=>f==='choose'?(v==='pass'?v:v?me.hand.indexOf(v):null):f==='target'?v.i:f==='pick'||f==='order'?v.map(c=>a[1].indexOf(c)):f==='pickEvent'?a[1].indexOf(v):v===undefined?null:v;
async function pump(n){if(n.busy)return;n.busy=true;const id=gen;while(n.q.length&&id===gen){if(hold)await hold;if(id!==gen)break;const m=n.q.shift();n.fast=!!m.fast;if(m.st){g=view(m.st,n.you);me=g.ps[n.you]}
  if(m.t==='end'){result(m.r,'<p>部屋を作った人が、次を始めるのを待っています。</p><button class="soft" data-v="1">部屋を出る</button>');tap().then(()=>{if(id===gen)home()});continue}
  if(m.f==='note'){say(m.a[0]);draw();continue}if(typeof ui[m.f]!=='function')continue;const a=dec(m.a),v=await ui[m.f](...a);if(id===gen&&m.t==='req')send(n.c,{t:'res',id:m.id,v:out(m.f,a,v)})}
 if(id===gen)n.busy=false}
function heard(n,m){n.seen=Date.now();
 if(m.t==='ping')send(n.c,{t:'pong'});else if(m.t==='bye')notice('部屋が閉じました','部屋を作った人が、ゲームを終わりにしました。');else if(m.t==='no')notice('部屋に入れませんでした',m.why);
 else if(m.t==='lobby'||m.t==='wait'){gen++;n.in=true;n.q=[];n.busy=false;g=null;choose=null;hold=null;$('game').hidden=true;$('start').hidden=false;const all=m.all||[n.name];dlg(`<h2>部屋 ${esc(m.code)}</h2>${all.map((x,i)=>`<div class="mem">${face(i%4)}<b>${esc(x)}</b><span>${i?'':'進行役'}</span></div>`).join('')}${m.cpu?`<p>CPU ${+m.cpu}人</p>`:''}<p>始まるのを待っています。</p><button class="soft" data-v="1">部屋を出る</button>`);const id=gen;tap().then(()=>{if(id===gen)home()})}
 else if(m.t==='start'){gen++;n.in=true;n.q=[];n.busy=false;n.you=m.you;n.fast=m.fast;g=view(m.st,m.you);me=g.ps[m.you];enter(g.ps.length);say('森の冒険へ出発！');draw();awake()}
 else if(['ev','req','end'].includes(m.t)){n.q.push(m);pump(n)}}
async function join(code,name){if(blocked())return noNet();gen++;leave();dlg('<h2>部屋につないでいます…</h2><button class="soft" data-v="1">やめる</button>');let id=gen;tap().then(()=>{if(id===gen)home()});
 try{await loadPeer()}catch(e){if(id===gen)notice('つながりませんでした','通信を確かめて、もう一度試してください。');return}if(id!==gen)return;
 let token;try{token=sessionStorage.getItem('yokubari-token');if(!token)sessionStorage.setItem('yokubari-token',token=Math.random().toString(36).slice(2)+Date.now())}catch(e){token=Math.random().toString(36).slice(2)}
 const n=net={host:false,code,name,q:[],busy:false,seen:Date.now(),since:Date.now()};
 const link=()=>{if(net!==n)return;try{n.peer&&n.peer.destroy()}catch(e){}n.seen=Date.now();const peer=n.peer=new Peer({debug:0});
  peer.on('open',()=>{if(net!==n||n.peer!==peer)return;const c=n.c=peer.connect(ROOM+code,{reliable:true});c.on('open',()=>send(c,{t:'hello',token,name}));c.on('data',d=>{if(net===n&&n.c===c){n.lost=0;heard(n,read(d))}});c.on('close',()=>{if(net===n&&n.c===c)n.seen=0})});
  peer.on('error',e=>{if(net!==n||n.peer!==peer)return;if(e.type==='peer-unavailable'&&!n.in)notice('部屋が見つかりません','番号を確かめてください。部屋を作った人が画面を閉じていると入れません。')})};
 link();n.tick=setInterval(()=>{const t=Date.now(),q=t-n.seen;if(q<(n.in?12000:15000)||n.seen&&n.retry&&t-n.retry<8000)return;if(!n.lost)n.lost=t;if(t-n.lost>120000||!n.in&&t-n.since>30000)return notice('つながりませんでした','通信が切れました。同じ番号と名前で入り直すと、席に戻れます。');n.retry=t;if(n.in)say('通信が切れました。つなぎ直しています…');link()},1500)}
async function askJoin(code=''){if(!$('veil').hidden)return;dlg(`<h2>部屋に入る</h2><label>部屋番号<input id="in-code" inputmode="numeric" maxlength="5" autocomplete="off" value="${esc(code)}"></label><label>あなたの名前<input id="in-name" maxlength="8" value="${esc(seats[0][0]==='あなた'?'':seats[0][0])}"></label><p class="err" id="in-err"></p><div class="row"><button class="soft" id="in-no">もどる</button><button class="big" id="in-ok">入る</button></div>`);
 const go=()=>{const c=$('in-code').value.normalize('NFKC').trim(),n=$('in-name').value.trim();if(!/^\d{5}$/.test(c))return $('in-err').textContent='部屋番号は5けたの数字です';if(!n)return $('in-err').textContent='名前を入れてください';seats[0][0]=n;setup();save();$('dlg').onkeydown=null;join(c,clean(n))};
 $('dlg').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')go()};$('dlg').onclick=e=>{if(e.target.id==='in-ok')go();if(e.target.id==='in-no'){$('dlg').onclick=null;close()}}}
$('b-host').onclick=host;$('b-join').onclick=()=>askJoin();
$('b-go').onclick=()=>{beep([523,0],[784,.1]);start()};
const pts=NODE.map(p=>p.join(' '));
$('map').innerHTML=`<svg viewBox="0 0 400 352" role="group" aria-label="森の地図">${scene(400,352,.64,.16)}${`<path d="M${NODE.slice(0,-1).map((p,i)=>i?`Q${p[0]} ${p[1]} ${(p[0]+NODE[i+1][0])/2} ${(p[1]+NODE[i+1][1])/2}`:p.join(' ')).join(' ')}L${pts[12]}" fill="none" stroke="#d9d3a2" stroke-width="11" stroke-linecap="round"/>`}<g id="nodes"></g><g id="here"><path d="M0-20-9-36A11 11 0 1 1 9-36Z" fill="#f2603f" stroke="#fff" stroke-width="2"/></g></svg><div id="left"></div><div id="die"></div><div id="say" aria-live="polite"></div>`;
$('cover').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">${scene(400,300,.74,.34)}<svg x="128" y="96" width="144" height="144" viewBox="0 0 100 100">${MON.end}</svg>${[[52,'wolf',76],[272,'owl',78],[14,'rabbit',66],[322,'goblin',66]].map(([x,k,s])=>`<svg x="${x}" y="${274-s}" width="${s}" height="${s}" viewBox="0 0 100 100">${MON[k]}</svg>`).join('')}<path d="M0 262Q100 246 200 262T400 258V300H0Z" fill="#0f3a35"/>${[['ruby',120],['world',166],['topaz',212],['sapph',252]].map(([k,x])=>`<svg x="${x}" y="244" width="30" height="30" viewBox="0 0 100 100">${gem(k)}</svg>`).join('')}</svg>`);
opts();setup();
const inv=new URLSearchParams(location.search).get('room');if(/^\d{5}$/.test(inv||''))askJoin(inv);
}
