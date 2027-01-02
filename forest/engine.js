/* ルールの部分（画面には関係しない）。効果はすべてここにある */
// 宝石：[key, 名前, 点, 枚数]
const GEMS=[['raw','原石',1,3],['ruby','ルビー',2,2],['sapph','サファイア',2,2],['emer','エメラルド',2,2],['opal','オパール',2,2],
 ['dia','ダイヤモンド',4,2],['obs','オブシディアン',4,2],['lapis','ラピスラズリ',5,1],['topaz','トパーズ',5,1],['jade','ヒスイ',5,1],['ame','アメジスト',5,1],['garnet','ガーネット',5,1],['hema','ヘマタイト',5,1],
 ['spinel','スピネル',8,1],['alex','アレキサンドライト',8,1],['adam','アダマンタイト',8,1],['trape','黒い多面体',8,1],['twin','ふたご石',8,1],['world','世界の結晶',10,1],
 ['halfR','かけら・右',0,1],['halfL','かけら・左',0,1]];
// ゲーム外のカード。fix は捨てたり渡したりできない
const EXTRA={fake:{k:'fake',name:'きれいな小石',v:0,item:true,text:'点にはならない。「成金コボルト」が来ると宝3枚に化ける。'},
 orb:{k:'orb',name:'まがまがしい玉',v:-5,gem:true,fix:true,text:'捨てることも渡すこともできない。'},
 curse:{k:'curse',name:'呪いの石',v:-10,gem:true,fix:true,text:'捨てることも渡すこともできない。'},
 great:{k:'great',name:'真・世界の結晶',v:15,gem:true,fix:true,text:'2つのかけらが合わさった姿。だれにも取られない。'}};
// 魔道具：when があるものは、その時に「使いますか？」と聞かれる
const ITEMS=[
 ['compass','出目えらびのコンパス',4,'好きな出目を1つ選び、その目が出たことにする。'],
 ['book','精霊の本',3,'宝の山の上から2枚を見て、1枚もらう。残りは山に戻してまぜる。'],
 ['incense','まどわしの香',3,'選んだ相手は、次の番に行動できない。'],
 ['page','隠者の手記',5,'出会った魔物の効果を受けずにすむ。洞窟と終着点では使えない。','魔物に出会った時'],
 ['clock','早回しの時計',5,'このあと、追加で2回まで行動できる。'],
 ['polish','ふしぎな砥石',0,'手札でいちばん高い宝石1枚の点が2倍になる。','ゲーム終了時に自動'],
 ['scale','つりあいの天秤',5,'全員の手札を宝の山に戻してまぜ、同じ枚数ずつ引き直す。'],
 ['wand','宝あさりの杖',5,'捨て場の宝石を1枚選んで手札に加える。'],
 ['feather','幸運の羽根',2,'出目の1を2に変える。','サイコロで1が出た時'],
 ['pendant','守りのペンダント',2,'できごとの効果を受けずにすむ。','できごとの時'],
 ['courier','配達の使い魔',4,'手札を1枚あずける。ゲーム終了時に戻ってくる。'],
 ['whisper','ささやき石',2,'選んだ相手が次に振る出目は、1〜3なら1、4〜6なら6になる。'],
 ['star','星うらない盤',2,'選んだ相手とサイコロ勝負。大きい方が、相手の宝を1枚もらう。'],
 ['cup','欲ばりの杯',3,'サイコロを1回振り、その目の行動を2回する。'],
 ['ward','身代わりの札',5,'選んだ相手が、代わりに魔物に出会う。洞窟と終着点では使えない。','サイコロで1が出た時'],
 ['bell','くり返しの鐘',5,'捨て場のできごとを1枚選び、もう一度起こす。'],
 ['lens','のぞき眼鏡',2,'選んだ相手の手札を見る。'],
 ['ring','押しつけの輪',-5,'選んだ相手に、このカードを渡す。'],
 ['fan','はたき落とす扇',2,'選んだ相手は、魔道具を1枚ランダムに捨てる。'],
 ['mask','魔食いの面',4,'選んだ相手が魔道具を3枚以上持っていれば、3枚選んで捨てさせる。'],
 ['drop','からっぽのしずく',3,'手札に宝石が1枚もない時だけ使える。宝を2枚引く。'],
 ['chain','道づれの鎖',2,'次にサイコロで行動する人は、追加で魔物の効果も受ける。']];
