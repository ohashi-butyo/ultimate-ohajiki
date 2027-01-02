{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),wait=ms=>new Promise(r=>setTimeout(r,ms));
let g=null,me=null,choose=null,next=null,peek=false,gen=0,net=null,hold=null,hit=0,log=[],warn=0,warned=false;
const NAMES=['ミント','カリン','ヨモギ'],STAMPS=['やった','うわっ','ざんねん','はやく'],LIMIT=90000;
const opt={name:'',names:['','','',''],hum:1,cpu:2,easy:true,fast:false,snd:true,auto:true};
try{Object.assign(opt,JSON.parse(localStorage.getItem('yokubari-mori-2'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('yokubari-mori-2',JSON.stringify(opt))}catch(e){}};OTO.set(opt.snd);
const mine=p=>!p.cpu&&!p.remote,humans=()=>g.ps.filter(mine),solo=()=>humans().length===1,pace=()=>net&&!net.host?(net.q.length>2?.15:net.fast?.5:1):opt.fast?.5:1;
const scr=id=>{for(const k of['start','lobby','game'])$(k).hidden=k!==id;document.body.dataset.a=0;OTO.live(id==='game');scrollTo(0,0)};
// 下から出る紙。V はゲームからの質問、O は説明やメニュー（ゲームの質問と重なってもよいように分けてある）
const sheet=(v,d)=>({show(h){$(d).innerHTML=h;$(v).hidden=false;$(d).scrollTop=0;const b=$(d).querySelector('button,input');if(b)b.focus({preventScroll:true})},close(){$(v).hidden=true;$(d).onclick=null},
 tap(){return new Promise(r=>{$(d).onclick=e=>{const b=e.target.closest('[data-v]');if(b&&!b.disabled){this.close();r(b.dataset.v)}}})},ask(h){this.show(h);return this.tap()}});
const V=sheet('veil','dlg'),O=sheet('over','box');
const read1=async h=>{const p=O.ask(h);if(net||!g)return p;let f;hold=new Promise(r=>f=r);const v=await p;hold=null;f();return v}; // 1台の時は読んでいる間止める
const card=(c,cls='')=>`<span class="c ${c.v<0?'bad':''} ${cls}">${cardArt(c)}<b>${+c.v}</b><small>${cls?'使える':c.item?'魔道具':c.v<0?'呪い':'宝石'}</small></span>`;
const info=c=>`<div class="inf">${cardArt(c)}<div><h2>${esc(c.name)}</h2><b>${+c.v}点の${c.item?'魔道具':c.v<0?'呪い':'宝石'}</b></div></div><p>${esc(c.text||'持っているだけで点になる。')}</p>${c.when?`<p><b>${esc(c.when)}</b>に使うか聞かれます。</p>`:c.item&&c.k!=='fake'?'<p>サイコロを振るかわりに使います。使うと、このカードの点はなくなります。</p>':''}`;
const tip=t=>{$('tip').textContent=t};
// --- まんなかの絵と文
let art='';const pic=h=>{if(h===art)return;art=h;$('art').innerHTML=h;$('art').className='';void $('art').offsetWidth;$('art').className='pr'};
const say=(t,cs=[],who='')=>{$('txt').innerHTML=(who?`<span class="who">${esc(who)}</span>`:'')+`<p>${esc(t)}</p>${cs.length?`<div class="row">${cs.slice(0,4).map(c=>card(c)).join('')}</div>`:''}${cs.length>4?`<small>ほか${cs.length-4}枚</small>`:''}`;if(t!==log[0]){log.unshift(t);log.length=Math.min(log.length,40)}};
const note=t=>{$('txt').innerHTML=`<p>${esc(t)}</p>`;draw()};
const depart=()=>{log=[];pic(face(me.i,460));say('宝を3枚ずつ持って、森へ出発');draw()};
// --- 目の表：この番に、1〜6がそれぞれ何になるか
function odds(p,last){const eff=d=>p&&p.now.force?p.now.force:p&&(p.whisper||g.fx.some(f=>f.k==='storm'))?d<4?1:6:d,k=[1,2,3,4,5,6].map(d=>({1:'m',6:'e'})[eff(d)]||'t'),gr=[];k.forEach(x=>gr.length&&gr.at(-1)[0]===x?gr.at(-1)[1]++:gr.push([x,1]));
 const T={m:last?'最下位':'魔物',t:p&&p.now.goblin?'宝を引けない':'宝を1枚もらう',e:'できごと'};return k.map((x,i)=>`<b class="${x} ${hit===i+1?'hit':''}">${i+1}</b>`).join('')+gr.map(([x,n])=>`<span style="grid-column:span ${n}">${T[x]}</span>`).join('')}
function draw(){if(!g)return;const cur=g.ps[g.turn],at=g.at,last=at===g.slots.length-1,p=me,see=solo()||peek;
 document.body.dataset.a=at<0?4:g.slots[at].a;$('code').innerHTML=net?`部屋 <b>${esc(net.code)}</b>`:'';
 $('who').innerHTML=g.ps.map(p=>{const t=[];if(p.next.skip||p.now.skip)t.push('次は休み');if(p.next.force)t.push(`次は${p.next.force}`);if(p.next.goblin)t.push('次は宝なし');if(p.whisper)t.push('1か6だけ');if(p.stash.length)t.push('あずけ'+p.stash.length);if(p.away)t.push('CPU代行');if(p.open)t.push('手札公開');
  return`<button class="pl ${cur===p?'on':''}" data-p="${p.i}">${face(p.i)}<span>宝<br>${p.hand.length}枚</span><b>${esc(p.name)}</b>${t.length?`<i>${t.join('、')}</i>`:''}</button>`}).join('');
 const left=g.slots.slice(Math.max(0,at)).filter(s=>!s.up).length,fx=g.fx.map(f=>({storm:'大あらし',lucky:'3で宝2枚',unlucky:'1で魔物2体'})[f.k]);if(g.chain)fx.push('魔物の道づれ');if(g.dir<0)fx.push('逆回り');
 $('end').innerHTML=`<span>宝の山 残り<b>${g.deck.length}</b>枚</span><span>${last?'次の魔物で終わり':`最後の魔物まで あと<b>${left-1}</b>体`}</span>${fx.length?`<span>${fx.join('、')}</span>`:''}`;
 $('trail').style.setProperty('--t',g.easy?g.slots.length:innerWidth<880?7:13);
 $('trail').innerHTML=g.slots.map((s,i)=>{const e=i===g.slots.length-1;return`<button data-n="${i}" class="${i===at?'nx':''}" aria-label="${s.up?esc(s.m.name):e?'最後の魔物':`${i+1}体目、まだ会っていない`}"><img alt="" src="${s.up?monSmall(s.m.k):e?monSmall('end'):unseen(s.a,i)}">${s.up||e?'':`<i>${i+1}</i>`}</button>`}).join('');
 $('odds').innerHTML=odds(cur,last);
 $('h-name').textContent=solo()?'あなたの宝':p.name+'の宝';$('h-score').textContent=see?g.score(p)+'点':'';$('b-peek').hidden=solo();$('b-peek').textContent=peek?'かくす':'見る';
 $('hand').innerHTML=p.hand.length?p.hand.map((c,i)=>[c,i,choose&&see&&g.can(p,c)]).sort((a,b)=>see?b[2]-a[2]||!!b[0].item-!!a[0].item||b[0].v-a[0].v:0).map(([c,i,u])=>see?`<button data-c="${i}" aria-label="${esc(c.name)} ${c.v}点">${card(c,u?'can':'')}</button>`:`<span class="c">${back()}</span>`).join(''):'<p>まだ何も持っていない</p>';
 const b=$('b-roll');b.disabled=!choose&&!next;b.textContent=next?'つぎへ':choose?'サイコロを振る':cur&&!mine(cur)?cur.name+'の番':'';
 $('b-pass').hidden=!(choose&&choose.pass);$('stamps').hidden=!net||!!choose||!!next;
 if(!warned)tip(!choose?'':last?'1が出たら最下位。そこでゲームも終わる。':p.hand.some(c=>g.can(p,c))?'「使える」の魔道具は、振るかわりに使える。迷ったら振ればいい。':'振って、2〜5なら宝がもらえる。')}
// 答えずに時間がたった時は、質問を片づけて自動で進める
const cut=()=>{V.close();choose=next=null;timer(0);draw()};
const autoOn=()=>!!net&&(net.host?opt.auto:net.auto);
const timer=on=>{clearTimeout(warn);warned=false;document.querySelectorAll('.soon').forEach(e=>e.remove());if(on&&autoOn())warn=setTimeout(()=>{warned=true;tip('あと30秒で、自動で進みます。');if(!$('veil').hidden)$('dlg').insertAdjacentHTML('beforeend','<p class="soon"><b>あと30秒で、自動で進みます。</b></p>')},LIMIT-30000)};
const cover=async p=>{if(solo()||p===me&&peek)return;await V.ask(`<div class="inf">${face(p.i)}<h2>${esc(p.name)}に渡してください</h2></div><p>手札を見て選びます。ほかの人は画面を見ないでください。</p><button class="main" data-v="1">${esc(p.name)}が見る</button>`)};
const centre=e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]};
const ui={
 update:draw,
 async turn(p){hit=0;if(mine(p)){me=p;peek=false}pic(face(p.i,460));if(mine(p)){$('txt').innerHTML=`<h2 class="me">${solo()?'あなた':esc(p.name)}の番</h2><p>下のボタンでサイコロを振ろう。</p>`}else say(`${p.name}の番`);draw();if(mine(p))OTO.play('turn');else await wait(650*pace())},
 choose:(p,o={})=>new Promise(r=>{me=p;choose={r,pass:o.pass};hit=0;timer(1);draw()}),
 async say(t,cs=[],p){if(cs.only&&!(solo()&&cs.only.includes(me.i)))cs=[];say(t,cs);draw();OTO.play(/捨て|動けない|押しつけ|にしずんだ/.test(t)?'bad':'paper');await wait((900+t.length*38+(cs.length?450:0))*pace())},
 async gain(p,c){const s=c&&(p===me&&solo()||p.open);pic(s?cardArt(c):back());say(s?`${p.name}は「${c.name}」（${+c.v}点）を手に入れた`:`${p.name}は宝を1枚もらった`);draw();OTO.play('gem');await wait((s?1350:900)*pace())},
 async roll(p,d,why){hit=0;say(why||`${p.name}が振った`);draw();const s=$('stage').getBoundingClientRect(),f=mine(p)?centre($('b-roll')):centre($('who').querySelector(`[data-p="${p.i}"]`)||$('who')),c=$('dice'),ms=1150*pace();
  await Promise.race([SAI.throw(c,d,ms,[...f,s.right-54,s.bottom-52],()=>OTO.play('hit')),wait(ms+500)]);if(!why)hit=d;say(`${p.name}の目は ${d}`);draw();await wait(700*pace());SAI.clear(c)},
 async card(p,c){const own=mine(p);if(c.mon)OTO.play('voice',c.mon);else OTO.play('event');pic(c.mon?monArt(c.mon):evArt(c.ev));
  const t=`${p.name}に${c.mon?'魔物が出た':'できごと'}`;log.unshift(`${t}：${c.title}`);$('txt').innerHTML=`<span class="who">${esc(t)}</span><h2>${esc(c.title)}</h2><p>${esc(c.text)}</p>`;
  const ms=(1500+c.text.length*65)*pace();if(own){const q=new Promise(r=>next=r);draw();await(autoOn()?Promise.race([q,wait(12000)]):q);next=null}else{draw();await wait(ms)}draw()},
 async target(p,ps,t){timer(1);const v=await V.ask(`<h2>${esc(t)}</h2><div class="pick">${ps.map(q=>`<button data-v="${q.i}">${face(q.i)}<b>${esc(q.name)}</b><span>宝 ${q.hand.length}枚</span></button>`).join('')}</div>`);timer(0);return g.ps[+v]},
 async pick(p,cs,n,t){await cover(p);timer(1);return new Promise(r=>{const s=new Set;V.show(`<h2>${esc(t)}</h2><div class="cards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${card(c)}<em>${esc(c.name)}</em></button>`).join('')}</div><p id="d-note">カードを押すと、説明が出ます。</p><button class="main" id="d-ok" disabled>${n}枚選ぶ</button>`);
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i;if(s.has(i))s.delete(i);else{if(s.size>=n)s.delete([...s][0]);s.add(i)}$('dlg').querySelectorAll('[data-i]').forEach(x=>x.setAttribute('aria-pressed',s.has(+x.dataset.i)));$('d-note').textContent=`${cs[i].name}（${cs[i].v}点） ${cs[i].text||''}`;$('d-ok').disabled=s.size!==n;$('d-ok').textContent=s.size===n?'これに決める':`あと${n-s.size}枚`}
   else if(e.target.id==='d-ok'&&s.size===n){V.close();timer(0);r([...s].map(i=>cs[i]))}}})},
 async order(p,cs){await cover(p);timer(1);return new Promise(r=>{const s=[];const show=()=>V.show(`<h2>次に引かれる順に選ぶ</h2><div class="cards">${cs.map((c,i)=>`<button data-i="${i}" aria-pressed="${s.includes(i)}">${card(c)}<em>${s.includes(i)?s.indexOf(i)+1+'番目':esc(c.name)}</em></button>`).join('')}</div><button class="main" id="d-ok" ${s.length<cs.length?'disabled':''}>この順で山に戻す</button>`);show();
  $('dlg').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const i=+b.dataset.i,k=s.indexOf(i);k<0?s.push(i):s.splice(k,1);show()}else if(e.target.id==='d-ok'&&s.length===cs.length){V.close();timer(0);r(s.map(i=>cs[i]))}}})},
 async ask(p,c,t){await cover(p);timer(1);const v=await V.ask(`<h2>${esc(t)}</h2><div class="inf">${cardArt(c)}<div><b>${esc(c.name)}（${+c.v}点）</b><p>${esc(c.text)}</p></div></div><div class="two"><button class="sub" data-v="0">使わない</button><button data-v="1">使う</button></div>`);timer(0);return v==='1'},
 async face(p){timer(1);V.show(`<h2>どの目にする？</h2><div class="six">${[1,2,3,4,5,6].map(d=>`<button data-v="${d}"><canvas width="160" height="160"></canvas>${d===1?'魔物':d===6?'できごと':'宝'}</button>`).join('')}</div>`);$('dlg').querySelectorAll('canvas').forEach((c,i)=>SAI.still(c,i+1));const d=+await V.tap();timer(0);hit=d;draw();return d},
 async pickEvent(p,es){timer(1);const v=await V.ask(`<h2>どのできごとを起こす？</h2><div class="pick">${es.map((e,i)=>`<button data-v="${i}"><span class="ch">${esc(e.ch)}</span><span>${esc(e.name)}<small>${esc(e.text)}</small></span></button>`).join('')}</div>`);timer(0);return es[+v]},
 async look(p,q){await cover(p);timer(1);await V.ask(`<h2>${esc(q.name)}の宝</h2><div class="cards">${q.hand.map(c=>`<div>${card(c)}<em>${esc(c.name)}</em></div>`).join('')||'<p>1枚もない</p>'}</div><button class="main" data-v="1">とじる</button>`);timer(0)}};
// --- 画面の操作
addEventListener('click',e=>{if(e.target.closest('button,summary'))OTO.play('tap')},true);
const done=v=>{const c=choose;choose=null;timer(0);draw();c.r(v)};
$('b-roll').onclick=()=>{if(next){const n=next;next=null;n()}else if(choose)done(null)};$('b-pass').onclick=()=>choose&&done('pass');$('b-peek').onclick=()=>{peek=!peek;draw()};
$('hand').onclick=async e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=me.hand[+b.dataset.c],can=choose&&g.can(me,c);
 if(await read1(info(c)+(can?'<div class="two"><button class="sub" data-v="0">とじる</button><button data-v="1">使う</button></div>':'<button class="main" data-v="0">とじる</button>'))==='1'&&choose){const x=me.hand.find(y=>y===c)||me.hand.find(y=>y.k===c.k);if(x&&g.can(me,x))done(x)}};
$('who').onclick=async e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=g.ps[+b.dataset.p];if(p.open&&p!==me)await read1(`<h2>${esc(p.name)}の宝</h2><div class="cards">${p.hand.map(c=>`<div>${card(c)}<em>${esc(c.name)}</em></div>`).join('')}</div><button class="main" data-v="1">とじる</button>`)};
$('trail').onclick=async e=>{const b=e.target.closest('[data-n]');if(!b)return;const i=+b.dataset.n,s=g.slots[i],end=i===g.slots.length-1,m=s.up?s.m:end?{k:'end',name:'最後の魔物',text:'この魔物に会った人は、何点あっても最下位。そこでゲームが終わる。'}:null;
 await read1((m?`<div class="inf">${monArt(m.k)}<div><h2>${esc(m.name)}</h2><p>${esc(m.text)}</p></div></div>`:`<h2>${i+1}体目の魔物</h2><p>まだ会っていません。次のどれかがいます。</p><dl>${MONS.filter(x=>x[1]===s.a&&(!g.easy||EASY.mons.includes(x[0]))).map(x=>`<dt>${x[2]}</dt><dd>${x[3]}</dd>`).join('')}</dl>`)+'<button class="main" data-v="1">とじる</button>')};
const GUIDE=()=>`<section class="full"><div><h3>番が来たらサイコロを振る</h3><p style="margin-bottom:8px">出た目で、起こることが決まります。</p><div class="odds">${odds(null,false)}</div></div></section>
 <section><div class="trio">${['ruby','topaz','world','compass'].map(k=>cardArt({k})).join('')}</div><div><h3>宝の点が多い人の勝ち</h3><p>カードの数字が点です。宝の山がなくなったら、持っている点で勝負します。</p></div></section>
 <section>${monArt('end')}<div><h3>最後の魔物に会ったら最下位</h3><p>1が出るたび、魔物が1体ずつ出ます。最後の1体に会った人は何点あっても最下位で、そこでゲームも終わります。</p></div></section>
 <section>${cardArt({k:'wand'})}<div><h3>魔道具は、振るかわりに使える</h3><p>助かる効果がありますが、使うとその点はなくなります。分からないうちは、使わずに振るだけで遊べます。</p></div></section>`;
const list=(t,L)=>`<details><summary>${t}（${L.length}種類）</summary><dl>${L.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>`;
const rules=()=>{const e=g?g.easy:opt.easy,f=(L,k)=>L.filter(x=>!e||EASY[k].includes(x[0]));return read1(`<h2>遊び方</h2><div class="guide">${GUIDE()}</div><p>くわしい効果（${e?'かんたん':'ぜんぶ入り'}）。出てきた時に画面で説明するので、覚えなくて大丈夫です。</p>${list('魔道具',f(ITEMS,'items').map(x=>[`${x[1]} ${x[2]}点`,x[3]]))}${list('魔物',f(MONS,'mons').map(x=>[x[2],x[3]]))}${list('できごと',f(EVENTS,'events').map(x=>[x[2],x[3]]))}
 <p class="note">ルールと効果は、ボードゲーム「FOREST&amp;FORTUNE 氷晶の深淵」（CALUX GAMES）を参考にしています。絵と名前と文章は別に作った、非公式の個人制作です。「かんたん」は、カードを減らした独自の遊び方です。</p><button class="main" data-v="1">とじる</button>`)};
$('b-menu').onclick=async()=>{const own=!net||net.host,v=await read1(`<h2>メニュー</h2><div class="pick"><button data-v="rule" style="display:block">遊び方を見る</button><button data-v="log" style="display:block">ここまでの流れを見る</button><button data-v="snd" style="display:block">音を${opt.snd?'消す':'出す'}</button>${own?`<button data-v="fast" style="display:block">進む速さを${opt.fast?'ふつう':'はやめ'}にする</button>`:''}${net&&own?`<button data-v="auto" style="display:block">操作がない人の番を${opt.auto?'「ずっと待つ」':'「自動で進む」'}にする</button>`:''}<button data-v="quit" class="sub" style="display:block">ゲームをやめる</button></div><button class="main" data-v="0">ゲームに戻る</button>`);
 if(v==='rule')rules();else if(v==='log')read1(`<h2>ここまでの流れ</h2><p>上が新しいできごとです。</p><ul>${log.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><button class="main" data-v="1">とじる</button>`);
 else if(v==='snd'){opt.snd=!opt.snd;OTO.set(opt.snd);save()}else if(v==='auto')setAuto(!opt.auto);else if(v==='fast'){opt.fast=!opt.fast;save()}
 else if(v==='quit'&&await read1(`<h2>ゲームをやめますか？</h2><p>${!net?'途中の状態は残りません。':net.host?'部屋が閉じて、全員のゲームが終わります。':'あなたの続きは、CPUが代わりに遊びます。'}</p><div class="two"><button class="sub" data-v="1">やめる</button><button data-v="0">つづける</button></div>`)==='1')home()};
$('stamps').innerHTML=STAMPS.map((t,i)=>`<button data-k="${i}">${t}</button>`).join('');
const stampAt=(p,k)=>{const q=$('who').querySelector(`[data-p="${+p}"]`);if(!q||!STAMPS[k])return;const r=q.getBoundingClientRect(),s=document.createElement('span');s.className='hanko';s.textContent=STAMPS[k];s.style.left=Math.max(4,Math.min(innerWidth-96,r.x+4))+'px';s.style.top=Math.max(4,r.y+14)+'px';document.body.append(s);OTO.play('stamp');setTimeout(()=>s.remove(),1900)};
const stamped=(p,k)=>{cast(()=>({t:'stamp',p,k}));stampAt(p,k)};
let lastStamp=0;$('stamps').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||!net||Date.now()-lastStamp<1000)return;lastStamp=Date.now();net.host?stamped(0,+b.dataset.k):send(net.c,{t:'stamp',k:+b.dataset.k})};
const home=()=>{gen++;leave();hold=null;V.close();O.close();SAI.clear($('dice'));timer(0);g=null;choose=next=null;scr('start')};
const level=e=>`<div class="fld"><b>カードの種類</b><div class="seg"><button data-easy="1" aria-pressed="${!!e}">かんたん</button><button data-easy="0" aria-pressed="${!e}">ぜんぶ入り</button></div><small>${e?'魔物8体。効果が分かりやすいカードだけ。はじめての人向け。':'魔物13体、全カード。かんたんの倍くらい長い。'}</small></div>`;
const local=()=>{opt.cpu=Math.min(Math.max(opt.cpu,opt.hum<2?1:0),4-opt.hum);$('local').innerHTML=`<div class="fld"><b>人</b><div class="seg">${[1,2,3,4].map(k=>`<button data-h="${k}" aria-pressed="${k===opt.hum}">${k}人</button>`).join('')}</div></div>${opt.hum>1?`<div class="two">${Array.from({length:opt.hum},(_,i)=>`<label>${i+1}人目<input maxlength="8" data-name="${i}" value="${esc(opt.names[i]||'')}" placeholder="${i+1}人目"></label>`).join('')}</div>`:''}
 <div class="fld"><b>CPU</b><div class="seg">${[0,1,2,3].map(k=>`<button data-cpu="${k}" aria-pressed="${k===opt.cpu}" ${k+opt.hum>4||k+opt.hum<2?'disabled':''}>${k}人</button>`).join('')}</div></div>${level(opt.easy)}<button class="main" id="b-go">${opt.hum>1?'この1台で始める':'練習を始める'}</button>`};
$('local').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='b-go')return start();if(d.h)opt.hum=+d.h;if(d.cpu)opt.cpu=+d.cpu;if(d.easy)opt.easy=d.easy==='1';save();local()};
$('local').oninput=e=>{opt.names[+e.target.dataset.name]=e.target.value;save()};
const enter=n=>{choose=next=null;peek=false;hold=null;hit=0;art='';timer(0);V.close();scr('game');$('game').style.setProperty('--n',n);$('game').dataset.n=n};
const result=(r,btn)=>{const top=r.rank.filter(x=>x.r===1);SAI.clear($('dice'));OTO.play(r.why==='boss'?'end':'win');
 V.show(`<h2>${top.map(x=>esc(x.p.name)).join('と')}の勝ち</h2><p>${r.why==='boss'?`${esc(r.p.name)}が最後の魔物に会って、最下位になった。`:'宝の山がなくなった。'}</p>${r.rank.map(x=>`<div class="rank"><b>${+x.r}</b>${face(x.p.i)}<div><b>${esc(x.p.name)}</b><div class="gs">${[...x.p.hand,...x.p.stash].sort((a,b)=>b.v-a.v).map(c=>cardArt(c)).join('')}</div></div><b>${+x.s}点</b></div>`).join('')}${btn}`)};
async function start(){const id=++gen;
 const cpus=n=>Array.from({length:n},(_,i)=>({name:NAMES[n-1-i],cpu:true}));
 const ps=net?[{name:net.name},...net.mem.map(m=>({name:m.name,remote:m})),...cpus(net.cpu)]:[...Array.from({length:opt.hum},(_,i)=>({name:opt.hum>1?(opt.names[i]||'').trim()||`${i+1}人目`:opt.name.trim()||'あなた'})),...cpus(opt.cpu)];
 const live=new Proxy(ui,{get:(t,k)=>typeof t[k]!=='function'?t[k]:async(...a)=>{if(id===gen&&net)return hostCall(k,a,id);if(hold)await hold;return id===gen?t[k](...a):new Promise(()=>{})}});
 const ng=new Game(ps,live,opt.easy);g=ng;me=humans()[0];O.close();enter(ps.length);depart();
 if(net){net.on=true;net.mem.forEach(m=>{m.pend=null;m.left=false});for(const p of g.ps)if(p.remote)p.remote.p=p;net.mem.forEach(greet);awake()}
 await wait(1100);if(id!==gen)return;const r=await ng.play();if(id!==gen)return;draw();
 if(net){net.on=false;cast(()=>({t:'end',r:{why:r.why,p:r.p&&{name:r.p.name},rank:r.rank.map(x=>({r:x.r,s:x.s,p:{i:x.p.i,name:x.p.name,hand:x.p.hand,stash:x.p.stash}}))}}));net.mem=net.mem.filter(m=>{clearTimeout(m.late);return m.c})}
 result(r,`<div class="two"><button class="sub" data-v="0">${net?'部屋に戻る':'終わる'}</button><button data-v="1">もう一度</button></div>`);
 const v=await V.tap();if(id!==gen)return;if(v==='1'&&(!net||1+net.mem.length+net.cpu>1))start();else if(net)lobby();else home()}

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
const notice=async(t,x)=>{home();await O.ask(`<h2>${esc(t)}</h2><p>${esc(x)}</p><button class="main" data-v="1">とじる</button>`)};
const blocked=()=>/claude/.test(location.hostname);
const noNet=()=>notice('ここではオンライン対戦ができません','このページは通信が止められています。GitHub Pagesのほうのページから開いてください。');
// --- 部屋を作った人
const cast=(f,skip)=>net.mem.forEach(m=>{if(m!==skip&&m.c)send(m.c,f(m))});
function state(v){const see=p=>p===v||p.open;return{easy:g.easy,turn:g.turn,dir:g.dir,chain:g.chain,cur:g.cur,deck:g.deck.length,lost:g.lost,evLost:g.evLost,fx:g.fx.map(f=>({k:f.k})),slots:g.slots.map(s=>s.up?s:{up:false,a:s.a}),
 ps:g.ps.map(p=>({i:p.i,name:p.name,n:p.hand.length,hand:see(p)?p.hand:null,sn:p.stash.length,stash:p===v?p.stash:null,next:p.next,now:p.now,whisper:p.whisper,open:p.open,away:p.away}))}}
const enc=(x,v)=>g.ps.includes(x)?{$p:x.i}:Array.isArray(x)?(x.only&&!x.only.includes(v.i)?[]:x.map(y=>enc(y,v))):x===undefined?null:x;
const args=(k,a,v)=>k==='gain'&&!(a[0]===v||a[0].open)?[enc(a[0],v),null]:k==='look'?[enc(a[0],v),{name:a[1].name,hand:a[1].hand}]:a.map(x=>enc(x,v));
const greet=m=>{send(m.c,{t:'start',you:m.p.i,fast:opt.fast,st:state(m.p),code:net.code,auto:opt.auto});if(m.pend)askM(m)};
const askM=m=>send(m.c,{t:'req',id:m.pend.id,f:m.pend.k,a:args(m.pend.k,m.pend.a,m.p),st:state(m.p),fast:opt.fast});
// 操作がない人を自動で進める時計。部屋の主がオフにしている間は動かさない
const arm=m=>{const q=m.pend;if(!q)return;clearTimeout(q.tm);if(opt.auto)q.tm=setTimeout(()=>{if(m.pend===q){send(m.c,{t:'skip',id:q.id});settle(m,auto(q.k,q.a))}},LIMIT)};
const setAuto=v=>{opt.auto=v;save();if(net&&net.on){net.mem.forEach(arm);cast(()=>({t:'auto',v}));timer(!!choose);draw()}};
const request=(m,k,a)=>new Promise(r=>{m.pend={id:++net.id,k,a,r};arm(m);askM(m)});
const settle=(m,v)=>{const q=m.pend;if(!q)return;m.pend=null;clearTimeout(q.tm);q.r(v)};
const idx=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
function answer(m,v){const{k,a}=m.pend,p=a[0],L=a[1],many=n=>Array.isArray(v)&&v.length===n&&new Set(v).size===n&&v.every(i=>idx(i,L.length));
 if(k==='choose')return v==='pass'&&L&&L.pass?'pass':idx(v,p.hand.length)&&g.can(p,p.hand[v])?p.hand[v]:null;
 if(k==='target')return L.find(q=>q.i===v)||L[0];if(k==='pick')return many(a[2])?v.map(i=>L[i]):auto(k,a);if(k==='order')return many(L.length)?v.map(i=>L[i]):L;
 if(k==='ask')return v===true;if(k==='face')return idx(v-1,6)?v:3;if(k==='pickEvent')return L[v]||L[0]}
function auto(k,a){const L=a[1]; // いない人の代わりに決める
 if(k==='choose')return g.ai(a[0]);if(k==='target')return L[Math.floor(Math.random()*L.length)];if(k==='pick')return[...L].sort((x,y)=>(g.worth(x)-g.worth(y))*(a[4]?-1:1)).slice(0,a[2]);
 if(k==='order')return L;if(k==='ask')return false;if(k==='face')return 3;if(k==='pickEvent')return L[0]}
async function hostCall(k,a,id){const never=new Promise(()=>{}),p=a[0],m=p&&p.remote;
 if(SHOW.has(k)){const own=k==='card'&&m?m:null;cast(x=>({t:'ev',f:k,a:args(k,a,x.p),st:state(x.p),fast:opt.fast}),own);const q=own?request(m,k,a):null;if(id!==gen)return never;const r=await ui[k](...a);if(q)await q;return id===gen?r:never}
 const t=`${p.name}が考えている…`;cast(()=>({t:'ev',f:'note',a:[t]}),m);if(id!==gen)return never;
 if(!p.remote){if(p.cpu)return auto(k,a);let tm;const v=await Promise.race([ui[k](...a),new Promise(r=>{const f=()=>tm=setTimeout(()=>{if(!opt.auto)return f();cut();r(auto(k,a))},LIMIT);f()})]);clearTimeout(tm);return id===gen?v:never}note(t);const r=await request(p.remote,k,a);return id===gen?r:never}
function gone(m){if(!net||!net.host||!net.mem.includes(m))return;m.c=null;
 if(!net.on){net.mem=net.mem.filter(x=>x!==m);if($('lobby').hidden)return;return lobby()}
 clearTimeout(m.late);m.late=setTimeout(()=>{if(!net||m.c||!net.on)return;m.p.away=true;m.p.cpu=true;m.p.remote=null;if(m.pend)settle(m,auto(m.pend.k,m.pend.a));draw()},m.left?0:20000)}
function joined(c){let m=null;c.on('data',d=>{const x=read(d);if(!net||!net.host)return;if(m){if(m.c!==c)return;m.seen=Date.now()}
  if(x.t==='hello'&&!m){const name=clean(x.name);m=net.mem.find(q=>q.token===x.token)||net.on&&net.mem.find(q=>!q.c&&q.name===name);
   if(m){const o=m.c;m.c=c;m.seen=Date.now();m.left=false;clearTimeout(m.late);if(o&&o!==c)try{o.close()}catch(e){}if(net.on){m.token=x.token;m.p.away=false;m.p.cpu=false;m.p.remote=m;greet(m);draw()}else lobby();return}
   if(net.on||net.mem.length>2){send(c,{t:'no',why:net.on?'もうゲームが始まっています。終わるまで待ってください。':'部屋がいっぱいです。'});return}
   m={token:String(x.token),name,c,seen:Date.now()};net.mem.push(m);net.cpu=Math.min(net.cpu,3-net.mem.length);OTO.play('stamp');if(!$('lobby').hidden)lobby();}
  else if(x.t==='res'&&m&&m.pend&&x.id===m.pend.id)settle(m,answer(m,x.v));
  else if(x.t==='stamp'&&m&&net.on&&idx(x.k,STAMPS.length)&&Date.now()-(m.st||0)>900){m.st=Date.now();stamped(m.p.i,x.k)}
  else if(x.t==='leave'&&m){m.left=true;gone(m)}});
 c.on('close',()=>{if(m&&m.c===c)gone(m)});c.on('error',()=>{if(m&&m.c===c)gone(m)})}
const link=()=>location.href.split(/[?#]/)[0]+'?room='+net.code;
function lobby(){gen++;g=null;choose=null;V.close();const all=[net.name,...net.mem.map(m=>m.name)];net.cpu=Math.min(net.cpu,4-all.length);
 const o={code:net.code,all,cpu:net.cpu,easy:opt.easy,auto:opt.auto};roomView(o,0,true);cast(m=>({t:'lobby',...o,you:1+net.mem.indexOf(m)}))}
// 待合室。作った人にだけ設定と開始ボタンが出る
function roomView(o,you,own){scr('lobby');const n=o.all.length+o.cpu;
 $('room').innerHTML=`<div class="room"><div><b>部屋番号</b><div class="num">${esc(o.code)}</div></div></div>${own?`<button id="b-share">${navigator.share?'LINEなどで招待を送る':'招待リンクをコピー'}</button>`:''}
 <div class="seats">${[0,1,2,3].map(i=>i<n?`<div>${face(i)}${esc(i<o.all.length?o.all[i]:NAMES[n-1-i])}<small>${i===you?'あなた':i>=o.all.length?'CPU':i?'参加中':'部屋の主'}</small></div>`:'<div class="no">空き</div>').join('')}</div>
 ${own?`<div class="fld"><b>CPUを足す</b><div class="seg">${[0,1,2,3].map(k=>`<button data-cpu="${k}" aria-pressed="${k===o.cpu}" ${k+o.all.length>4?'disabled':''}>${k}人</button>`).join('')}</div></div>${level(o.easy)}<div class="fld"><b>操作がない人の番</b><div class="seg"><button data-auto="1" aria-pressed="${!!o.auto}">自動で進む</button><button data-auto="0" aria-pressed="${!o.auto}">ずっと待つ</button></div><small>${o.auto?'90秒たつと、自動で決めて進みます。':'本人が操作するまで進みません。'}ゲーム中もメニューで変えられます。</small></div><button class="main" id="b-open" ${n<2?'disabled':''}>${n<2?'だれかが入るのを待っています':`${n}人で始める`}</button><small>ゲーム中、あなたの画面は開いたままにしてください。閉じると全員のゲームが止まります。</small>`
 :`<p><b>${o.easy?'かんたん':'ぜんぶ入り'}</b>で遊びます。操作がない人の番は、${o.auto?'90秒で自動で進みます':'ずっと待ちます'}。</p><p class="cho" style="font-size:20px">部屋の主が始めるのを待っています</p>`}<button class="link" id="b-out">${own?'部屋を閉じる':'部屋を出る'}</button>`}
$('room').onclick=async e=>{const b=e.target.closest('button');if(!b||!net)return;if(b.dataset.cpu){net.cpu=+b.dataset.cpu;lobby()}else if(b.dataset.easy){opt.easy=b.dataset.easy==='1';save();lobby()}else if(b.dataset.auto){setAuto(b.dataset.auto==='1');lobby()}else if(b.id==='b-out')home();else if(b.id==='b-open')start();
 else if(b.id==='b-share'){const u=link();try{if(navigator.share)return await navigator.share({title:'よくばり魔の森',text:`部屋 ${net.code} で待ってます`,url:u});await navigator.clipboard.writeText(u);b.textContent='コピーしました。友だちに送ってください'}catch(x){if(x.name!=='AbortError')b.outerHTML=`<input readonly value="${esc(u)}" aria-label="招待リンク">`}}};
async function host(){if(blocked())return noNet();O.show('<h2>部屋を作っています</h2>');const id=++gen;try{await loadPeer()}catch(e){return notice('つながりませんでした','通信を確かめて、もう一度試してください。')}if(id!==gen)return;
 const open=k=>{const code=String(10000+Math.floor(Math.random()*90000)),peer=new Peer(ROOM+code,{debug:0});let up=false;const fail=setTimeout(()=>{if(!up&&id===gen){peer.destroy();notice('部屋を作れませんでした','通信を確かめて、もう一度試してください。')}},15000);
  peer.on('open',()=>{if(up)return;up=true;clearTimeout(fail);if(id!==gen)return peer.destroy();
   net={host:true,peer,code,name:clean(opt.name),mem:[],cpu:0,id:0,on:false};const me=net;net.tick=setInterval(()=>{const t=Date.now();me.mem.forEach(m=>{send(m.c,{t:'ping'});if(m.c&&t-m.seen>15000){const c=m.c;gone(m);try{c.close()}catch(e){}}})},4000);O.close();lobby();awake()});
  peer.on('connection',joined);peer.on('disconnected',()=>{if(net&&net.peer===peer)setTimeout(()=>{try{if(net&&net.peer===peer&&!peer.destroyed)peer.reconnect()}catch(e){}},1500)});
  peer.on('error',e=>{if(!up){clearTimeout(fail);peer.destroy();if(id!==gen)return;if(e.type==='unavailable-id'&&k<5)open(k+1);else notice('部屋を作れませんでした','通信を確かめて、もう一度試してください。')}})};open(0)}
// --- 部屋に入った人
function view(s,you){const v=Object.create(Game.prototype),hid={k:'raw',v:0,name:'?'};Object.assign(v,s,{deck:Array(s.deck),ps:s.ps.map(p=>({...p,remote:p.i!==you,hand:p.hand||Array(p.n).fill(hid),stash:p.stash||Array(p.sn).fill(hid)}))});return v}
const dec=x=>Array.isArray(x)?x.map(dec):x&&typeof x==='object'&&'$p'in x?g.ps[x.$p]:x===null?undefined:x;
const out=(f,a,v)=>f==='choose'?(v==='pass'?v:v?me.hand.indexOf(v):null):f==='target'?v.i:f==='pick'||f==='order'?v.map(c=>a[1].indexOf(c)):f==='pickEvent'?a[1].indexOf(v):v===undefined?null:v;
async function pump(n){if(n.busy)return;n.busy=true;const id=gen;while(n.q.length&&id===gen){const m=n.q.shift();n.fast=!!m.fast;if(m.st){g=view(m.st,n.you);me=g.ps[n.you]}
  if(m.t==='end'){result(m.r,'<p>部屋の主が次を始めるのを待っています。</p><button class="sub" data-v="1">部屋を出る</button>');V.tap().then(()=>{if(id===gen)home()});continue}
  if(m.f==='note'){note(m.a[0]);continue}if(typeof ui[m.f]!=='function')continue;const a=dec(m.a);n.now=m.id;
  const v=await Promise.race([ui[m.f](...a),new Promise(r=>n.cut=()=>r(cut))]);n.now=0;if(id===gen&&m.t==='req'&&v!==cut)send(n.c,{t:'res',id:m.id,v:out(m.f,a,v)})}
 if(id===gen)n.busy=false}
function heard(n,m){n.seen=Date.now();
 if(m.t==='ping')send(n.c,{t:'pong'});else if(m.t==='bye')notice('部屋が閉じました','部屋を作った人が、ゲームを終わりにしました。');else if(m.t==='no')notice('部屋に入れませんでした',m.why);
 else if(m.t==='stamp')stampAt(m.p,m.k);
 else if(m.t==='auto'){n.auto=!!m.v;timer(!!n.now&&n.auto);draw()}
 else if(m.t==='skip'){n.q=n.q.filter(x=>x.id!==m.id);if(n.now===m.id){cut();n.cut()}}
 else if(m.t==='lobby'){gen++;n.in=true;n.q=[];n.busy=false;n.on=false;g=null;choose=null;V.close();O.close();roomView(m,m.you,false)}
 else if(m.t==='start'){gen++;n.in=n.on=true;n.q=[];n.busy=false;n.you=m.you;n.fast=m.fast;n.auto=m.auto;g=view(m.st,m.you);me=g.ps[m.you];O.close();enter(g.ps.length);depart();awake()}
 else if(['ev','req','end'].includes(m.t)){n.q.push(m);pump(n)}}
async function join(code,name){if(blocked())return noNet();gen++;leave();let id=gen;O.ask('<h2>部屋につないでいます</h2><button class="sub" data-v="1">やめる</button>').then(()=>{if(id===gen)home()});
 try{await loadPeer()}catch(e){if(id===gen)notice('つながりませんでした','通信を確かめて、もう一度試してください。');return}if(id!==gen)return;
 let token;try{token=sessionStorage.getItem('yokubari-token');if(!token)sessionStorage.setItem('yokubari-token',token=Math.random().toString(36).slice(2)+Date.now())}catch(e){token=Math.random().toString(36).slice(2)}
 const n=net={host:false,code,name,q:[],busy:false,seen:Date.now(),since:Date.now()};
 const link=()=>{if(net!==n)return;try{n.peer&&n.peer.destroy()}catch(e){}n.seen=Date.now();const peer=n.peer=new Peer({debug:0});
  peer.on('open',()=>{if(net!==n||n.peer!==peer)return;const c=n.c=peer.connect(ROOM+code,{reliable:true});c.on('open',()=>send(c,{t:'hello',token,name}));c.on('data',d=>{if(net===n&&n.c===c){n.lost=0;heard(n,read(d))}});c.on('close',()=>{if(net===n&&n.c===c)n.seen=0})});
  peer.on('error',e=>{if(net!==n||n.peer!==peer)return;if(e.type==='peer-unavailable'&&!n.in)notice('部屋が見つかりません','番号を確かめてください。部屋を作った人が画面を閉じていると入れません。')})};
 link();n.tick=setInterval(()=>{const t=Date.now(),q=t-n.seen;if(q<(n.in?12000:15000)||n.seen&&n.retry&&t-n.retry<8000)return;if(!n.lost)n.lost=t;if(t-n.lost>120000||!n.in&&t-n.since>30000)return notice('つながりませんでした','通信が切れました。同じ番号と名前で入り直すと、席に戻れます。');n.retry=t;if(n.in)tip('通信が切れました。つなぎ直しています');link()},1500)}
// --- はじめの画面
const named=()=>{const n=$('in-name').value.trim();if(!n){$('in-err').textContent='名前を入れてください';$('in-name').focus();return''}opt.name=n;save();$('in-err').textContent='';return n};
const codeUp=v=>{$('l-code').hidden=false;$('in-code').value=v;$('b-join').className='main';$('b-join').textContent='この部屋に入る';$('b-host').className='';$('b-host').textContent='自分で部屋を作る';$('b-join').after($('b-host'))};
const goJoin=()=>{if($('l-code').hidden){codeUp('');$('in-code').focus();return}const c=$('in-code').value.normalize('NFKC').trim();if(!/^\d{5}$/.test(c)){$('in-err').textContent='部屋番号は5けたの数字です';$('in-code').focus();return}const n=named();if(n)join(c,clean(n))};
$('b-join').onclick=goJoin;$('b-host').onclick=()=>{if(named())host()};$('start').onkeydown=e=>{if(e.key==='Enter'&&!$('l-code').hidden&&/^in-/.test(e.target.id))goJoin()};
addEventListener('beforeunload',e=>{if(net&&net.host&&net.on)e.preventDefault()});addEventListener('resize',()=>g&&draw());
$('in-name').value=opt.name;local();
const inv=new URLSearchParams(location.search).get('room');if(/^\d{5}$/.test(inv||''))codeUp(inv);
const print=()=>{$('guide0').innerHTML=$('guide1').innerHTML='<h2 style="grid-column:1/-1">ルールはこの4つだけ</h2>'+GUIDE();$('hero').innerHTML=`<img alt="" src="${heroArt()}">`};
// 題字も版画に彫るので、書体が届くのを少しだけ待つ
Promise.race([document.fonts?document.fonts.load('40px "Reggae One"','よくばり魔の森身代'+EVENTS.map(e=>e[1]).join('')):0,wait(2500)]).catch(()=>{}).then(print);
}
