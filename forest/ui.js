{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),wait=ms=>new Promise(r=>setTimeout(r,ms));
let g=null,me=null,choose=null,peek=false,fast=false,snd=true,ac=null,gen=0;
const NAMES=['あなた','ミント','カリン','ヨモギ'];
let seats=[['あなた','human'],['ミント','cpu'],['カリン','cpu'],['ヨモギ','off']];
try{const s=JSON.parse(localStorage.getItem('yokubari-mori-1'));if(s&&s.seats.length===4){seats=s.seats;fast=!!s.fast;snd=s.snd!==false}}catch(e){}
const save=()=>{try{localStorage.setItem('yokubari-mori-1',JSON.stringify({seats,fast,snd}))}catch(e){}};
const beep=(...n)=>{if(!snd)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();n.forEach(([f,t,l=.12,w='triangle'])=>{const o=ac.createOscillator(),v=ac.createGain();o.type=w;o.frequency.value=f;o.connect(v).connect(ac.destination);const a=ac.currentTime+t;v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(.12,a+.01);v.gain.exponentialRampToValueAtTime(.0001,a+l);o.start(a);o.stop(a+l)})}catch(e){}};
const humans=()=>g.ps.filter(p=>!p.cpu),solo=()=>humans().length===1,pace=()=>fast?.45:1;
const card=(c,cls='')=>`<span class="c ${c.item?'item':''} ${c.v>=8?'gold':''} ${c.v<0?'bad':''} ${cls}">${cardArt(c)}<b>${c.v}</b><small>${c.item?'魔道具':c.v<0?'呪い':'宝石'}</small></span>`;
const back='<span class="c back">'+svg(P('M50 14 84 40 70 86H30L16 40Z','#f6ecae')+P('M50 14 84 40 50 50 16 40Z','#fff8d0'))+'</span>';
const say=(t,cs=[])=>{$('say').innerHTML=cs.slice(0,3).map(c=>card(c)).join('')+`<span>${esc(t)}${cs.length>3?` ほか${cs.length-3}枚`:''}</span>`};
// --- 待ち受けの画面
const dlg=(html,wide)=>{$('dlg').className=wide?'wide':'';$('dlg').innerHTML=html;$('veil').hidden=false;$('veil').scrollTop=0;const b=$('dlg').querySelector('button');if(b)b.focus({preventScroll:true})};
const close=()=>{$('veil').hidden=true};
const tap=()=>new Promise(r=>{$('dlg').onclick=e=>{const b=e.target.closest('[data-v]');if(b&&!b.disabled){$('dlg').onclick=null;close();r(b.dataset.v)}}});
const cover=async p=>{if(solo())return;if(p===me&&peek)return;dlg(`<h2>${esc(p.name)}</h2><div class="art">${face(p.i)}</div><p>手札を見て選びます。ほかの人は、画面を見ないでください。</p><button class="big" data-v="1">見る</button>`);await tap()};
const info=c=>`<div class="art sq">${cardArt(c)}</div><h2>${esc(c.name)}</h2><p><b>${c.v}点</b>　${c.item?'魔道具':'宝石'}</p><p>${esc(c.text||'持っているだけで点になる。')}</p>${c.when?`<p class="who">使う時：${esc(c.when)}</p>`:''}`;
// --- 表示
function draw(){if(!g)return;
 $('who').innerHTML=g.ps.map(p=>{const t=[];if(p.next.skip||p.now.skip)t.push('休み');if(p.next.force)t.push('目が'+p.next.force);if(p.next.goblin)t.push('宝なし');if(p.whisper)t.push('1か6');if(p.stash.length)t.push('あずけ'+p.stash.length);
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
 sees:(...ps)=>solo()&&ps.includes(me),update:draw,
 async turn(p){if(!p.cpu){me=p;peek=false}say(p.cpu?`${p.name}の番`:`${p.name}の番。どうする？`);draw();if(p.cpu)await wait(650*pace());else beep([523,0],[784,.1])},
 choose:(p,o={})=>new Promise(r=>{me=p;choose={r,pass:o.pass};say(p.hand.some(c=>g.can(p,c))?'サイコロを振るか、赤い枠の魔道具を使おう':'サイコロを振ろう');draw()}),
 async say(t,cs=[],p){say(t,cs);if(p){const e=$('who').querySelector(`[data-p="${p.i}"]`);draw();const n=$('who').querySelector(`[data-p="${p.i}"]`);n&&n.classList.add('hit')}else draw();beep([330,0,.08]);await wait((900+t.length*32+(cs.length?450:0))*pace())},
 async gain(p,c){const s=ui.sees(p)||p.open;say(s?`${p.name}は「${c.name}」を手に入れた`:`${p.name}は宝を1枚引いた`,s?[c]:[]);draw();beep([659,0],[880,.07],[1175,.14]);await wait((s?1250:850)*pace())},
 async roll(p,d,why){say(why||`${p.name}がサイコロを振った`);const e=$('die');e.classList.add('go');for(let i=0;i<7;i++){e.innerHTML=dieArt(1+Math.floor(Math.random()*6));beep([180+i*30,0,.04,'square']);await wait(75*(fast?.6:1))}e.classList.remove('go');e.innerHTML=dieArt(d);say(`${p.name}の目は ${d}`);beep([d===1?196:587,0,.2]);await wait(650*pace())},
 async card(p,c){if(c.mon)beep([165,0,.3,'sawtooth'],[123,.18,.4,'sawtooth']);else beep([440,0],[554,.1],[659,.2]);
  dlg(`<p class="who">${esc(p.name)}に${c.mon?'魔物が現れた':'できごと'}</p><div class="art ${c.ev?'ev':''}">${c.mon?svg(MON[c.mon]):`<span>${c.ev}</span>`}</div><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p><button class="big" data-v="1">つぎへ</button>`);
  const t=tap();await(p.cpu?Promise.race([t,wait(2600*pace())]):t);$('dlg').onclick=null;close();draw()},
 async target(p,ps,t){dlg(`<h2>${esc(t)}</h2><div class="pick">${ps.map(q=>`<button data-v="${q.i}">${face(q.i)}<b>${esc(q.name)}</b><span>${q.hand.length}枚</span></button>`).join('')}</div>`);return g.ps[+await tap()]},
 async pick(p,cs,n,t){await cover(p);return new Promise(r=>{const s=new Set;dlg(`<h2>${esc(t)}</h2><p>${esc(p.name)}が選ぶ</p><div class="cards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${card(c)}<em>${esc(c.name)}</em></button>`).join('')}</div><p id="d-note">カードを選ぶと、ここに説明が出る</p><button class="big" id="d-ok" disabled>これに決める</button>`,true);
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i;if(s.has(i))s.delete(i);else{if(s.size>=n)s.delete([...s][0]);s.add(i)}$('dlg').querySelectorAll('[data-i]').forEach(x=>x.setAttribute('aria-pressed',s.has(+x.dataset.i)));$('d-note').textContent=`${cs[i].name}：${cs[i].v}点。${cs[i].text||''}`;$('d-ok').disabled=s.size!==n;$('d-ok').textContent=s.size===n?'これに決める':`あと${n-s.size}枚`}
   else if(e.target.id==='d-ok'&&s.size===n){$('dlg').onclick=null;close();r([...s].map(i=>cs[i]))}}})},
 async order(p,cs){await cover(p);return new Promise(r=>{const s=[];const show=()=>{dlg(`<h2>次に引かれる順に選ぶ</h2><p>1番にした宝が、山のいちばん上になる。</p><div class="cards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="${s.includes(i)}">${card(c)}<em>${s.includes(i)?s.indexOf(i)+1+'番目':esc(c.name)}</em></button>`).join('')}</div><button class="big" id="d-ok" ${s.length<cs.length?'disabled':''}>この順で戻す</button>`,true)};show();
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i,k=s.indexOf(i);k<0?s.push(i):s.splice(k,1);show()}else if(e.target.id==='d-ok'&&s.length===cs.length){$('dlg').onclick=null;close();r(s.map(i=>cs[i]))}}})},
 async ask(p,c,t){await cover(p);dlg(`<p class="who">${esc(p.name)}</p>${info(c)}<h3>${esc(t)}</h3><div class="row"><button class="soft" data-v="0">使わない</button><button class="big" data-v="1">使う</button></div>`);return await tap()==='1'},
 async face(p){dlg(`<h2>どの目にする？</h2><div class="dice">${[1,2,3,4,5,6].map(d=>`<button data-v="${d}" aria-label="${d}">${dieArt(d)}</button>`).join('')}</div><p>1は魔物、2〜5は宝、6はできごと。</p>`);const d=+await tap();$('die').innerHTML=dieArt(d);return d},
 async pickEvent(p,es){dlg(`<h2>どのできごとを起こす？</h2><div class="pick">${es.map((e,i)=>`<button data-v="${i}"><b class="ch">${e.ch}</b><i><b>${e.name}</b><br>${e.text}</i></button>`).join('')}</div>`,true);return es[+await tap()]},
 async look(p,q){await cover(p);dlg(`<h2>${esc(q.name)}の手札</h2><div class="cards">${q.hand.map(c=>`<div>${card(c)}<em>${esc(c.name)}</em></div>`).join('')||'<p>1枚もない</p>'}</div><button class="big" data-v="1">とじる</button>`,true);await tap()}};