const AREAS=[{name:'浅い森',n:5},{name:'空白地帯',n:2},{name:'深い森',n:4},{name:'洞窟',n:1},{name:'終着点',n:1}];
// 「かんたん」で使うカードだけを抜き出したもの。魔物は8体
const EASY={n:[3,1,2,1,1],items:['compass','book','incense','wand','star','feather','clock','lens'],mons:['goblin','kobold','flower','rabbit','trent','hermit','ogre','wolf','sneak','mad','dragon','end'],
 events:['winner','dig','inn','spring','deal','prank','tavern','lucky','bounty','cure','fairy'],no:['halfR','halfL','twin','trape']};
// 魔物：[key, エリア, 名前, 説明]
const MONS=[
 ['goblin',0,'ゴブリン','次の番、サイコロで宝を引けない。'],
 ['kobold',0,'コボルト','宝を1枚引く。そのあと手札からランダムに1枚、山に戻る。'],
 ['grass',0,'けもの呼び草','次の番、サイコロの目が1になる。'],
 ['flower',0,'きざし花','次の番、サイコロの目が6になる。'],
 ['trent',0,'トレント','次の番、行動できない。'],
 ['rabbit',0,'ねむけウサギの群れ','サイコロを振る。1〜4なら宝を1枚引く。5・6なら宝をランダムに1枚捨てる。'],
 ['frost',0,'霜の花の精','「まがまがしい玉」（−5点）を押しつけられる。'],
 ['peddler',0,'行商コボルト','「きれいな小石」（0点）をもらう。'],
 ['spider',0,'糸の迷宮グモ','番の回る向きが逆になる。'],
 ['hermit',1,'霧の隠者','全員がサイコロを振る。合計が偶数なら、全員が宝を1枚引く。'],
 ['mouse',1,'宝箱ネズミ','捨て場の宝を3枚選んで山に戻し、まぜる。そのあと山の上から3枚を捨てる。'],
 ['past',1,'過去の幻','浅い森の、別の魔物の効果を受ける。'],
 ['future',1,'未来の幻','深い森の、別の魔物の効果を受ける。'],
 ['owl',1,'もの知りフクロウ','次の自分の番まで、手札を全員に見られてしまう。'],
 ['ogre',1,'門番オーガ','いちばん高い宝を1枚捨てる。次の番、行動できない。'],
 ['wolf',2,'ずるがしこい狼','サイコロを3回振る。合計が12以下なら、宝をランダムに3枚捨てる。'],
 ['crush',2,'魔道具狩り・剛','魔道具をすべて捨てる。そのあと、同じ枚数の宝を引く。'],
 ['sneak',2,'魔道具狩り・影','「呪いの石」（−10点）を押しつけられる。'],
 ['rule',2,'魔道具狩り・王','全員、魔道具を1枚選んで捨てる。'],
 ['sword',2,'剣舞ゴブリン','手札の魔道具を2枚選び、その場で使う。'],
 ['mad',2,'いかれた術師','手札からランダムに3枚が山に戻る。そのあと宝を1枚引く。'],
 ['lion',2,'白い嵐の獅子','宝の山の上から3枚を見て、好きな順に戻す。そのあと宝を1枚選んで捨てる。'],
 ['dragon',3,'宝窟の竜','点の高い順に、宝を3枚捨てる。'],
 ['bone',3,'氷の屍竜','宝をランダムに2枚捨てる。ほかの人も、ランダムに1枚ずつ捨てる。'],
 ['fate',3,'運命の竜','できごとが3回続けて起こる。'],
 ['end',4,'森の終着点','冒険はここで終わり。出会った人は、何点あっても最下位。']];
