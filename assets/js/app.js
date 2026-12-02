'use strict';
/* 5. 実行部：保存・音・判定演出・ゲーム進行 ------------------------------ */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pad=(n,l)=>String(n).padStart(l,'0');
const stLabel=s=>STJP[s]||s;
const licJP=s=>({'Public domain':'パブリックドメイン','No restrictions':'制限なし'}[s]||String(s||'').replace('Public domain','パブリックドメイン'));
const MODEJP={NORMAL:'通常審査',ENDLESS:'エンドレス審査',TRAINING:'研修モード'};
const KEY='atf-legal-or-illegal.v2';
const DB={set:{sound:true,rf:false,skip:false,rules:'current'},best:{},log:[],last:null,bag:[],la:{}};
(function(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');
  if(s){Object.assign(DB.set,s.set||{});DB.best=s.best||{};DB.log=s.log||[];DB.last=s.last||null;DB.bag=Array.isArray(s.bag)?s.bag:[];DB.la=s.la||{}}
  else if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)DB.set.rf=true}catch(e){}})();
if(!RULESETS[DB.set.rules])DB.set.rules='current';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
const RULES=()=>RULESETS[DB.set.rules];
const judge=q=>{const k='_'+DB.set.rules;return q[k]||(q[k]=classify(q.f,RULES()))};
const GID=q=>q.img||q.id,QBY=Object.fromEntries(QUESTIONS.map(q=>[q.id,q]));
// データ自己テスト：全問題が全ルールセットで期待どおりの答えになり、画像と出典が登録されていること。
const SELFTEST=(()=>{let ok=0;const bad=[];for(const k in RULESETS)for(const q of QUESTIONS){const j=classify(q.f,RULESETS[k]),es=k==='classic'&&q.xc?q.xc:q.x[1];
  if(j.cat===q.x[0]&&j.status===es&&IMAGES[GID(q)]&&j.refs.concat(q.r||[]).every(r=>CITES[r]))ok++;else bad.push(k+':'+q.id+' → '+j.cat+'/'+j.status)}
  if(bad.length)console.warn('自己テスト失敗',bad);return{ok,total:ok+bad.length,bad}})();

/* ---- 音：SOUND_FILES に登録があれば外部ファイル、無ければ WebAudio シンセ、それも無理なら無音 ---- */
const Snd={ctx:null,out:null,live:[],aud:[],bad:{},
  ensure(){if(!this.ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
      try{this.ctx=new A();this.out=this.ctx.createGain();this.out.gain.value=.5;this.out.connect(this.ctx.destination)}catch(e){this.ctx=null;return null}}
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return this.ctx},
  keep(n){this.live.push(n);n.onended=()=>{const i=this.live.indexOf(n);if(i>=0)this.live.splice(i,1)}},
  tone(type,f0,f1,at,dur,g){const c=this.ctx,o=c.createOscillator(),v=c.createGain(),t=c.currentTime+at;o.type=type;o.frequency.setValueAtTime(f0,t);
    if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(v);v.connect(this.out);o.start(t);o.stop(t+dur+.05);this.keep(o)},
  noise(at,dur,g,lp){const c=this.ctx,n=Math.max(1,c.sampleRate*dur|0),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain(),t=c.currentTime+at;s.buffer=b;f.type='lowpass';f.frequency.value=lp;
    v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(v);v.connect(this.out);s.start(t);this.keep(s)},
  stopAll(){this.live.splice(0).forEach(n=>{try{n.onended=null;n.stop()}catch(e){}});this.aud.splice(0).forEach(a=>{try{a.pause()}catch(e){}})},
  synth(name){if(!this.ensure())return;try{SYN[name]&&SYN[name](this)}catch(e){}},
  play(name){if(!DB.set.sound)return;const src=SOUND_FILES[name];
    if(src&&!this.bad[name]){try{const a=new Audio(src),fb=()=>{if(!this.bad[name]){this.bad[name]=1;this.synth(name)}};a.volume=.8;a.onerror=fb;const p=a.play();if(p&&p.catch)p.catch(fb);this.aud.push(a);return}catch(e){this.bad[name]=1}}
    this.synth(name)}
};
const SYN={
  ui:s=>s.tone('square',740,740,0,.05,.07),
  select:s=>{s.tone('square',620,620,0,.05,.07);s.tone('square',930,930,.05,.07,.07)},
  stamp:s=>{s.noise(0,.22,.8,700);s.tone('sine',150,38,0,.3,.9)},
  scan:s=>{for(let i=0;i<7;i++)s.tone('sine',640+i*170,700+i*170,i*.085,.08,.11)},
  ok:s=>[523,659,784,1047].forEach((f,i)=>s.tone('triangle',f,f,i*.09,.24,.2)),
  wrong:s=>{s.tone('sawtooth',220,70,0,.5,.28);s.tone('square',110,55,0,.5,.14)},
  alarm:s=>{for(let i=0;i<4;i++)s.tone('square',i%2?660:880,i%2?660:880,i*.17,.15,.12)},
  siren:s=>{for(let i=0;i<4;i++){s.tone('sawtooth',520,1250,i*.9,.45,.12);s.tone('sawtooth',1250,520,i*.9+.45,.45,.12)}},
  knock:s=>[0,.17,.34].forEach(t=>{s.noise(t,.09,.95,260);s.tone('sine',115,60,t,.12,.95)}),
  crash:s=>{s.noise(0,.55,1,1800);s.noise(.05,.8,.8,300);s.tone('sine',90,28,0,.6,1);s.tone('sawtooth',300,60,.02,.35,.3)}
};