// --- 画面の操作
const done=v=>{const c=choose;choose=null;draw();c.r(v)};
$('b-roll').onclick=()=>choose&&done(null);$('b-pass').onclick=()=>choose&&done('pass');$('b-peek').onclick=()=>{peek=!peek;draw()};
const free=()=>$('veil').hidden||!$('dlg').onclick;
$('hand').onclick=async e=>{const b=e.target.closest('[data-c]');if(!b||!$('veil').hidden)return;const c=me.hand[+b.dataset.c],can=choose&&g.can(me,c);
 if(!choose)return;dlg(info(c)+`<div class="row"><button class="soft" data-v="0">とじる</button>${can?'<button class="big" data-v="1">使う</button>':''}</div>`);if(await tap()==='1'&&choose)done(c)};
$('who').onclick=async e=>{const b=e.target.closest('[data-p]');if(!b||!choose||!$('veil').hidden)return;const p=g.ps[+b.dataset.p];if(p.open&&p!==me)await ui.look(me,p)};
$('map').onclick=async e=>{const n=e.target.closest('[data-n]');if(!n||!choose||!$('veil').hidden)return;const i=+n.dataset.n,s=g.slots[i];
 dlg(s.up?`<div class="art">${svg(MON[s.m.k])}</div><h2>${s.m.name}</h2><p>${s.m.text}</p><button class="big" data-v="1">とじる</button>`:`<h2>${i+1}番 ${AREAS[areaOf(i)].name}</h2><p>${i===12?'出会った人は、何点あっても最下位。':'まだ見ぬ魔物がいる。このエリアにいるかもしれないのは'}</p>${i===12?'':`<ul>${MONS.filter(m=>m[1]===areaOf(i)).map(m=>`<li><b>${m[2]}</b> ${m[3]}</li>`).join('')}</ul>`}<button class="big" data-v="1">とじる</button>`,i<12&&!s.up);await tap()};