// できごと：[key, 漢字, 名前, 説明, 全員か, CPUが避けたいか]
const EVENTS=[
 ['winner','勝','ひとり勝ち','全員、いちばん高い宝石を1枚ずつ出す。サイコロでいちばん大きい目の人が総取り。',1,0],
 ['dig','掘','ここを掘れ','全員がサイコロを振る。いちばん大きい目の人が、宝を1枚引く。',1,0],
 ['gate','門','門前の大騒ぎ','今いるエリアの、別の魔物の効果を受ける。',0,1],
 ['revive','甦','よみがえる森','今いるエリアでいちばん奥の、出会った魔物が1体復活する。',0,0],
 ['inn','宿','高い宿代','全員、宝を1枚選んで捨てる。',1,1],
 ['deep','沈','雪にしずむ宝','宝の山の上から3枚が捨て場に落ちる。',0,0],
 ['storm','嵐','大あらし','次の自分の番が終わるまで、全員の出目は1〜3なら1、4〜6なら6になる。',0,1],
 ['brave','挑','むちゃな挑戦','全員がサイコロを振る。全部2〜5なら、洞窟の魔物を倒す。だめなら全員、宝をランダムに1枚捨てる。',1,1],
 ['spring','泉','運わけの泉','全員がサイコロを振る。偶数なら宝を1枚引き、奇数なら1枚選んで捨てる。',1,0],
 ['vortex','渦','魔力の大うず','今いるエリアの魔物がすべて消え、次のエリアへ進む。終着点なら、出会ったことになる。',0,0],
 ['temple','逆','ゆがんだ神殿','番の回る向きが逆になる。',0,0],
 ['deal','商','商談成立','相手を1人選ぶ。おたがいに手札を1枚選んで交換する。',0,0],
 ['prank','悪','ゴブリンのいたずら','2人を選ぶ。その2人は手札を全部交換する。',0,0],
 ['fairy','妖','妖精のたわむれ','全員、宝を1枚選んで、となりの人に渡す。',1,0],
 ['tavern','酒','酒場の差し入れ','手札がいちばん少ない人に、ほかの人が宝を1枚ずつ渡す。',1,1],
 ['lucky','福','大当たりの日','次の自分の番が終わるまで、3を出した人は宝をもう1枚引く。',0,0],
 ['unlucky','厄','大はずれの日','次の自分の番が終わるまで、1を出した人は魔物の効果をもう1つ受ける。',0,1],
 ['bounty','恵','森のめぐみ','全員、宝を1枚引く。',1,0],
 ['rich','金','成金コボルト','「きれいな小石」を持つ人は、それを手放して宝を3枚引く。',0,0],
 ['cure','祓','呪いばらい','「呪いの石」「まがまがしい玉」を持つ人は、それを手放せる。',0,0]];