/* ---- 判定演出（CSSクラス＋非同期タイムライン。すべての待機は「スキップ」で中断できる）---- */
const FX={el:$('#fx'),mid:$('#fxMid'),dead:false,w:[],
  sleep(ms){return new Promise(r=>{if(this.dead)return r();const t=setTimeout(r,ms);this.w.push(()=>{clearTimeout(t);r()})})},
  skip(){if(this.el.hidden)return;this.dead=true;this.w.splice(0).forEach(f=>f());Snd.stopAll()},
  cls(){if(!this.dead)this.el.className=[].join.call(arguments,' ')},
  add(c){this.dead||this.el.classList.add(c)},
  clear(){this.mid.innerHTML=''},
  put(tag,cls,html){if(this.dead)return null;const e=document.createElement(tag);e.className=cls;e.innerHTML=html;this.mid.appendChild(e);return e},
  agent(cls){if(this.dead)return null;const e=document.createElement('img');e.className='agent '+cls;e.src=AGENT;e.alt='ATFの帽子をかぶった捜査官のイラスト';this.el.appendChild(e);this.ag.push(e);return e},
  ag:[],
  over(cls,html){if(this.dead)return null;const e=document.createElement('div');e.className=cls;e.innerHTML=html;this.el.appendChild(e);this.ag.push(e);return e},
  shake(){if(this.dead)return;[$('#app'),this.mid].forEach(x=>{x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake')})},
  stamp(txt,sm){const e=this.put('div','stamp'+(sm?' sm':''),txt);if(!e)return;void e.offsetWidth;e.classList.add('in');this.snd('stamp');this.shake()},
  line(txt,c){if(this.dead)return;const l=this.mid.querySelector('.lines:last-child')||this.put('div','lines','');const p=document.createElement('p');p.className=c||'';p.textContent=txt;l.appendChild(p)},
  snd(n){this.dead||Snd.play(n)},
  top(t){$('#fxTop').textContent=t},
  async run(fn){this.dead=false;this.w=[];this.clear();this.top('');this.el.className='';this.el.hidden=false;document.body.style.overflow='hidden';
    try{await fn()}finally{this.el.hidden=true;this.el.className='';this.clear();this.ag.splice(0).forEach(e=>e.remove());document.body.style.overflow='';$('#app').classList.remove('shake');if(this.dead)Snd.stopAll()}}
};
$('#fxBar').textContent='⚠ 連邦銃器法違反 ⚠ 無許可の構成を検出 ⚠ これはパロディです '.repeat(8);
async function fxWrong(j){FX.cls('t-wrong','glow');FX.stamp('不正解',1);FX.snd('wrong');await FX.sleep(650);
  FX.line('正解','s');FX.line((j.cat?CATNAME[j.cat]:'カテゴリ不問')+'  ／  '+stLabel(j.status),'c');await FX.sleep(1600);FX.clear()}
async function fxLegal(ok,pts){FX.cls('t-legal','scan','glow');FX.snd('scan');await FX.sleep(700);FX.stamp('合法');await FX.sleep(520);
  FX.line('問題なし','c');await FX.sleep(320);FX.line('連邦法に適合','c');await FX.sleep(300);
  if(ok){FX.snd('ok');FX.line('審査完了  +'+pts+'点','s')}else FX.line('この構成にNFA品目は含まれません','s');await FX.sleep(1200)}
async function fxRestricted(j){FX.cls('t-restricted','pulse');FX.snd('alarm');await FX.sleep(380);FX.stamp('規制対象',1);await FX.sleep(650);
  FX.line('NFA品目を確認','w');FX.snd('alarm');await FX.sleep(700);FX.line('追加の確認が必要です','w');FX.agent('peek');await FX.sleep(600);
  FX.line(j.nfa.join('  ＋  '),'s');await FX.sleep(1700)}
async function fxProhibited(){
  /* 第1段階：検出 */ FX.cls('t-prohibited','black');await FX.sleep(340);FX.cls('t-prohibited','flash');FX.snd('siren');await FX.sleep(380);FX.stamp('違法');await FX.sleep(1400);
  /* 第2段階：警告 */ FX.add('bar');for(const s of['無許可の構成を検出','連邦銃器法違反','ATFに通報中…']){FX.line(s,'c');FX.snd('alarm');await FX.sleep(820)}await FX.sleep(250);
  /* 第3段階：到着 */ FX.clear();FX.cls('t-prohibited','police','bar');FX.snd('siren');
  const door=FX.put('div','door','<div class="dpanel"><i></i></div>');FX.line('ATFが到着しました');await FX.sleep(900);
  for(let i=0;i<2;i++){FX.snd('knock');FX.shake();if(door){door.classList.remove('hit');void door.offsetWidth;door.classList.add('hit')}FX.put('div','don d'+i,'ドンドンドン！');await FX.sleep(720)}
  FX.put('div','knock','ATFだ！ 開けろ！');FX.snd('stamp');FX.shake();await FX.sleep(1100);
  /* 第4段階：突入 */ if(FX.dead)return;FX.snd('crash');FX.add('breach');FX.shake();if(door)door.classList.add('open');await FX.sleep(260);
  FX.agent('burst');FX.snd('siren');await FX.sleep(420);FX.agent('side l');await FX.sleep(160);FX.agent('side r');FX.shake();await FX.sleep(380);
  FX.clear();FX.over('bubble','ATFだ！<br>そのまま動くな！！');FX.snd('stamp');FX.shake();await FX.sleep(2600)}
async function fxInsuff(j){FX.cls('t-insuff','scan','glow');FX.snd('scan');await FX.sleep(900);FX.snd('scan');await FX.sleep(450);FX.stamp('情報不足',1);await FX.sleep(700);
  FX.line('見た目だけでは判定できません','c');await FX.sleep(550);j.missing.slice(0,3).forEach(m=>FX.line('不足：'+m,'s'));await FX.sleep(2200)}
// 順序が重要：正誤の判定はこれを呼ぶ「前」に済ませる。演出は常に「正しい」法的地位に対応するものを再生する。
async function playFx(ok,j,pts){
  if(DB.set.skip){Snd.play(ok?'ok':'wrong');return}
  await FX.run(async()=>{
    if(!ok){await fxWrong(j);if(FX.dead)return;FX.top('✘ 不正解 — 実際の法的地位：')}else FX.top('✔ 正解  +'+pts+'点');
    await({LEGAL:()=>fxLegal(ok,pts),RESTRICTED:()=>fxRestricted(j),PROHIBITED:fxProhibited,INSUFFICIENT:()=>fxInsuff(j)})[j.status]()})}

/* ---- ゲーム ---- */
const G={mode:'NORMAL',phase:'menu',hist:[]};
const PLACEHOLDER='<svg viewBox="0 0 300 120" fill="none" stroke="currentColor" stroke-width="3"><path d="M8 44h196l8-12h56v20h24v14h-24v8H150l-10 14h-34l6-14H70l-14 38H24l12-38H8z"/></svg><b>画像を表示できません</b><span>調書の情報から回答してください（IMAGE_OVERRIDES に画像URLを登録できます）</span>';
const STK={none:'なし',fixed:'固定式',fold:'折りたたみ式',adj:'伸縮式',det:'着脱式（装着済み）',brace:'なし（スタビライジング・ブレースを装着）'};
const BUILD={handgun:'拳銃として製造',shoulder:'肩撃ち式の長物として製造',pgo:'ピストルグリップのみ（ストックを付けたことがない）',launcher:'ランチャー',parts:'部品のみ',non:'—',receiver:'レシーバー単体',mounted:'架台・砲架に搭載',disg:'偽装型の発射装置'};
function show(id){['sStart','sGame','sEnd','sScan'].forEach(s=>$('#'+s).hidden=s!==id);window.scrollTo(0,0)}
// 出題のたびに、その問題に登録された写真（alts）から1枚をランダムに選ぶ。直前と同じ写真は避ける。
function pickAlt(q){const g=GID(q),al=(IMAGES[g]||{}).alts||[];if(!al.length)return null;let k=Math.random()*al.length|0;
  if(al.length>1&&k===DB.la[g])k=(k+1+(Math.random()*(al.length-1)|0))%al.length;DB.la[g]=k;return al[k]}
const altUrls=(q,a)=>[IMAGE_OVERRIDES[q.id]].concat(a?a.urls:[]).filter(Boolean);
let imgTok=0;
function loadImg(q,a){const img=$('#gImg'),ph=$('#gPh'),urls=altUrls(q,a),tok=++imgTok;let k=0,timer;
  img.style.visibility='hidden';ph.hidden=false;ph.innerHTML='<span>画像を取得中…</span>';
  const fail=()=>{if(tok!==imgTok)return;clearTimeout(timer);k++;next()};
  const next=()=>{if(k>=urls.length){img.onload=img.onerror=null;img.removeAttribute('src');ph.innerHTML=PLACEHOLDER;return}
    timer=setTimeout(fail,12000);img.onload=()=>{if(tok!==imgTok)return;clearTimeout(timer);img.style.visibility='visible';ph.hidden=true};img.onerror=fail;img.src=urls[k]};
  next()}
function caseRows(f){const v=(x,fn,u)=>x===undefined?'—':x===null?[u||'不明']:fn(x),att=[],nf=f.d==='non';
  if(f.vfg)att.push('バーティカルフォアグリップ');if(f.sup)att.push('サプレッサー');if(f.bump)att.push('バンプファイア・ストック');if(f.lch&&f.d!=='launcher')att.push((f.lch.mm?f.lch.mm+'mm ':'')+'アンダーバレル・ランチャー');
  const build=f.hist===null?['不明']:f.o||BUILD[f.d];
  return[['製造形態',build],['銃腔／口径',f.bore?(f.bore==='s'?'滑腔':'ライフリング')+' · '+f.cal+(f.bd?' · 銃腔径 '+f.bd+'インチ':''):f.cal||'—'],
    ['銃身長',v(f.bl,x=>x+'インチ','未計測')],['全長',v(f.oal,x=>x+'インチ'+(/fold|adj|det/.test(f.stk)?'（ストック展開時）':''))],
    ['ショルダーストック',f.stk===null?['未確認']:f.stk?STK[f.stk]:'—'],['発射機構',f.a===null?['未確認']:f.a||'—'],['その他の装着品',att.join('、')||'なし'],
    ['製造年',v(f.made,x=>x+'年')],['NFRTR登録',f.nfrtr==='reg'?'登録あり':f.nfrtr==='none'?'記録なし':nf?'—':['未照会']]].concat(f.note?[['備考',f.note]]:[])}
/* 出題の「袋」：全問題をシャッフルして袋に入れ、上から引く。袋はブラウザに保存されるので、
   モードやプレイ回をまたいでも、全部の写真を一巡するまで同じ問題は出ない。空になったら混ぜ直す。 */
function refill(avoid){DB.bag=DB.bag.concat(shuffle(QUESTIONS.map(q=>q.id).filter(id=>!DB.bag.includes(id)&&!avoid.includes(id))))}
function draw(n,used,ex){const CAP={LEGAL:5,RESTRICTED:4,PROHIBITED:4,INSUFFICIENT:2},cnt={},out=[];DB.bag=DB.bag.filter(id=>QBY[id]);
  // pass 0: 袋の中から偏りを抑えて引く → pass 1: 偏り制限なしで袋を使い切る → pass 2: 袋が尽きたときだけ混ぜ直して補充
  for(let pass=0;pass<3&&out.length<n;pass++){if(pass===2)refill(out.map(q=>q.id));
    for(let i=0;i<DB.bag.length&&out.length<n;){const q=QBY[DB.bag[i]],s=judge(q).status,g=GID(q);
      if(used.has(g)||(ex&&ex.has(q.id))||(n>1&&pass!==1&&(cnt[s]||0)>=CAP[s])){i++;continue}          // 同じ写真の別問題・偏りすぎは後回し（袋には残る）
      used.add(g);cnt[s]=(cnt[s]||0)+1;out.push(q);DB.bag.splice(i,1)}}
  save();return out}
function more(){if(G.mode==='NORMAL'||G.deck.length>=G.total)return;
  const used=new Set(G.deck.slice(G.mode==='ENDLESS'?-8:-4).map(GID)),ex=G.mode==='TRAINING'?new Set(G.deck.map(q=>q.id)):null;
  let d=draw(1,used,ex);if(!d.length)d=draw(1,new Set(G.deck.slice(-1).map(GID)),ex);if(d.length)G.deck.push(d[0])}
function start(mode){Snd.ensure();Object.assign(G,{mode,used:new Set(),deck:[],i:0,n:0,score:0,streak:0,maxStreak:0,hist:[],over:false,
  total:mode==='NORMAL'?10:mode==='TRAINING'?QUESTIONS.length:Infinity});
  if(mode==='NORMAL'){G.deck=shuffle(draw(10,G.used));G.total=G.deck.length}else more();
  document.body.classList.add('ingame');$('#hSv').textContent='スコア 0000';show('sGame');renderQ()}
function hud(){const t=G.total===Infinity?'∞':pad(G.total,2);$('#hQ').textContent='第'+pad(G.n+1,2)+'問／'+t;$('#hMode').textContent=MODEJP[G.mode];
  $('#hCombo').textContent=G.streak>1?'コンボ ×'+G.streak:'';$('#crumbQ').textContent=MODEJP[G.mode]+' 第'+(G.n+1)+'問'}
function renderQ(){const q=G.q=G.deck[G.i],a=G.alt=pickAlt(q);G.pick={cat:null,st:null};G.phase='ask';more();save();
  $('#gReveal').hidden=true;$('#gReveal').innerHTML='';$('#gControls').hidden=false;$('#gPlate').hidden=true;
  $('#gTag').textContent='証拠品 No.'+((Math.random()*9000|0)+1000)+' ・ 未分類';
  loadImg(q,a);$('#gCase').innerHTML=caseRows(q.f).map(r=>'<div><dt>'+r[0]+'</dt><dd'+(Array.isArray(r[1])?' class="unk">'+esc(r[1][0]):'>'+esc(r[1]))+'</dd></div>').join('');
  $$('#gCats button,#gStats button').forEach(b=>{b.setAttribute('aria-pressed','false');b.disabled=false});$('#bAnswer').disabled=true;hud();
  $('#gCredit').textContent=a?'写真：'+a.author+' ・ '+licJP(a.license)+(a.note?' ・ '+a.note:'')+'（出典リンクは回答後に表示）':'';
  const nx=G.deck[G.i+1],na=nx&&((IMAGES[GID(nx)]||{}).alts||[])[0];if(na&&!/^data:/.test(na.urls[0])){const p=new Image();p.referrerPolicy='no-referrer';p.src=na.urls[0]}window.scrollTo(0,0)}
function pick(kind,val){if(G.phase!=='ask')return;G.pick[kind]=val;Snd.play('select');
  $$(kind==='cat'?'#gCats button':'#gStats button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c||b.dataset.s)===val)));
  $('#bAnswer').disabled=!(G.pick.cat&&G.pick.st)}
function countUp(a,b){const t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/650);$('#hSv').textContent='スコア '+pad(Math.round(a+(b-a)*k),4);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
async function submit(){if(G.phase!=='ask'||!G.pick.cat||!G.pick.st)return;G.phase='fx';
  $$('#gCats button,#gStats button').forEach(b=>b.disabled=true);$('#bAnswer').disabled=true;
  // 1) 先に判定し …
  const q=G.q,j=judge(q),catOK=j.cat==null||j.cat===G.pick.cat||(q.alt||[]).includes(G.pick.cat),stOK=j.status===G.pick.st,ok=catOK&&stOK;
  let pts=0,bonus=0;if(ok){G.streak++;G.maxStreak=Math.max(G.maxStreak,G.streak);bonus=Math.min(100,20*(G.streak-1));pts=100+bonus}else{G.streak=0;if(G.mode==='ENDLESS')G.over=true}
  G.hist.push({id:q.id,n:q.n,pc:G.pick.cat,ps:G.pick.st,cc:j.cat,cs:j.status,ok,pts});save();
  // 2) … その後で、正しい法的地位に対応する演出を再生する
  await playFx(ok,j,pts);
  const from=G.score;G.score+=pts;countUp(from,G.score);hud();
  reveal(q,j,ok,catOK,stOK,pts,bonus)}
const refLi=id=>{const c=CITES[id];return c?'<li><a href="'+esc(c.u)+'" target="_blank" rel="noopener">'+esc(c.t)+'</a><br><small>'+esc(c.u)+' — 確認日 '+c.v+(c.p?' ・ 一部のみ確認：'+esc(c.p):'')+'</small></li>':''};
const credit=a=>'写真：'+esc(a.author)+' ・ '+(a.licenseUrl?'<a href="'+esc(a.licenseUrl)+'" target="_blank" rel="noopener">'+esc(licJP(a.license))+'</a>':esc(licJP(a.license)))+' ・ <a href="'+esc(a.page)+'" target="_blank" rel="noopener">'+esc(a.file)+'</a> ・ Wikimedia Commons ・ '+esc(a.note||'リサイズのみ（それ以外は無加工）');
const lastQ=()=>G.n+1>=G.total;
function reveal(q,j,ok,catOK,stOK,pts,bonus){G.phase='reveal';const last=lastQ(),open=G.mode==='TRAINING'?' open':'';
  const chip=s=>'<span class="chip '+s+'">'+stLabel(s)+'</span>',cn=c=>c?CATNAME[c]:'判定不能（どのカテゴリでも正解）',mk=(b,t)=>'<span class="'+(b?'ok':'ng')+'">'+(b?'✔ ':'✘ ')+esc(t)+'</span>';
  $('#gControls').hidden=true;$('#gPlate').textContent=q.n;$('#gPlate').hidden=false;
  if(G.alt)$('#gCredit').innerHTML=credit(G.alt);
  const rows=[['銃器名',esc(q.n)],['製造者',esc(q.mk)],['基本型',esc(q.bt)],['カテゴリ（ステップ1）',esc(cn(j.cat))],['装着部品・カスタム',esc(q.pa.length?q.pa.join('、'):'なし')],
    ['連邦法上の分類',esc(j.cls)+(j.nfa.length?'<br><small>この構成に含まれるNFA品目：'+esc(j.nfa.join(' ＋ '))+'</small>':'')],['法的地位（ステップ2）',chip(j.status)+' <small>ルール '+esc(RULES().id)+' ・ 確認日 '+VERIFIED+'</small>']];
  let h='<div class="alert '+(ok?'ok':'ng')+'"><b>'+(ok?'✔ 正解':'✘ 不正解')+'</b><span>'+(ok?'+'+pts+'点'+(bonus?'（基本100 ＋ コンボボーナス'+bonus+'・連続×'+G.streak+'）':''):'+0点 ・ コンボ終了'+(G.over?' ・ エンドレス審査はここで終了':''))+'</span></div>'
   +'<div class="cmp"><div><small>あなたの回答</small>'+mk(catOK,CATNAME[G.pick.cat])+' &nbsp; '+mk(stOK,stLabel(G.pick.st))+'</div><div><small>正解</small>'+esc(cn(j.cat))+' &nbsp; '+chip(j.status)+'</div></div>'
   +'<div class="scroll"><table class="rec">'+rows.map(r=>'<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>').join('')+'</table></div>';
  if(j.status==='INSUFFICIENT')h+='<div class="box I"><h4>情報不足 — 判定に足りない事実</h4><ul>'+j.missing.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>見た目だけでは判定できません。これらの事実が分かるまで、合法・規制対象・禁止のいずれとも決められません。</div>';
  h+='<div class="box"><h4>解説</h4>'+esc(q.jp)+'</div>';
  if(j.conds.length)h+='<div class="box '+j.status[0]+'"><h4>法的条件（ルール '+esc(RULES().id)+'）</h4><ul>'+j.conds.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></div>';
  const refs=j.refs.concat((q.r||[]).filter(r=>!j.refs.includes(r)));
  h+='<details'+open+'><summary>判定の過程 — ルールエンジンがこの結論に至った手順</summary><div><ol>'+j.trace.map(x=>'<li>'+esc(x[0])+'</li>').join('')+'</ol></div></details>'
   +'<details'+open+'><summary>出典（'+refs.length+'件）— URL・確認日</summary><div><ol class="refs">'+refs.map(refLi).join('')+'</ol></div></details>'
   +'<button class="big" id="bNext">'+(G.over||last?'結果を見る':'次の問題へ')+'</button>';
  const r=$('#gReveal');r.innerHTML=h;r.hidden=false;$('#bNext').onclick=()=>{Snd.play('ui');next()};
  if(window.innerWidth<780)r.scrollIntoView({behavior:DB.set.rf?'auto':'smooth',block:'start'})}
function next(){if(G.phase!=='reveal')return;if(G.over||lastQ()||!G.deck[G.i+1])return finish();G.i++;G.n++;renderQ()}
const histTable=(H,cn)=>'<table><tr><th>#</th><th>銃器</th><th>あなたの回答</th><th>正解</th><th>点</th></tr>'+H.map((h,i)=>'<tr><td>'+pad(i+1,2)+'</td><td>'+esc(h.n)+'</td><td class="'+(h.ok?'ok':'ng')+'">'+(h.ok?'✔ ':'✘ ')+esc(cn(h.pc))+'／'+stLabel(h.ps)+'</td><td>'+esc(cn(h.cc))+'／'+stLabel(h.cs)+'</td><td>'+h.pts+'</td></tr>').join('')+'</table>';
const cnS=c=>c?CATNAME[c]:'不問';
function finish(){const n=G.hist.length,c=G.hist.filter(h=>h.ok).length,acc=n?Math.round(c/n*100):0,b=DB.best[G.mode];G.phase='end';imgTok++;
  document.body.classList.remove('ingame');if(!n){renderStart();return show('sStart')}
  const rec={mode:G.mode,score:G.score,acc,c,n,combo:G.maxStreak,date:(d=>d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2)+' '+pad(d.getHours(),2)+':'+pad(d.getMinutes(),2))(new Date()),rules:RULES().id};
  const isBest=!b||G.score>b.score;if(isBest)DB.best[G.mode]=rec;DB.log.unshift(rec);DB.log=DB.log.slice(0,8);DB.last={rec,hist:G.hist};save();
  const rank=acc>=90?'NFA審査官（SOT／クラス3 相当）':acc>=70?'FFLコンプライアンス担当':acc>=50?'射撃場の常連':acc>=30?'自称・銃砲店カウンターの専門家':'「相当な理由」あり（要注意人物）';
  $('#sEnd').innerHTML='<nav class="crumb">ホーム › 火器 › 分類審査 › <b>審査結果</b></nav><h1>審査結果 — '+MODEJP[G.mode]+(G.mode==='ENDLESS'?'（第'+n+'問で終了）':'')+'</h1>'
   +'<div class="score"><div><b>'+pad(G.score,4)+'</b><small>最終スコア'+(isBest&&G.score>0?' ・ 自己ベスト更新':'')+'</small></div><div><b>'+acc+'%</b><small>正答率</small></div><div><b>'+c+'／'+n+'</b><small>正解数／出題数</small></div><div><b>×'+G.maxStreak+'</b><small>最大コンボ</small></div></div>'
   +'<div class="alert info"><b>認定ランク</b><span>'+rank+'</span></div>'
   +'<h2>回答履歴</h2><div class="panel scroll">'+histTable(G.hist,cnS)+'</div>'
   +'<div class="two"><button class="big" id="bAgain">もう一度（別の問題で）</button><button class="big alt" id="bMenu">ホームへ戻る</button></div>';
  $('#bAgain').onclick=()=>{Snd.play('ui');start(G.mode)};$('#bMenu').onclick=()=>{Snd.play('ui');renderStart();show('sStart')};renderStart();show('sEnd')}

/* ---- メニュー・設定・クレジット ---- */
function recHTML(){const row=r=>'<td>'+pad(r.score,4)+'</td><td>'+r.acc+'%</td><td>'+r.c+'/'+r.n+'</td><td>×'+r.combo+'</td><td>'+esc(r.date)+'</td>';
  return'<table><tr><th>自己ベスト</th><th>スコア</th><th>正答率</th><th>正解</th><th>コンボ</th><th>日時</th></tr>'+['NORMAL','ENDLESS','TRAINING'].map(m=>'<tr><td>'+MODEJP[m]+'</td>'+(DB.best[m]?row(DB.best[m]):'<td colspan="5">—</td>')+'</tr>').join('')
    +'<tr><th>最近の記録</th><th colspan="5"></th></tr>'+(DB.log.length?DB.log.slice(0,5).map(r=>'<tr><td>'+MODEJP[r.mode]+'</td>'+row(r)+'</tr>').join(''):'<tr><td colspan="6">まだ記録がありません。</td></tr>')+'</table>'
    +'<p class="note">未出題の問題：あと '+DB.bag.filter(id=>QBY[id]).length+' 問（全'+QUESTIONS.length+'問を一巡するまで同じ問題は出ません）'+(DB.last?' ・ <a href="#" data-a="last">前回の回答履歴を見る</a>':'')+' ・ <a href="#" data-a="wipe">記録と出題順をすべて消去</a></p>'}
function recBind(root){root.querySelectorAll('[data-a]').forEach(a=>a.onclick=e=>{e.preventDefault();
  if(a.dataset.a==='last')modal('<h3>前回の審査 — '+esc(MODEJP[DB.last.rec.mode])+' ・ '+esc(DB.last.rec.date)+'</h3><div class="scroll">'+histTable(DB.last.hist,cnS)+'</div>');
  else{DB.best={};DB.log=[];DB.last=null;DB.bag=[];DB.la={};save();renderStart();if(!$('#modal').hidden)records()}})}
function renderStart(){if(G.phase!=='end'&&G.phase!=='ask'&&G.phase!=='reveal'&&G.phase!=='fx')G.phase='menu';
  $$('[data-act]').forEach(b=>b.classList.toggle('cur',b.dataset.act===G.mode));$('#selMode').value=G.selScan?'SCAN':G.mode;
  $('#oSound').setAttribute('aria-pressed',DB.set.sound);$('#oRf').setAttribute('aria-pressed',DB.set.rf);$('#oSkip').setAttribute('aria-pressed',DB.set.skip);
  $('#bSound').textContent=DB.set.sound?'音：オン':'音：オフ';document.body.classList.toggle('rf',!!DB.set.rf);
  $('#oRules').value=DB.set.rules;$('#ruleNote').innerHTML=RULES().note;$('#hMenu').textContent=MODEJP[G.mode]+(G.mode==='NORMAL'?'（10問）':'');
  $('#records').innerHTML=recHTML();recBind($('#records'))}
function modal(html){$('#modalBody').innerHTML=html;$('#modal').hidden=false;$('#modal').scrollTop=0;recBind($('#modalBody'))}
const howto=()=>modal('<h3>遊び方</h3>'+$('#howBox').innerHTML),records=()=>modal('<h3>記録</h3><div class="scroll">'+recHTML()+'</div>');
function credits(){const lic=m=>m.licenseUrl?'<a href="'+esc(m.licenseUrl)+'" target="_blank" rel="noopener">'+esc(licJP(m.license))+'</a>':esc(licJP(m.license));
  modal('<h3>法令・公的資料の出典（確認日 '+VERIFIED+'）</h3><ol class="refs">'+Object.keys(CITES).map(refLi).join('')+'</ol>'
  +'<h3>画像クレジット（ネタバレ注意：銃の名称が出ます）</h3><p class="note">写真はWikimedia Commonsから、表示のライセンスに基づいて直接読み込んでいます（Wikimedia側でのリサイズのみ）。「再現イメージ」「トリミング」と注記した2点だけは加工してファイルに埋め込んでいます。メーカーの広報写真は、再利用条件を確認できないため使用していません。ATF捜査官のキャラクター画像は、本ゲームの依頼者から提供された画像の背景を透過加工したものです。</p><div class="scroll"><table><tr><th>問題</th><th>ファイル</th><th>作者</th><th>ライセンス</th></tr>'
  +QUESTIONS.filter(q=>!q.img).map(q=>((IMAGES[q.id]||{}).alts||[]).map(m=>'<tr><td>'+esc(q.n)+'</td><td><a href="'+esc(m.page)+'" target="_blank" rel="noopener">'+esc(m.file)+'</a>'+(m.note?'<br><small>'+esc(m.note)+'</small>':'')+'</td><td>'+esc(m.author)+'</td><td>'+lic(m)+'</td></tr>').join('')).join('')+'</table></div>'
  +'<h3>持ち込み鑑定（β）で使うAI</h3><p class="note">写真の外観の推定には、<a href="https://github.com/huggingface/transformers.js" target="_blank" rel="noopener">Transformers.js</a>（Apache-2.0）と ONNX Runtime Web（MIT）、画像認識モデル <a href="https://huggingface.co/'+esc(SCAN_AI.model)+'" target="_blank" rel="noopener">'+esc(SCAN_AI.model)+'</a>（OpenAI CLIP ViT-B/32 のONNX変換。モデルカード記載のライセンスはMIT）を使います。これらは「AIで外観を推定する」を押したときにだけ、jsDelivr と Hugging Face から読み込まれます。写真はブラウザの中だけで処理され、どこにも送信されません。AIは合法・違法を判定しません（判定はルールエンジンが、入力された事実から行います）。</p>')}
// ホームの写真帯（ATF.govのカルーセルへのオマージュ）：登録写真からランダムに表示。
const HERO={list:shuffle(Object.keys(IMAGES).flatMap(k=>IMAGES[k].alts).filter(a=>!/^data:/.test(a.urls[0]))),i:0,
  show(d){if(!this.list.length)return;this.i=(this.i+d+this.list.length)%this.list.length;const a=this.list[this.i],im=$('#heroImg');
    im.onerror=()=>{im.style.visibility='hidden'};im.onload=()=>{im.style.visibility='visible'};im.src=a.urls[0];
    $('#heroCap').innerHTML='写真：'+esc(a.author)+' ・ '+esc(licJP(a.license))+' ・ <a href="'+esc(a.page)+'" target="_blank" rel="noopener">Wikimedia Commons</a>'}};
function act(a){Snd.play('ui');
  if(a==='scan'){if(document.body.classList.contains('ingame')||G.phase==='fx')return;return Scan.open()}
  if(MODEJP[a]){if(document.body.classList.contains('ingame'))return;G.mode=a;renderStart();return start(a)}
  if(a==='how')return howto();if(a==='rec')return records();if(a==='src')return credits();
  if(a==='raid'){if($('#fx').hidden)FX.run(fxProhibited);return}
  if(a==='home'){if(G.phase==='fx')return;if(document.body.classList.contains('ingame'))return finish();G.phase='menu';renderStart();show('sStart')}}
function init(){
  $$('.agentimg').forEach(e=>e.src=AGENT);
  $('#gCats').innerHTML=CATS.map((c,i)=>'<button data-c="'+c[0]+'" aria-pressed="false"><b>'+c[1]+'</b><small>'+c[2]+'</small><kbd>'+(i+1)+'</kbd></button>').join('');
  $('#gStats').innerHTML='<button class="sL" data-s="LEGAL" aria-pressed="false"><b>合法</b><small>NFA品目なし</small><kbd>L</kbd></button><button class="sR" data-s="RESTRICTED" aria-pressed="false"><b>規制対象</b><small>NFAの規制品目</small><kbd>R</kbd></button><button class="sP" data-s="PROHIBITED" aria-pressed="false"><b>禁止</b><small>民間人は所持不可</small><kbd>P</kbd></button><button class="sI" data-s="INSUFFICIENT" aria-pressed="false"><b>情報不足</b><small>これだけでは判定できない</small><kbd>I</kbd></button>';
  $('#oRules').innerHTML=Object.keys(RULESETS).map(k=>'<option value="'+k+'">'+esc(RULESETS[k].label)+'</option>').join('');
  $('#selMode').innerHTML=Object.keys(MODEJP).map(k=>'<option value="'+k+'">'+{NORMAL:'通常審査を受けたい（10問）',ENDLESS:'エンドレス審査に挑みたい（1問ミスで終了）',TRAINING:'研修を受けたい（全問・解説つき）'}[k]+'</option>').join('')+'<option value="SCAN">自分の銃の写真を鑑定してほしい（持ち込み鑑定・β）</option>';
  $('#gCats').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){pick('cat',b.dataset.c);b.blur()}};
  $('#gStats').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){pick('st',b.dataset.s);b.blur()}};
  $('#bAnswer').onclick=submit;$('#fxSkip').onclick=()=>FX.skip();
  $('#selMode').onchange=e=>{G.selScan=e.target.value==='SCAN';if(!G.selScan)G.mode=e.target.value;Snd.play('ui');renderStart()};
  $('#hStart').onclick=()=>{Snd.ensure();Snd.play('ok');start(G.mode)};
  $('#bStart').onclick=()=>{Snd.ensure();if(G.selScan)return act('scan');Snd.play('ok');start(G.mode)};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.preventDefault();act(b.dataset.act)}});
  const tog=k=>()=>{DB.set[k]=!DB.set[k];save();renderStart();Snd.play('ui')};
  $('#oSound').onclick=$('#bSound').onclick=()=>{DB.set.sound=!DB.set.sound;if(!DB.set.sound)Snd.stopAll();save();renderStart();Snd.play('ui')};
  $('#oRf').onclick=tog('rf');$('#oSkip').onclick=tog('skip');
  $('#oRules').onchange=e=>{DB.set.rules=e.target.value;save();renderStart()};
  $('#bClose').onclick=()=>{$('#modal').hidden=true};$('#modal').onclick=e=>{if(e.target.id==='modal')$('#modal').hidden=true};
  $('#bQuit').onclick=()=>{if(G.phase==='fx')return;Snd.play('ui');finish()};
  $('#govBtn').onclick=()=>{const m=$('#govMore');m.hidden=!m.hidden;$('#govBtn').setAttribute('aria-expanded',String(!m.hidden))};
  $('#heroPrev').onclick=()=>HERO.show(-1);$('#heroNext').onclick=()=>HERO.show(1);HERO.show(0);
  setInterval(()=>{if(!$('#sStart').hidden&&!DB.set.rf&&!document.hidden&&$('#modal').hidden)HERO.show(1)},7000);
  document.addEventListener('keydown',e=>{const k=e.key,tag=(document.activeElement||{}).tagName;
    if(!$('#fx').hidden){if(k==='Escape'||k==='Enter'||k===' '){e.preventDefault();FX.skip()}return}
    if(!$('#modal').hidden){if(k==='Escape')$('#modal').hidden=true;return}
    if($('#sGame').hidden||tag==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;
    if(G.phase==='ask'){const n=+k;if(n>=1&&n<=8)pick('cat',CATS[n-1][0]);else{const m={l:'LEGAL',r:'RESTRICTED',p:'PROHIBITED',i:'INSUFFICIENT'}[k.toLowerCase()];if(m)pick('st',m);else if(k==='Enter'&&tag!=='BUTTON')submit()}}
    else if(G.phase==='reveal'&&k==='Enter'&&tag!=='BUTTON'&&tag!=='SUMMARY'&&tag!=='A')next()});
  $('#foot').innerHTML='非公式のパロディ作品です。アルコール・タバコ・火器及び爆発物取締局（ATF）、米国司法省その他いかなる政府機関とも無関係で、承認も受けていません。法的助言ではありません。対象は米国連邦法のみ（確認日 '+VERIFIED+'）。州法・地方条例はより厳しい場合があり、執行方針は変更され得ます。調書のデータはクイズ用の想定であり、写真に写る個体についての事実の主張ではありません。持ち込み鑑定（β）のAIは外観を推定するだけで、写真は端末の外へ送信しません。'
   +'<br>データ自己テスト：'+SELFTEST.ok+'／'+SELFTEST.total+(SELFTEST.bad.length?' — 失敗：'+esc(SELFTEST.bad.join(', ')):' 合格')+' ・ 全'+QUESTIONS.length+'問 ・ 写真'+Object.keys(IMAGES).reduce((s,k)=>s+IMAGES[k].alts.length,0)+'点 ・ ルールセット'+Object.keys(RULESETS).length+'種';
  renderStart()}
init();