const rules=async()=>{if(!$('veil').hidden)return;dlg(`<h2>遊び方</h2><p>番が来たら、<b>サイコロを振る</b>か<b>魔道具を使う</b>か、どちらか1つ。</p><dl><dt>1</dt><dd>魔物に出会う。番号の小さい順に出てくる</dd><dt>2〜5</dt><dd>宝を1枚引く</dd><dt>6</dt><dd>できごとが起こる</dd></dl><p>最初に宝を3枚ずつ持って始まる。魔道具にも点がある。使うか、点として残すかが考えどころ。</p>
 <h3>終わり方</h3><ul><li>宝の山がなくなったら終わり。手札の合計点で勝負。</li><li>13番「森の終着点」に出会っても終わり。その人は何点あっても最下位。</li></ul>
 <details><summary>魔道具 22種</summary><dl>${ITEMS.map(i=>`<dt>${i[1]}（${i[2]}点）</dt><dd>${i[3]}</dd>`).join('')}</dl></details><details><summary>魔物 26種</summary><dl>${MONS.map(m=>`<dt>${m[2]}</dt><dd>${m[3]}</dd>`).join('')}</dl></details><details><summary>できごと 20種</summary><dl>${EVENTS.map(m=>`<dt>${m[2]}</dt><dd>${m[3]}</dd>`).join('')}</dl></details>
 <p class="note">ルールと効果は、ボードゲーム「FOREST&amp;FORTUNE 氷晶の深淵」（CALUX GAMES）を参考にしています。絵と名前と文章は別に作った、非公式の個人制作です。</p><button class="big" data-v="1">とじる</button>`,true);$('veil').scrollTop=0;await tap()};
$('b-rule').onclick=$('b-rule0').onclick=rules;
const opts=()=>{$('b-fast').textContent=fast?'はやい':'ふつう';$('b-fast').setAttribute('aria-label','進む速さ：'+(fast?'はやい':'ふつう'));$('b-snd').textContent=snd?'音あり':'音なし'};
$('b-fast').onclick=()=>{fast=!fast;opts();save()};$('b-snd').onclick=()=>{snd=!snd;opts();save()};
$('b-quit').onclick=async()=>{if(!$('veil').hidden)return;if(!choose)return say('自分の番になったら、やめられます');dlg('<h2>冒険をやめる？</h2><p>このゲームは保存されません。</p><div class="row"><button class="soft" data-v="1">やめる</button><button class="big" data-v="0">つづける</button></div>');if(await tap()==='1')home()};
const home=()=>{gen++;g=null;choose=null;$('game').hidden=true;$('start').hidden=false;scrollTo(0,0)};
function setup(){$('seats').innerHTML=seats.map(([n,k],i)=>`<div class="seat">${face(i)}<input id="seat-${i}" maxlength="8" value="${esc(n)}" aria-label="${i+1}人目の名前" ${k==='off'?'disabled':''}><div class="seg">${[['human','人'],['cpu','CPU'],['off','なし']].map(([v,t])=>`<button data-s="${i}" data-k="${v}" aria-pressed="${k===v}">${t}</button>`).join('')}</div></div>`).join('');
 const n=seats.filter(s=>s[1]!=='off').length,h=seats.some(s=>s[1]==='human');$('b-go').disabled=n<2||!h;$('b-go').textContent=n<2?'2人以上で遊ぶ':!h?'人を1人入れる':'森に入る'}