class End{constructor(why,p){this.why=why;this.p=p}}
class Game{
 constructor(ps,ui,easy=false,rnd=Math.random){
  this.easy=easy;const ok=(l,k)=>!easy||EASY[l].includes(k);
  this.ui=ui;this.rnd=rnd;this.ps=ps.map((p,i)=>({...p,i,hand:[],stash:[],next:{},now:{},whisper:false,open:false}));
  this.deck=[];for(const[k,name,v,n]of GEMS)if(!easy||!EASY.no.includes(k))for(let i=0;i<n;i++)this.deck.push({k,name,v,gem:true});
  for(const[k,name,v,text,when]of ITEMS)if(ok('items',k))this.deck.push({k,name,v,item:true,text,when});
  this.shuf(this.deck);this.lost=[];
  this.pool=AREAS.map((_,a)=>this.shuf(MONS.filter(m=>m[1]===a&&ok('mons',m[0])).map(m=>({k:m[0],name:m[2],text:m[3],a}))));
  this.slots=AREAS.flatMap((x,a)=>this.pool[a].splice(0,easy?EASY.n[a]:x.n).map(m=>({m,a,up:false})));
  this.ev=this.shuf(EVENTS.filter(e=>ok('events',e[0])).map(([k,ch,name,text,all,bad])=>({k,ch,name,text,all,bad})));this.evLost=[];
  this.extra={fake:true,orb:true,curse:true};this.fx=[];this.chain=false;this.cur=null;this.dir=1;
  this.turn=Math.floor(rnd()*ps.length);for(const p of this.ps)p.hand=this.deck.splice(-3);this.ps.forEach(p=>this.pair(p))}
 only(cs,...ps){const o=[...cs];o.only=ps.map(p=>p.i);return o} // この人たちにだけ中身が見えるカード
 shuf(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 get at(){return this.slots.findIndex(s=>!s.up)}
 get area(){return this.cur??this.slots[this.at].a}
 from(p){const n=this.ps.length;return this.ps.map((_,k)=>this.ps[(p.i+k*this.dir+n*4)%n])}
 others(p){return this.from(p).slice(1)}
 mov(p){return p.hand.filter(c=>!c.fix)}
 score(p){const all=[...p.hand,...p.stash];let s=all.reduce((t,c)=>t+c.v,0);
  if(all.some(c=>c.k==='polish'))s+=Math.max(0,...all.filter(c=>c.gem).map(c=>c.v));return s}
 rand(p,n=1,f=()=>true){return this.shuf(this.mov(p).filter(f)).slice(0,n)}
 out(p,cs){p.hand=p.hand.filter(c=>!cs.includes(c));return cs}
 pair(p){const h=p.hand.filter(c=>c.k==='halfR'||c.k==='halfL');if(h.length===2){this.out(p,h);p.hand.push({...EXTRA.great});return true}}
 async pairs(){for(const p of this.ps)if(this.pair(p))await this.ui.say(`${p.name}のかけらが合わさり、真・世界の結晶になった！`,[EXTRA.great],p)}
 empty(){if(!this.deck.length)throw new End('deck')}
 async draw(p,n=1){for(;n>0;n--){const c=this.deck.pop();p.hand.push(c);await this.ui.gain(p,c);await this.pairs();this.empty()}}
 async drop(p,cs,t){this.lost.push(...this.out(p,cs));
  await this.ui.say(cs.length?`${p.name}は${t||'宝を'}${cs.length}枚捨てた`:`${p.name}には捨てる物がなかった`,cs,p)}
 async give(a,b,cs){this.out(a,cs);b.hand.push(...cs);
  await this.ui.say(cs.length?`${a.name}から${b.name}へ、宝が${cs.length}枚`:`${a.name}には渡す物がなかった`,this.only(cs,a,b),a);await this.pairs()}
 async extraCard(p,k){if(!this.extra[k])return this.ui.say('もうだれかが持っていったあとだった');
  this.extra[k]=false;const c={...EXTRA[k]};p.hand.push(c);await this.ui.say(`${p.name}が「${c.name}」を受け取った`,[c],p)}
 async dice(p,why){const d=1+Math.floor(this.rnd()*6);await this.ui.roll(p,d,why);return d}
 async each(ps){const r=[];for(const p of ps)r.push([p,await this.dice(p,p.name+'が振る')]);return r}
 // --- 選ぶ：CPUなら自動
 worth(c){return c.k==='ring'?-5:c.k==='polish'?6:c.k.startsWith('half')?4:c.v+(c.item&&c.v?1:0)}
 async pick(p,cs,n,t,best){if(cs.length<=n)return cs;if(!p.cpu)return this.ui.pick(p,cs,n,t,best);
  return[...cs].sort((a,b)=>(this.worth(a)-this.worth(b))*(best?-1:1)).slice(0,n)}
 async target(p,t,cs=this.others(p),good){if(cs.length===1)return cs[0];if(!p.cpu)return this.ui.target(p,cs,t);
  return this.shuf([...cs]).sort((a,b)=>b.hand.length-a.hand.length)[0]}
 async ask(p,c,t,cpu){return p.cpu?cpu:this.ui.ask(p,c,t)}
 // --- 魔物
 async run(p,m){ // 魔物1体の効果。隠者の手記で避けられる
  const pg=p.hand.find(c=>c.k==='page');
  const nasty=['trent','frost','grass','ogre','wolf','sneak','mad'].includes(m.k)||(m.k==='crush'&&p.hand.filter(c=>c.item).length>3);
  await this.ui.card(p,{mon:m.k,title:m.name,text:m.text});
  if(pg&&m.a<3&&await this.ask(p,pg,`「${m.name}」の効果を避けますか？`,nasty)){this.lost.push(...this.out(p,[pg]));return this.ui.say(`${p.name}は「${pg.name}」で身をかくした`,[pg],p)}
  await this.mon[m.k].call(this,p)}
 async again(p,a){const m=this.pool[a].shift();if(!m)return this.ui.say('ここにはもう、ほかの魔物がいない');this.pool[a].push(m);await this.run(p,m)}
 async meet(p){const i=this.at,s=this.slots[i],old=this.cur;s.up=true;this.cur=s.a;this.ui.update();
  if(s.m.k==='end'){await this.ui.card(p,{mon:'end',title:s.m.name,text:s.m.text});throw new End('boss',p)}
  await this.run(p,s.m);this.cur=old}
 // --- できごと
 async event(p){if(!this.ev.length)this.ev=this.shuf(this.evLost.splice(0));const e=this.ev.pop();await this.fire(p,e);this.evLost.push(e)}
 async fire(p,e){await this.ui.card(p,{ev:e.ch,title:e.name,text:e.text});
  const ps=[];for(const q of e.all?this.from(p):[p]){const c=q.hand.find(c=>c.k==='pendant');
   if(c&&await this.ask(q,c,`「${e.name}」を避けますか？`,!!e.bad)){this.lost.push(...this.out(q,[c]));await this.ui.say(`${q.name}は「${c.name}」で避けた`,[c],q)}else ps.push(q)}
  if(ps.length)await this.evs[e.k].call(this,p,ps)}
 // --- サイコロの行動。it は魔道具で出した目（次の番のしばりや、あらしの影響を受けない）
 split(d){return d<4?1:6}
 async act(p,face,it){
  let d=face||await this.dice(p);const o=d;
  if(!it){if(p.now.force)d=p.now.force;if(p.whisper||this.fx.some(f=>f.k==='storm'))d=this.split(d);p.whisper=false;
   if(d!==o)await this.ui.say(`出目が${d}に変わった`)}
  const chain=this.chain;this.chain=false;
  await this.result(p,d,it);if(chain){await this.ui.say('道づれの鎖が鳴った');await this.again(p,this.area)}return d}
 async result(p,d,it){
  const f=p.hand.find(c=>c.k==='feather');
  if(d===1&&f&&await this.ask(p,f,'1を2に変えますか？',this.at>2)){this.lost.push(...this.out(p,[f]));d=2;await this.ui.say(`${p.name}は「${f.name}」で出目を2にした`,[f],p)}
  if(d===1){let q=p;const w=p.hand.find(c=>c.k==='ward');
   if(w&&this.area<3&&await this.ask(p,w,'ほかの人を魔物に会わせますか？',this.at>3)){q=await this.target(p,'だれが身代わりになる？');this.lost.push(...this.out(p,[w]));await this.ui.say(`${p.name}は${q.name}を身代わりにした`,[w],q)}
   await this.meet(q);if(!it&&this.fx.some(x=>x.k==='unlucky')){await this.ui.say('大はずれの日！ もう1体来る');await this.again(p,this.area)}}
  else if(d<6){if(!it&&p.now.goblin)return this.ui.say('ゴブリンにじゃまされて、宝を引けなかった',[],p);
   await this.draw(p,1+(!it&&d===3&&this.fx.some(x=>x.k==='lucky')?1:0))}
  else await this.event(p)}
 // --- 魔道具
 can(p,c){if(!c.item||c.when||c.k==='fake')return false;
  if(c.k==='wand')return this.lost.some(x=>x.gem);if(c.k==='bell')return this.evLost.length>0;
  if(c.k==='drop')return!p.hand.some(x=>x.gem);if(c.k==='courier')return this.mov(p).length>1;return true}
 async use(p,c){this.out(p,[c]);if(c.k!=='ring')this.lost.push(c);
  await this.ui.say(`${p.name}が「${c.name}」を使った`,[c]);return this.items[c.k].call(this,p,c)}
 ai(p,extra){const u=p.hand.filter(c=>this.can(p,c)),has=k=>u.find(c=>c.k===k),r=this.rnd(),last=this.area===4,risky=this.area>=3||p.now.force===1||p.now.goblin||p.whisper;let c;
  if((c=has('ring'))&&r<(this.deck.length<8?.7:.3))return c;if((c=has('drop')))return c;
  if((c=has('wand'))&&this.lost.some(x=>x.gem&&x.v>=8))return c;
  if((c=has('courier'))&&p.hand.some(x=>x.gem&&!x.fix&&x.v>=8)&&r<.6)return c;
  if(last&&((c=has('compass'))||(c=has('whisper'))||(c=has('chain'))))return c;
  if(risky&&u.length)return[...u].filter(x=>!['cup','clock','scale','ring','bell'].includes(x.k)).sort((a,b)=>a.v-b.v)[0]||null;
  if((c=has('scale'))&&p.hand.length>2&&this.score(p)/p.hand.length<2)return c;
  if(r<.28){const ok=['star','incense','fan','book','cup','clock','whisper','chain','mask'].map(has).filter(x=>x&&(x.k!=='mask'||this.others(p).some(q=>q.hand.length>6)));if(ok.length)return ok[Math.floor(this.rnd()*ok.length)]}
  return null}
 async step(p,opt){const c=p.cpu?this.ai(p):await this.ui.choose(p,opt);if(c==='pass')return;if(c)await this.use(p,c);else await this.act(p);await this.pairs()}
 async play(){
  try{for(;;this.turn=(this.turn+this.dir+this.ps.length)%this.ps.length){
   const p=this.ps[this.turn];p.now=p.next;p.next={};p.open=false;
   if(p.now.skip)await this.ui.say(`${p.name}は動けない。お休み`,[],p);
   else{await this.ui.turn(p);await this.step(p)}
   p.now={};for(const f of this.fx)if(f.p===p)f.left--;this.fx=this.fx.filter(f=>f.left>0);this.ui.update()}
  }catch(e){if(!(e instanceof End))throw e;
   const r=this.ps.map(p=>({p,s:this.score(p),out:e.p===p})).sort((a,b)=>a.out-b.out||b.s-a.s);
   r.forEach((x,i)=>x.r=i&&!x.out&&r[i-1].s===x.s?r[i-1].r:i+1);return{why:e.why,p:e.p,rank:r}}}}
Game.prototype.mon={
 async goblin(p){p.next.goblin=true;await this.ui.say(`${p.name}は次の番、宝を引けない`,[],p)},
 async kobold(p){await this.draw(p);const c=this.out(p,this.rand(p));this.deck.push(...c);this.shuf(this.deck);await this.ui.say(`${p.name}の宝が1枚、山に戻った`,this.only(c,p),p)},
 async grass(p){p.next.force=1;await this.ui.say(`${p.name}の次の出目は1になる`,[],p)},
 async flower(p){p.next.force=6;await this.ui.say(`${p.name}の次の出目は6になる`,[],p)},
 async trent(p){p.next.skip=true;await this.ui.say(`${p.name}は次の番、動けない`,[],p)},
 async rabbit(p){const d=await this.dice(p);if(d<5)await this.draw(p);else await this.drop(p,this.rand(p))},
 async frost(p){await this.extraCard(p,'orb')},
 async peddler(p){await this.extraCard(p,'fake')},
 async spider(){this.dir*=-1;await this.ui.say('番の回る向きが逆になった')},
 async hermit(p){const r=await this.each(this.from(p)),s=r.reduce((t,x)=>t+x[1],0);await this.ui.say(`合計は${s}。${s%2?'何も起こらなかった':'みんなで宝を引く！'}`);if(!(s%2))for(const q of this.from(p))await this.draw(q)},
 async mouse(p){const c=await this.pick(p,this.lost,3,'山に戻す宝を3枚選ぶ',true);this.lost=this.lost.filter(x=>!c.includes(x));this.deck.push(...c);this.shuf(this.deck);
  if(c.length)await this.ui.say(`宝が${c.length}枚、山に戻った`,c);const l=this.deck.splice(-3);this.lost.push(...l);await this.ui.say('山の上から3枚が捨てられた',l);this.empty()},
 async past(p){await this.again(p,0)},
 async future(p){await this.again(p,2)},
 async owl(p){p.open=true;await this.ui.say(`${p.name}の手札が丸見えになった`,[...p.hand],p)},
 async ogre(p){p.next.skip=true;await this.drop(p,await this.top(p,1));await this.ui.say(`${p.name}は次の番、動けない`,[],p)},
 async wolf(p){let s=0;for(let i=0;i<3;i++)s+=await this.dice(p,`${i+1}回目`);if(s>12)await this.ui.say(`合計${s}。逃げきった！`);else{await this.ui.say(`合計${s}。つかまった！`);await this.drop(p,this.rand(p,3))}},
 async crush(p){const c=p.hand.filter(c=>c.item);await this.drop(p,c,'魔道具を');await this.draw(p,c.length)},
 async sneak(p){await this.extraCard(p,'curse')},
 async rule(p){for(const q of this.from(p)){const c=q.hand.filter(c=>c.item);if(c.length)await this.drop(q,await this.pick(q,c,1,'捨てる魔道具を1枚選ぶ'),'魔道具を')}},
 async sword(p){const c=p.hand.filter(c=>this.can(p,c));if(!c.length)return this.ui.say('使える魔道具がなかった');
  for(const x of await this.pick(p,c,2,'その場で使う魔道具を2枚選ぶ'))if(p.hand.includes(x)&&this.can(p,x))await this.use(p,x)},
 async mad(p){const c=this.out(p,this.rand(p,3));this.deck.push(...c);this.shuf(this.deck);await this.ui.say(`${p.name}の宝が${c.length}枚、山に戻った`,this.only(c,p),p);await this.draw(p)},
 async lion(p){const c=this.deck.splice(-3).reverse(),o=p.cpu?[...c].sort((a,b)=>this.worth(a)-this.worth(b)):await this.ui.order(p,c);this.deck.push(...o.reverse());
  await this.drop(p,await this.pick(p,this.mov(p),1,'捨てる宝を1枚選ぶ'))},
 async dragon(p){await this.drop(p,await this.top(p,3))},
 async bone(p){for(const q of this.from(p))await this.drop(q,this.rand(q,q===p?2:1))},
 async fate(p){for(let i=0;i<3;i++)await this.event(p)}};
Game.prototype.top=async function(p,n){ // 点の高い順。同点で選べる時だけ聞く
 const s=this.mov(p).sort((a,b)=>b.v-a.v);if(s.length<=n)return s;const e=s[n-1].v,sure=s.filter(c=>c.v>e),tie=s.filter(c=>c.v===e);
 return[...sure,...await this.pick(p,tie,n-sure.length,'同じ点の宝から、捨てる物を選ぶ')]};
Game.prototype.evs={
 async winner(p,ps){const pot=[];for(const q of ps){const g=this.mov(q).filter(c=>c.gem).sort((a,b)=>b.v-a.v)[0];if(g)pot.push(...this.out(q,[g]))}
  if(!pot.length)return this.ui.say('だれも宝石を持っていなかった');await this.ui.say('宝石が集まった',pot);
  let w=ps;while(w.length!==1||w===ps){const r=await this.each(ps),m=Math.max(...r.map(x=>x[1]));w=r.filter(x=>x[1]===m).map(x=>x[0]);if(ps.length===1)break;if(w.length>1)await this.ui.say('引き分け。振り直し！')}
  w[0].hand.push(...pot);await this.ui.say(`${w[0].name}が総取り！`,pot,w[0]);await this.pairs()},
 async dig(p,ps){const r=await this.each(ps),m=Math.max(...r.map(x=>x[1]));for(const[q,d]of r)if(d===m)await this.draw(q)},
 async gate(p){await this.again(p,this.area)},
 async revive(){const a=this.area,i=this.slots.findLastIndex((s,i)=>s.a===a&&s.up);if(i<0)return this.ui.say('このエリアには、まだ出会った魔物がいない');
  this.slots[i].up=false;this.ui.update();await this.ui.say(`${i+1}番の${this.slots[i].m.name}が復活した`)},
 async inn(p,ps){for(const q of ps)await this.drop(q,await this.pick(q,this.mov(q),1,'捨てる宝を1枚選ぶ'))},
 async deep(){const c=this.deck.splice(-3);this.lost.push(...c);await this.ui.say('宝が雪にしずんだ',c);this.empty()},
 async storm(p){this.fx.push({k:'storm',p,left:2});this.ui.update()},
 async brave(p,ps){const r=await this.each(ps);if(r.every(x=>x[1]>1&&x[1]<6)){this.slots.find(s=>s.a===3).up=true;this.ui.update();await this.ui.say('大成功！ 洞窟の魔物を倒した')}
  else{await this.ui.say('失敗……');for(const q of ps)await this.drop(q,this.rand(q))}},
 async spring(p,ps){for(const q of ps){const d=await this.dice(q,q.name+'が振る');if(d%2)await this.drop(q,await this.pick(q,this.mov(q),1,'捨てる宝を1枚選ぶ'));else await this.draw(q)}},
 async vortex(p){const a=this.area;if(a===4){this.slots.at(-1).up=true;this.ui.update();await this.ui.card(p,{mon:'end',title:'森の終着点',text:'大うずの先は、森の終着点だった。'});throw new End('boss',p)}
  this.slots.forEach((s,i)=>{if(s.a===a)s.up=true});this.ui.update();await this.ui.say(`${AREAS[a].name}の魔物がすべて消えた`)},
 async temple(){this.dir*=-1;await this.ui.say('番の回る向きが逆になった')},
 async deal(p){const q=await this.target(p,'だれと交換する？');if(!this.mov(p).length||!this.mov(q).length)return this.ui.say('交換する物がなかった');
  const a=this.out(p,await this.pick(p,this.mov(p),1,`${q.name}に渡す1枚を選ぶ`)),b=this.out(q,await this.pick(q,this.mov(q),1,`${p.name}に渡す1枚を選ぶ`));p.hand.push(...b);q.hand.push(...a);
  await this.ui.say(`${p.name}と${q.name}が1枚ずつ交換した`,this.only([...a,...b],p,q),p);await this.pairs()},
 async prank(p){let a,b;if(this.ps.length===2)[a,b]=this.ps;else if(p.cpu){const s=this.shuf([...this.ps]).sort((x,y)=>y.hand.length-x.hand.length);a=s[0];b=s[0]===p?s[1]:p;if(a===p)a=s[2]}
  else{a=await this.target(p,'手札を交換する1人目は？',this.from(p));b=await this.target(p,'2人目は？',this.from(p).filter(q=>q!==a))}
  const x=this.out(a,this.mov(a)),y=this.out(b,this.mov(b));a.hand.push(...y);b.hand.push(...x);await this.ui.say(`${a.name}と${b.name}の手札が入れかわった`,[],a);await this.pairs()},
 async fairy(p,ps){if(ps.length<2)return;const o=[];for(const q of ps)o.push(this.out(q,await this.pick(q,this.mov(q),1,'となりの人に渡す1枚を選ぶ')));
  ps.forEach((q,i)=>ps[(i+1)%ps.length].hand.push(...o[i]));await this.ui.say('宝が1枚ずつ、となりの人へ移った');await this.pairs()},
 async tavern(p,ps){const m=Math.min(...ps.map(q=>q.hand.length)),w=this.shuf(ps.filter(q=>q.hand.length===m))[0];for(const q of ps)if(q!==w)await this.give(q,w,await this.pick(q,this.mov(q),1,`${w.name}に渡す1枚を選ぶ`))},
 async lucky(p){this.fx.push({k:'lucky',p,left:2});this.ui.update()},
 async unlucky(p){this.fx.push({k:'unlucky',p,left:2});this.ui.update()},
 async bounty(p,ps){for(const q of ps)await this.draw(q)},
 async rich(){const q=this.ps.find(q=>q.hand.some(c=>c.k==='fake'));if(!q)return this.ui.say('小石を持つ人はいなかった');this.out(q,q.hand.filter(c=>c.k==='fake'));await this.ui.say(`${q.name}の小石が宝に化ける！`,[],q);await this.draw(q,3)},
 async cure(){let n=0;for(const q of this.ps){const c=q.hand.filter(c=>c.k==='curse'||c.k==='orb');if(c.length){n++;this.out(q,c);await this.ui.say(`${q.name}の呪いが解けた`,c,q)}}if(!n)await this.ui.say('呪われた人はいなかった')}};
Game.prototype.items={
 async compass(p){const d=p.cpu?3:await this.ui.face(p);await this.act(p,d,true)},
 async book(p){const two=this.deck.splice(-2),[c]=await this.pick(p,two,1,'もらう1枚を選ぶ',true);this.deck.push(...two.filter(x=>x!==c));this.shuf(this.deck);p.hand.push(c);await this.ui.gain(p,c);await this.pairs();this.empty()},
 async incense(p){const q=await this.target(p,'だれをまどわせる？');q.next.skip=true;await this.ui.say(`${q.name}は次の番、動けない`,[],q)},
 async clock(p){for(let i=2;i>0;i--){await this.ui.say(`${p.name}の追加行動 あと${i}回`);await this.step(p,{pass:true})}},
 async scale(p){const o=this.from(p),n=o.map(q=>this.mov(q).length);for(const q of o)this.deck.push(...this.out(q,this.mov(q)));this.shuf(this.deck);
  o.forEach((q,i)=>{if(n[i])q.hand.push(...this.deck.splice(-n[i]))});await this.ui.say('全員の手札が配り直された');await this.pairs();this.empty()},
 async wand(p){const[c]=await this.pick(p,this.lost.filter(c=>c.gem),1,'拾う宝石を1枚選ぶ',true);if(!c)return;this.lost=this.lost.filter(x=>x!==c);p.hand.push(c);await this.ui.say(`${p.name}が捨て場から宝石を拾った`,[c],p);await this.pairs()},
 async courier(p){const[c]=await this.pick(p,this.mov(p),1,'あずける1枚を選ぶ',true);if(!c)return;p.stash.push(...this.out(p,[c]));await this.ui.say(`${p.name}が宝を1枚あずけた`,this.only([c],p),p)},
 async whisper(p){const q=await this.target(p,'だれにささやく？');q.whisper=true;await this.ui.say(`${q.name}の次の出目は、1か6になる`,[],q)},
 async star(p){const q=await this.target(p,'だれと勝負する？'),a=await this.dice(p,p.name+'が振る'),b=await this.dice(q,q.name+'が振る');if(a===b)return this.ui.say('引き分け。何も起こらない');const[w,l]=a>b?[p,q]:[q,p];await this.give(l,w,this.rand(l))},
 async cup(p){const d=await this.act(p,0,true);await this.ui.say('杯の力で、もう1回');await this.result(p,d,true)},
 async bell(p){const c=p.cpu?this.shuf([...this.evLost]).sort((a,b)=>a.bad-b.bad)[0]:await this.ui.pickEvent(p,this.evLost);if(c)await this.fire(p,c)},
 async lens(p){const q=await this.target(p,'だれの手札を見る？');if(!p.cpu)await this.ui.look(p,q)},
 async ring(p,c){const q=await this.target(p,'だれに押しつける？');q.hand.push(c);await this.ui.say(`${q.name}が「${c.name}」を押しつけられた`,[c],q)},
 async fan(p){const q=await this.target(p,'だれの魔道具をはたき落とす？');await this.drop(q,this.rand(q,1,c=>c.item),'魔道具を')},
 async mask(p){const q=await this.target(p,'だれの魔道具を食べる？'),c=q.hand.filter(c=>c.item);if(c.length<3)return this.ui.say(`${q.name}の魔道具は3枚もなかった`);await this.drop(q,await this.pick(q,c,3,'捨てる魔道具を3枚選ぶ'),'魔道具を')},
 async drop(p){await this.draw(p,2)},
 async chain(){this.chain=true;await this.ui.say('次にサイコロで行動する人は、魔物の道づれになる')}};
if(typeof module!=='undefined')module.exports={Game,EASY,ITEMS,MONS,EVENTS,GEMS};