$('seats').onclick=e=>{const b=e.target.closest('[data-s]');if(b){seats[+b.dataset.s][1]=b.dataset.k;setup();save()}};
$('seats').oninput=e=>{seats[+e.target.id.slice(5)][0]=e.target.value;save()};
async function start(){const id=++gen;const ps=seats.map(([n,k],i)=>({name:n.trim()||NAMES[i],cpu:k==='cpu',k})).filter(p=>p.k!=='off');
 const live=new Proxy(ui,{get:(t,k)=>typeof t[k]!=='function'?t[k]:(...a)=>id===gen?t[k](...a):new Promise(()=>{})});
 g=new Game(ps,live);me=humans()[0];peek=false;choose=null;$('start').hidden=true;$('game').hidden=false;$('game').style.setProperty('--n',ps.length);$('game').dataset.n=ps.length;$('die').innerHTML=dieArt(6);say('みんな、宝を3枚ずつ持って出発！');draw();scrollTo(0,0);
 await wait(900);if(id!==gen)return;const r=await g.play();if(id!==gen)return;draw();beep([523,0,.2],[659,.15,.2],[784,.3,.2],[1047,.45,.5]);
 const top=r.rank.filter(x=>x.r===1);
 dlg(`<h2>${top.map(x=>esc(x.p.name)).join('と')}の勝ち！</h2><p>${r.why==='boss'?`${esc(r.p.name)}が森の終着点に出会い、最下位になった。`:'宝の山がなくなった。'}</p>${r.rank.map(x=>`<div class="rank"><b>${x.r}</b>${face(x.p.i)}<div><b>${esc(x.p.name)}</b><div class="gs">${[...x.p.hand,...x.p.stash].sort((a,b)=>b.v-a.v).map(c=>`<span title="${esc(c.name)}">${cardArt(c)}</span>`).join('')}</div></div><b>${x.s}点</b></div>`).join('')}<div class="row"><button class="soft" data-v="0">人数を変える</button><button class="big" data-v="1">もう一度</button></div>`,true);
 await tap()==='1'?start():home()}
$('b-go').onclick=()=>{beep([523,0],[784,.1]);start()};
const pts=NODE.map(p=>p.join(' '));
$('map').innerHTML=`<svg viewBox="0 0 400 352" role="group" aria-label="森の地図">${scene(400,352,.64,.16)}${`<path d="M${NODE.slice(0,-1).map((p,i)=>i?`Q${p[0]} ${p[1]} ${(p[0]+NODE[i+1][0])/2} ${(p[1]+NODE[i+1][1])/2}`:p.join(' ')).join(' ')}L${pts[12]}" fill="none" stroke="#d9d3a2" stroke-width="11" stroke-linecap="round"/>`}<g id="nodes"></g><g id="here"><path d="M0-20-9-36A11 11 0 1 1 9-36Z" fill="#f2603f" stroke="#fff" stroke-width="2"/></g></svg><div id="left"></div><div id="die"></div><div id="say" aria-live="polite"></div>`;
$('cover').insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">${scene(400,300,.74,.34)}<svg x="128" y="96" width="144" height="144" viewBox="0 0 100 100">${MON.end}</svg>${[[52,'wolf',76],[272,'owl',78],[14,'rabbit',66],[322,'goblin',66]].map(([x,k,s])=>`<svg x="${x}" y="${274-s}" width="${s}" height="${s}" viewBox="0 0 100 100">${MON[k]}</svg>`).join('')}<path d="M0 262Q100 246 200 262T400 258V300H0Z" fill="#0f3a35"/>${[['ruby',120],['world',166],['topaz',212],['sapph',252]].map(([k,x])=>`<svg x="${x}" y="244" width="30" height="30" viewBox="0 0 100 100">${gem(k)}</svg>`).join('')}</svg>`);
opts();setup();
}
