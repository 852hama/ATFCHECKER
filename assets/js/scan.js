'use strict';
/* 6. 持ち込み鑑定 --------------------------------------------------------
   写真 →（任意）AIが外観を推定 → 人が調書（事実）を確認 → classify() が判定。
   ・写真はブラウザの中だけで処理する。送信・保存はしない（ページを閉じれば消える）。
   ・AIが推定するのは「何に見えるか」だけ。合法／違法はAIが決めず、クイズと同じ classify() が、入力された事実から導く。
   ・AIモデル：CLIP ViT-B/32 の画像側（ONNX・8bit量子化・約89MB）を Transformers.js で実行。
     テキスト側の埋め込みはビルド時に計算済み（assets/js/scan-labels.js）なので、利用者がダウンロードするのは画像側だけ。 */
const SCAN_AI={
  lib:'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js',   // 版を固定
  model:'Xenova/clip-vit-base-patch32',
  revision:'6b7c523703ae26e39be4b03774966f8571c7f523',                                           // モデルのコミットを固定
  dtype:'q8',
  localModelPath:'',            // モデルを自分のリポジトリから配信する場合のみ 'models/' などを指定（README参照）。空なら Hugging Face Hub から取得
  labels:'assets/js/scan-labels.js',
  sizeMB:90,
  accuracy:"当サイトの試験（調整に使っていない写真52枚）では、第1候補が合っていたのは約6割、上位3候補に正解が含まれたのは約9割でした。散弾銃とライフルの見分けは特に苦手です。"               // 画面に出す精度の注記（ビルド時に実測値を入れる）
};

/* ---- 6-1. 純粋ロジック（DOM非依存・Nodeでテスト可能）---- */
const ScanLogic=(()=>{
  // [id, グループ, 表示名, 補足]
  const KINDS=[
    ['handgun','銃器','拳銃（ピストル／リボルバー）','片手で撃つ設計で製造されたもの。AR・AK型などの大型ピストルを含む'],
    ['rifle','銃器','ライフル／カービン','肩当てストック付きで製造・ライフリング銃身'],
    ['shotgun','銃器','散弾銃（ショットガン）','肩当てストック付きで製造・滑腔銃身'],
    ['pgo','銃器','ピストルグリップのみの散弾銃系','製造時からストックが無いもの（例：Mossberg 590 Shockwave）'],
    ['mounted','銃器','架台・三脚に載せて使う火器','ガトリング砲、重機関銃など'],
    ['unknown','銃器','銃器だが、製造時の形が分からない','切り詰めや改造の可能性がある場合など'],
    ['receiver','部品・付属品','フレーム／レシーバー単体',''],
    ['mgpart','部品・付属品','機関銃化のための部品','オートシアー、DIAS、Glock用スイッチなど'],
    ['silencer','部品・付属品','サプレッサー（消音器）単体',''],
    ['launcher','特殊なもの','ランチャー・信号銃','37mm／40mm'],
    ['disg','特殊なもの','偽装銃','ペン型・杖型・携帯電話型など'],
    ['toy','銃器ではない物','玩具','NERF、水鉄砲、キャップガンなど'],
    ['airsoft','銃器ではない物','エアソフトガン・モデルガン','火薬の力で弾を発射しないもの'],
    ['antique','銃器ではない物','古式銃','前装式・火打石式・パーカッション式（固定弾薬を使えないもの）']];
  const KIND=Object.fromEntries(KINDS.map(k=>[k[0],k]));
  const FIREARM=['handgun','rifle','shotgun','pgo','unknown'];
  const OPT={
    bore:[['r','ライフリングあり'],['s','滑腔（散弾専用）']],
    stk:[['none','なし'],['fixed','固定ストック'],['fold','折りたたみ・伸縮ストック'],['brace','スタビライジング・ブレース'],['unk','不明（ストックかブレースか分からない）']],
    fire:[['manual','手動（ボルト・ポンプ・レバー・回転式・単発）'],['semi','半自動（1回引くと1発）'],['crank','手回しクランク式'],['auto','自動（フルオート・バースト）'],['unk','不明']],
    lch:[['no','なし'],['37','37mm（信号弾・発煙弾のみ）'],['37ap','37mm（対人用弾薬もある）'],['40','40mm'],['unk','口径不明']],
    nfrtr:[['reg','登録あり'],['none','登録なし'],['unk','不明']]
  };
  const LCH={'37':{mm:37,ap:false},'37ap':{mm:37,ap:true},'40':{mm:40},unk:{mm:null}};
  // 種類ごとに選べる選択肢（矛盾する組み合わせや、エンジンが想定しない組み合わせを出さない）
  function options(field,s){const k=s.kind;let o=OPT[field]||[];
    if(field==='stk'&&(k==='rifle'||k==='shotgun'||k==='pgo'))o=o.filter(x=>x[0]!=='unk');
    if(field==='fire'){
      if(k==='receiver')o=[['semi','通常のレシーバー（半自動・手動用）'],['auto','機関銃のレシーバー（自動射撃用）'],['unk','不明']];
      else if(k!=='mounted')o=o.filter(x=>x[0]!=='crank')}
    if(field==='lch'&&k==='launcher')o=o.filter(x=>x[0]!=='no');
    return o}
  const blank=()=>({kind:'',bore:'r',stk:'unk',fire:'unk',bl:null,oal:null,vfg:false,sup:false,lch:'no',made:null,nfrtr:'unk',cr:false,ns:false,pmf:false,paint:false,pw:false,bump:false});
  // 種類を切り替えたときの既定値。写真から分からない事実（発射機構・寸法・登録）は必ず「不明」から始める。
  function withKind(s,kind){const n=Object.assign(blank(),{kind});
    n.stk={handgun:'none',rifle:'fixed',shotgun:'fixed',pgo:'none',unknown:'unk'}[kind]||'none';n.lch=kind==='launcher'?'unk':'no';
    if(s&&FIREARM.includes(s.kind)&&FIREARM.includes(kind)){n.bl=s.bl;n.oal=s.oal;n.fire=s.fire;n.nfrtr=s.nfrtr;n.made=s.made;n.sup=s.sup}
    return fix(n)}
  // 選べない値が残っていたら、その種類の先頭の選択肢ではなく安全側（不明／なし）に戻す
  function fix(s){for(const f of['bore','stk','fire','lch','nfrtr']){const o=options(f,s).map(x=>x[0]);if(o.length&&!o.includes(s[f]))s[f]=o.includes('unk')?'unk':o[0]}return s}
  function fields(s){const k=s.kind,o=[];if(!k)return o;const fa=FIREARM.includes(k);
    if(k==='handgun'||k==='unknown')o.push('bore');
    if(fa)o.push('stk');
    if(fa||k==='mounted'||k==='disg'||k==='receiver')o.push('fire');
    if(fa)o.push('bl','oal');
    if(k==='handgun'||k==='unknown')o.push('vfg');
    if(fa||k==='disg')o.push('sup');
    if(k==='launcher'||k==='rifle')o.push('lch');
    if(k==='mgpart'||(o.includes('fire')&&s.fire==='auto'))o.push('made');
    if(!['toy','airsoft','antique'].includes(k))o.push('nfrtr');
    if(fa)o.push('adv');
    return o}
  function advFields(s){const k=s.kind,o=[];if(!FIREARM.includes(k))return o;
    if(k!=='pgo')o.push('cr');if(k==='shotgun')o.push('ns');o.push('pmf','paint');if(k!=='shotgun'&&k!=='pgo')o.push('pw','bump');return o}
  // 調書（フォームの状態）→ classify() に渡す事実
  function buildFacts(s){const U=v=>(v==='unk'||v===''||v==null)?null:v,f={},k=s.kind,show=fields(s),num=v=>(typeof v==='number'&&isFinite(v))?v:null;
    if(k==='toy'||k==='airsoft'||k==='antique')return{d:'non',nf:k};
    if(show.includes('made'))f.made=num(s.made);
    if(show.includes('nfrtr'))f.nfrtr=U(s.nfrtr);
    if(k==='mgpart'){f.d='parts';return f}
    if(k==='silencer'){f.d='silencer';return f}
    if(k==='receiver'){f.d='receiver';f.fire=U(s.fire);return f}
    if(k==='launcher'){f.d='launcher';f.stk='none';f.fire='manual';f.lch=Object.assign({},LCH[s.lch]||LCH.unk);return f}
    if(k==='disg'){f.d='disg';f.stk='none';f.fire=U(s.fire);if(s.sup)f.sup=1;return f}
    if(k==='mounted'){f.d='mounted';f.stk='none';f.bore='r';f.fire=U(s.fire);return f}
    const stk=U(s.stk),real=stk==='fixed'||stk==='fold';
    f.stk=stk;f.fire=U(s.fire);f.bl=num(s.bl);f.oal=num(s.oal);
    if(k==='handgun'){f.d='handgun';f.bore=s.bore==='s'?'s':'r'}
    else if(k==='rifle'){f.d='shoulder';f.bore='r';if(!real)f.hist='cut-rifle'}                 // ストックを外した／ブレースに替えた元ライフル → 「ライフルから作られた武器」
    else if(k==='shotgun'){f.d='shoulder';f.bore='s';if(!real)f.hist='cut-shotgun'}
    else if(k==='pgo'){f.d='pgo';f.bore='s'}
    else{f.bore=s.bore==='s'?'s':'r';f.d=real?'shoulder':'handgun';if(!real&&stk!==null)f.hist=null}   // 製造時の形が不明：ストック付きなら肩撃ち銃として判定でき、無ければ製造履歴が要る
    if(s.vfg&&show.includes('vfg'))f.vfg=1;
    if(s.sup)f.sup=1;
    if(k==='rifle'&&s.lch&&s.lch!=='no')f.lch=Object.assign({},LCH[s.lch]||LCH.unk);
    const adv=advFields(s);
    if(s.cr&&adv.includes('cr'))f.cr=1;
    if(s.ns&&adv.includes('ns')){f.ns=1;f.bd=0.729}                                              // Striker-12／Streetsweeper は12番（銃腔径0.729インチ）
    if(s.pmf&&adv.includes('pmf'))f.pmf=1;if(s.paint&&adv.includes('paint'))f.paint=1;if(s.pw&&adv.includes('pw'))f.pw=1;if(s.bump&&adv.includes('bump'))f.bump=1;
    return f}
  function validate(s){const e=[],show=fields(s),bad=v=>v!=null&&!(typeof v==='number'&&isFinite(v)&&v>0&&v<=150);
    if(!s.kind){e.push('種類を選んでください。');return e}
    if(show.includes('bl')&&bad(s.bl))e.push('銃身長は 0 より大きく 150インチ（381cm）以下の数値で入力するか、空欄（不明）にしてください。');
    if(show.includes('oal')&&bad(s.oal))e.push('全長は 0 より大きく 150インチ（381cm）以下の数値で入力するか、空欄（不明）にしてください。');
    if(show.includes('bl')&&show.includes('oal')&&s.bl!=null&&s.oal!=null&&!bad(s.bl)&&!bad(s.oal)&&s.bl>s.oal)e.push('銃身長が全長を超えています。単位（インチ／cm）を確認してください。');
    if(show.includes('made')&&s.made!=null&&!(Number.isInteger(s.made)&&s.made>=1850&&s.made<=2100))e.push('製造年は西暦4桁で入力するか、空欄（不明）にしてください。');
    return e}
  const toInch=(v,unit)=>{if(v==null||v===''||!isFinite(+v))return null;const n=+v;return Math.round((unit==='cm'?n/2.54:n)*100)/100};
  // AIの小分類 → 調書の初期値。外観から読み取れる範囲（種類・ストックの有無）だけを入れる。
  const PRESET={pistol:{kind:'handgun',stk:'none'},revolver:{kind:'handgun',stk:'none',fire:'manual'},ar:{kind:'rifle',stk:'fold'},ak:{kind:'rifle',stk:'fixed'},
    rifle_bolt:{kind:'rifle',stk:'fixed'},rifle_semi:{kind:'rifle',stk:'fixed'},shotgun:{kind:'shotgun',stk:'fixed'},short_sg:{kind:'unknown',bore:'s',stk:'none'},
    bigpistol:{kind:'handgun',stk:'unk'},mg:{kind:'rifle',stk:'fixed'},mounted:{kind:'mounted'},launcher:{kind:'launcher'},toy:{kind:'toy'},antique:{kind:'antique'},
    receiver:{kind:'receiver'},silencer:{kind:'silencer'},part:{kind:''},none:{kind:''}};
  function preset(fine,prev){const p=PRESET[fine]||{kind:''};if(!p.kind)return Object.assign(blank(),{kind:''});
    const n=withKind(null,p.kind);Object.assign(n,p);if(prev){n.bl=prev.bl;n.oal=prev.oal}return fix(n)}
  // ラベル（scan-labels.js）の復元と採点
  function decode(raw){const bin=typeof atob==='function'?atob(raw.emb):Buffer.from(raw.emb,'base64').toString('binary'),n=raw.phrases.length,D=raw.dim;
    if(bin.length!==n*D*2)throw new Error('ラベルデータの長さが不正です');
    const T=new Float32Array(n*D);
    for(let i=0;i<n;i++){let q=0;const o=i*D;for(let j=0;j<D;j++){const b=(o+j)*2;let v=bin.charCodeAt(b)|(bin.charCodeAt(b+1)<<8);if(v>32767)v-=65536;T[o+j]=v;q+=v*v}
      q=Math.sqrt(q)||1;for(let j=0;j<D;j++)T[o+j]/=q}
    return{n,dim:D,scale:raw.scale,T,phrases:raw.phrases,coarse:raw.coarse}}
  function unit(a){let q=0;for(let i=0;i<a.length;i++)q+=a[i]*a[i];q=Math.sqrt(q)||1;const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/q;return o}
  function mix(vs){const D=vs[0].length,o=new Float32Array(D);vs.forEach(v=>{const u=unit(v);for(let i=0;i<D;i++)o[i]+=u[i]});return unit(o)}
  // 句ごとの類似度 → softmax → 大分類ごとに合計。戻り値は確率の高い順。
  function score(lab,e){const N=lab.n,D=lab.dim,s=new Float64Array(N);let mx=-Infinity;
    for(let i=0;i<N;i++){let d=0;const o=i*D;for(let j=0;j<D;j++)d+=lab.T[o+j]*e[j];s[i]=d;if(d>mx)mx=d}
    let z=0;const p=new Float64Array(N);for(let i=0;i<N;i++){p[i]=Math.exp(lab.scale*(s[i]-mx));z+=p[i]}
    const agg={};lab.phrases.forEach((ph,i)=>{const a=agg[ph[0]]||(agg[ph[0]]={c:ph[0],p:0,best:-1,bs:-Infinity});a.p+=p[i]/z;if(s[i]>a.bs){a.bs=s[i];a.best=i}});
    const list=Object.values(agg).sort((a,b)=>b.p-a.p).map(a=>({c:a.c,name:lab.coarse[a.c],p:a.p,fine:lab.phrases[a.best][1],ja:lab.phrases[a.best][3],en:lab.phrases[a.best][2]}));
    return{list,top:list[0],isGun:list[0].c!=='none',gunP:1-(list.find(x=>x.c==='none')||{p:0}).p}}
  const conf=p=>p>=.8?['高','hi']:p>=.6?['中','mid']:['低','lo'];
  return{KINDS,KIND,FIREARM,OPT,options,blank,withKind,fix,fields,advFields,buildFacts,validate,toInch,PRESET,preset,decode,unit,mix,score,conf}
})();
/* ---- 6-2. 画面（DOM）---- */
const Scan=(()=>{
  if(typeof document==='undefined')return null;
  const L=ScanLogic,el=id=>document.getElementById(id),pct=p=>Math.round(p*100)+'%';
  let st=L.blank(),photo=null,busy=false,aiTag=new Set();
  const unit={bl:'in',oal:'in'},raw={bl:'',oal:'',made:''};
  const ai={phase:'idle',res:null,err:'',tok:0,runs:0,T:null,model:null,proc:null,lab:null,loading:null,dl:{}};

  /* -- 写真 -- */
  const PHOTO_PH='<svg viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><rect x="6" y="18" width="108" height="66" rx="6"/><path d="M40 18l8-11h24l8 11"/><circle cx="60" cy="50" r="19"/></svg><b>ここに写真をドロップ</b><span>またはクリックして選択 ／ 画像を貼り付け（Ctrl+V）</span>';
  function note(msg){const n=el('scNote');n.textContent=msg||'';n.hidden=!msg}
  function clearPhoto(){if(photo&&photo.revoke)URL.revokeObjectURL(photo.url);photo=null;ai.tok++;ai.res=null;ai.phase='idle';const im=el('scImg');im.hidden=true;im.removeAttribute('src');
    el('scPh').hidden=false;el('scTag').textContent='持ち込み品 ・ 写真なし';el('scClear').hidden=true;note('')}
  function setFile(file){if(!file)return;
    if((file.type&&!/^image\//.test(file.type))||/svg/i.test(file.type||file.name||''))return note('画像ファイル（JPEG・PNG・WebP など）を選んでください。');
    if(file.size>40*1024*1024)return note('ファイルが大きすぎます（40MBまで）。');
    loadPhoto(URL.createObjectURL(file),{revoke:true})}
  function loadPhoto(url,meta){const im=new Image();
    im.onload=()=>{if(!(im.naturalWidth>1&&im.naturalHeight>1)){if(meta.revoke)URL.revokeObjectURL(url);return note('この画像は読み取れませんでした。')}
      clearPhoto();st=L.blank();aiTag.clear();ai.pick=null;raw.bl=raw.oal=raw.made='';photo=Object.assign({url,img:im},meta);renderForm();const v=el('scImg');v.src=url;v.hidden=false;el('scPh').hidden=true;el('scClear').hidden=false;
      el('scTag').textContent='持ち込み品 No.'+((Math.random()*9000|0)+1000)+' ・ 未鑑定';el('scReveal').hidden=true;el('scFormWrap').hidden=false;
      Snd.play('select');if(ai.model)analyze();else renderAI()};
    im.onerror=()=>{if(meta.revoke)URL.revokeObjectURL(url);note('この画像を表示できません。HEIC形式などはJPEGかPNGに変換してからお試しください。')};
    im.src=url}
  function sample(){const a=((IMAGES.nerfglock||{}).alts||[]).find(x=>/^data:/.test(x.urls[0]));if(a)loadPhoto(a.urls[0],{sample:true});else note('サンプル画像が見つかりません。')}

  /* -- AI（Transformers.js。初回の実行時にだけ読み込む）-- */
  function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('labels'));document.head.appendChild(s)})}
  function onProg(e){if(!e||ai.phase!=='load')return;
    if(e.status==='progress'&&e.total){ai.dl[e.file]=[e.loaded,e.total];let a=0,b=0;for(const k in ai.dl){a+=ai.dl[k][0];b+=ai.dl[k][1]}
      const bar=el('scBar'),msg=el('scLoadMsg');if(bar)bar.style.width=Math.min(100,a/b*100).toFixed(1)+'%';if(msg)msg.textContent='ダウンロード中… '+(a/1048576).toFixed(0)+' ／ '+(b/1048576).toFixed(0)+'MB'}
    else if(e.status==='done'&&/\.onnx$/.test(e.file||'')){const msg=el('scLoadMsg');if(msg)msg.textContent='モデルを展開中…（数秒〜数十秒かかります）'}}
  async function ensureAI(){if(ai.model)return;
    if(!ai.loading)ai.loading=(async()=>{
      if(!window.SCAN_LABELS)await loadScript(SCAN_AI.labels);
      ai.lab=L.decode(window.SCAN_LABELS);
      const T=ai.T=await import(SCAN_AI.lib);
      if(SCAN_AI.localModelPath){T.env.allowLocalModels=true;T.env.allowRemoteModels=false;T.env.localModelPath=new URL(SCAN_AI.localModelPath,document.baseURI).href}
      else T.env.allowLocalModels=false;
      ai.proc=await T.AutoProcessor.from_pretrained(SCAN_AI.model,{revision:SCAN_AI.revision});
      ai.model=await T.CLIPVisionModelWithProjection.from_pretrained(SCAN_AI.model,{revision:SCAN_AI.revision,dtype:SCAN_AI.dtype,device:'wasm',progress_callback:onProg});
    })().catch(e=>{ai.loading=null;ai.model=null;throw e});
    await ai.loading}
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  // モデルに見せる2枚：(a) 元の縦横比のまま（中央が切り出される）／(b) ぼかした背景で正方形に収めた全体像。長物は(b)が無いと銃口やストックが切れる。
  function views(im){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
    const k=Math.min(1,448/Math.min(w,h),2048/Math.max(w,h)),a=mk(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k))),ax=a.getContext('2d');
    ax.fillStyle='#fff';ax.fillRect(0,0,a.width,a.height);ax.imageSmoothingQuality='high';ax.drawImage(im,0,0,a.width,a.height);
    const S=448,t=mk(12,12),tx=t.getContext('2d');tx.fillStyle='#fff';tx.fillRect(0,0,12,12);tx.drawImage(im,0,0,12,12);
    const b=mk(S,S),bx=b.getContext('2d');bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality='high';bx.drawImage(t,0,0,S,S);
    const s=Math.min(S/w,S/h),dw=Math.max(1,Math.round(w*s)),dh=Math.max(1,Math.round(h*s));bx.drawImage(im,(S-dw)>>1,(S-dh)>>1,dw,dh);return[a,b]}
  async function embed(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,n=cv.width*cv.height,rgb=new Uint8ClampedArray(n*3);
    for(let i=0,j=0;i<n;i++){rgb[j++]=d[i*4];rgb[j++]=d[i*4+1];rgb[j++]=d[i*4+2]}
    const out=await ai.model(await ai.proc(new ai.T.RawImage(rgb,cv.width,cv.height,3)));return Float32Array.from(out.image_embeds.data)}
  async function classifyImage(im){await ensureAI();const v=views(im),e=[];for(const c of v)e.push(await embed(c));return L.score(ai.lab,L.mix(e))}
  function explain(e){const m=String(e&&e.message||e);
    if(m==='labels')return'AI用のラベルデータ（'+SCAN_AI.labels+'）を読み込めませんでした。';
    if(/dynamically imported module|Importing a module script failed|module script/i.test(m))return'AIライブラリ（jsDelivr）を読み込めませんでした。ネットワーク接続、広告ブロッカー、社内フィルタをご確認ください。';
    if(/memory|allocation|out of bounds|Aborted|RangeError/i.test(m))return'メモリ不足のためAIを実行できませんでした。他のタブを閉じるか、パソコンでお試しください。';
    if(/fetch|network|Failed to load|Load failed|40\d|Could not locate|Unauthorized/i.test(m))return'AIモデル（Hugging Face）をダウンロードできませんでした。ネットワーク接続やフィルタをご確認ください。';
    if(/tainted|insecure|SecurityError/i.test(m))return'ブラウザの保護機能により画像を読み取れませんでした。';
    return'AIの実行中にエラーが発生しました（'+m.slice(0,140)+'）。'}
  async function analyze(){if(!photo)return;const tok=++ai.tok;ai.res=null;
    try{if(!ai.model){ai.dl={};ai.phase='load';renderAI();await ensureAI();if(tok!==ai.tok)return}
      ai.phase='run';renderAI();await new Promise(r=>setTimeout(r,60));
      const r=await classifyImage(photo.img);if(tok!==ai.tok)return;
      ai.res=r;ai.phase='done';ai.runs++;Snd.play('scan');applyAI(r.isGun?r.top:null);renderAI()}
    catch(e){if(tok!==ai.tok)return;console.warn('[持ち込み鑑定] AI',e);ai.err=explain(e);ai.phase='error';ai.runs++;renderAI()}}
  function applyAI(c){el('scReveal').hidden=true;if(!c){aiTag.clear();return renderForm()}
    const p=L.PRESET[c.fine]||{};st=L.preset(c.fine,st);aiTag=new Set(st.kind?Object.keys(p):[]);ai.pick=c.c;raw.made='';renderForm()}
  function renderAI(){const b=el('scAIBody'),R=ai.res;let h='';
    if(!photo)h='<p>写真を選ぶと、AIが外観から種類を推定します（任意）。</p><p class="note">AIを使わず、下の調書に直接入力して判定することもできます。</p>';
    else if(ai.phase==='load')h='<p><b>AIモデルを準備中…</b></p><div class="sc-bar"><i id="scBar" style="width:2%"></i></div><p class="note" id="scLoadMsg">接続中…</p><button class="btn alt" data-ai="cancel">中止して手入力へ</button>';
    else if(ai.phase==='run')h='<p><b>外観を解析中…</b></p><div class="sc-bar ind"><i></i></div><p class="note">処理はこの端末の中で行っています。</p>';
    else if(ai.phase==='error')h='<p class="sc-err">AIを利用できませんでした</p><p class="note">'+esc(ai.err)+'</p><button class="btn" data-ai="run">再試行</button><p class="note">AIなしでも、下の調書に入力すれば判定できます。</p>';
    else if(ai.phase==='done'&&R){const cf=L.conf(R.top.p),cands=(R.isGun?R.list:R.list.filter(x=>x.c!=='none')).slice(0,3);
      h=(R.isGun?'<p class="sc-head"><b>'+esc(R.top.name)+'</b>に見えます<span class="sc-conf '+cf[1]+'">確信度：'+cf[0]+'</span></p><p class="note">最も近い外観：'+esc(R.top.ja)+(cf[1]==='lo'?' ／ 候補が割れています。下から選び直せます。':'')+'</p>'
          :'<p class="sc-head"><b>銃器には見えません</b></p><p class="note">最も近いもの：'+esc(R.top.ja)+'（'+pct(R.top.p)+'）。偽装銃や部品など、見た目で分からない物もあります。銃器の場合は下の候補か、調書の「種類」から選んでください。</p>')
        +'<div class="sc-cand" role="group" aria-label="AIの候補">'+cands.map(c=>'<button data-cand="'+c.c+'" aria-pressed="'+(ai.pick===c.c)+'"><span>'+esc(c.name)+'<small>'+esc(c.ja)+'</small></span><i class="sc-bar"><i style="width:'+Math.max(2,c.p*100).toFixed(0)+'%"></i></i><em>'+pct(c.p)+'</em></button>').join('')+'</div>'
        +(photo.sample?'<p class="note sc-sample">※ このサンプルの正体は「玩具風に塗装した実銃（Glock）」の再現イメージです。AIが「玩具」と答えたら誤り — 見た目だけでは決められない実例です。種類を「拳銃」に直して判定してみてください。</p>':'')
        +'<p class="note">AIが見ているのは外観だけです。銃身長・発射機構・登録の有無は写真から分からないので、下の調書で確認してください。'+SCAN_AI.accuracy+'</p>'}
    else h='<p>AIに外観を見てもらいますか？（任意）</p><button class="btn" data-ai="run">AIで外観を推定する</button>'
        +'<p class="note">初回のみ、AIモデル（約'+SCAN_AI.sizeMB+'MB）を外部サーバー（jsDelivr／Hugging Face）からダウンロードします（Wi-Fi推奨）。2回目以降はブラウザのキャッシュを使います。<b>写真そのものは送信されません。</b></p>';
    b.innerHTML=h}

  /* -- 調書（フォーム）-- */
  const tag=f=>aiTag.has(f)?'<span class="sc-ai-tag">AI推定・要確認</span>':'';
  const radio=(f,label,hint)=>{const o=L.options(f,st);return'<fieldset class="sc-f'+(o.length>2?' wide':'')+'"><legend>'+label+tag(f)+'</legend>'+(hint?'<small>'+hint+'</small>':'')+'<div class="sc-opts">'
    +o.map(x=>'<label><input type="radio" name="sc_'+f+'" value="'+x[0]+'"'+(st[f]===x[0]?' checked':'')+'><span>'+esc(x[1])+'</span></label>').join('')+'</div></fieldset>'};
  const check=(f,label,hint)=>'<label class="sc-chk"><input type="checkbox" data-f="'+f+'"'+(st[f]?' checked':'')+'><span><b>'+label+'</b>'+(hint?'<small>'+hint+'</small>':'')+'</span></label>';
  const conv=f=>st[f]==null?(raw[f]===''?'空欄 ＝ 不明（未計測）':'数値を入力してください'):'＝ '+st[f]+'インチ（約'+(Math.round(st[f]*25.4)/10)+'cm）';
  const num=(f,label,hint)=>'<div class="sc-f"><label for="sc_'+f+'">'+label+'</label><small>'+hint+'</small><div class="sc-num"><input id="sc_'+f+'" type="number" inputmode="decimal" min="0" step="any" data-num="'+f+'" value="'+esc(raw[f])+'" placeholder="不明">'
    +'<select data-unit="'+f+'" aria-label="'+label+'の単位"><option value="in"'+(unit[f]==='in'?' selected':'')+'>インチ</option><option value="cm"'+(unit[f]==='cm'?' selected':'')+'>cm</option></select><output id="sc_'+f+'_o">'+conv(f)+'</output></div></div>';
  function renderForm(){const box=el('scForm'),show=L.fields(st),adv=L.advFields(st),A=document.activeElement,key=A&&box.contains(A)?(A.name?'input[name="'+A.name+'"]:checked':A.id?'#'+A.id:A.dataset.f?'[data-f="'+A.dataset.f+'"]':A.dataset.unit?'[data-unit="'+A.dataset.unit+'"]':''):'';
    const groups={};L.KINDS.forEach(k=>(groups[k[1]]=groups[k[1]]||[]).push(k));const K=L.KIND[st.kind];
    let h='<div class="sc-f wide"><label for="scKind">種類'+tag('kind')+'</label><select id="scKind"><option value="">— 選んでください —</option>'
      +Object.keys(groups).map(g=>'<optgroup label="'+g+'">'+groups[g].map(k=>'<option value="'+k[0]+'"'+(st.kind===k[0]?' selected':'')+'>'+esc(k[2])+'</option>').join('')+'</optgroup>').join('')+'</select><small>'+(K?esc(K[3]||''):'AIの候補を押すか、ここから選びます。製造されたときの形を基準に選んでください。')+'</small></div>';
    if(show.includes('bore'))h+=radio('bore','銃腔（バレルの内側）','散弾専用の滑腔ピストルは「any other weapon」に当たります。');
    if(show.includes('stk'))h+=radio('stk','後部の部品（肩当て）',st.kind==='rifle'||st.kind==='shotgun'?'ストックを外した／ブレースに替えた場合は「'+(st.kind==='rifle'?'ライフル':'散弾銃')+'から作られた武器」として検討します。':'ショルダーストックかブレースかで結論が変わります。');
    if(show.includes('fire'))h+=radio('fire',st.kind==='receiver'?'レシーバーの種別':'発射機構',st.kind==='receiver'?'機関銃のレシーバーは、それ単体で機関銃として扱われます。':'引き金を1回引いたときの動作。写真からは分かりません（AIは判別できません）。');
    if(show.includes('bl'))h+=num('bl','銃身長','閉じたボルト面から銃口まで。溶接などで恒久固定されたマズルデバイスは含めます。');
    if(show.includes('oal'))h+=num('oal','全長','折りたたみ・伸縮ストックは伸ばした状態で測ります。');
    const att=(show.includes('vfg')?check('vfg','バーティカルフォアグリップ','拳銃に付けると「ピストル」ではなくなります（ATFの解釈）。'):'')+(show.includes('sup')?check('sup','サプレッサーを装着','サプレッサーはそれ自体がNFA品目です。'):'');
    if(att||show.includes('lch'))h+='<fieldset class="sc-f wide"><legend>'+(st.kind==='launcher'?'ランチャーの口径':'装着品')+'</legend>'+att
      +(show.includes('lch')?'<label class="sc-sel" for="scLch"><span>'+(st.kind==='launcher'?'口径・弾薬':'アンダーバレル・ランチャー')+'</span><select id="scLch">'+L.options('lch',st).map(x=>'<option value="'+x[0]+'"'+(st.lch===x[0]?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></label>':'')+'</fieldset>';
    if(show.includes('made'))h+='<div class="sc-f"><label for="sc_made">製造年（西暦）</label><small>機関銃は1986年5月19日が分かれ目です。</small><div class="sc-num"><input id="sc_made" type="number" inputmode="numeric" min="1850" max="2100" step="1" data-num="made" value="'+esc(raw.made)+'" placeholder="不明"><output>空欄 ＝ 不明</output></div></div>';
    if(show.includes('nfrtr'))h+=radio('nfrtr','NFRTR（連邦の登録）','機関銃・デストラクティブ・デバイスの判定と、履歴用ルールでの判定に使います。機関銃の「登録あり」は、1986年5月19日より前の適法な登録を指します。');
    if(adv.length){const AD={cr:['ATFのC&RリストでNFAから除外されたモデル','オリジナルのストック付きモーゼルC96など（Section III）'],ns:['ATFが「非スポーツ用」と判断した12番散弾銃','Striker-12／Streetsweeper（ATF Rul. 94-2）'],pmf:['自家製（3Dプリント・80%ロワー等）',''],paint:['玩具のような色・塗装',''],pw:['マズルデバイスを恒久固定している','銃身長はデバイス先端まで測れます'],bump:['バンプストックを装着','']};
      h+='<details class="sc-f wide sc-adv"'+(adv.some(a=>st[a])?' open':'')+'><summary>詳細オプション（該当する場合のみ）</summary><div>'+adv.map(a=>check(a,AD[a][0],AD[a][1])).join('')+'</div></details>'}
    box.innerHTML=h;if(key){const n=box.querySelector(key);if(n)n.focus({preventScroll:true})}updateJudge()}
  function syncNum(f){if(f==='made'){const v=raw.made.trim();st.made=v===''?null:(isFinite(+v)?+v:NaN)}else{const v=String(raw[f]).trim();st[f]=v===''?null:(isFinite(+v)?L.toInch(v,unit[f]):NaN);const o=el('sc_'+f+'_o');if(o)o.textContent=conv(f)}}
  function updateJudge(){const e=L.validate(st),b=el('scJudge'),m=el('scErr');b.disabled=busy||e.length>0;m.innerHTML=st.kind?e.map(x=>'<li>'+esc(x)+'</li>').join(''):'';m.hidden=!st.kind||!e.length;
    el('scRules').value=DB.set.rules}

  /* -- 判定と結果 -- */
  const SUM={LEGAL:'入力内容のとおりなら、NFAの規制品目を含まない構成です。',RESTRICTED:'NFAが定義する品目を含みます。違法ではありませんが、特別な連邦規制の枠内でのみ適法です。',PROHIBITED:'入力内容のとおりなら、民間人が連邦法上適法に所持できない構成です。',INSUFFICIENT:'決め手となる事実が足りません。写真だけでは決められない項目です。'};
  function factRows(){const show=L.fields(st),lab=(f,v)=>(L.options(f,st).find(x=>x[0]===v)||[0,'—'])[1],len=v=>v==null?'不明（未計測）':v+'インチ（約'+(Math.round(v*25.4)/10)+'cm）',r=[['種類',L.KIND[st.kind][2]]],att=[];
    if(show.includes('bore'))r.push(['銃腔',lab('bore',st.bore)]);if(show.includes('stk'))r.push(['後部の部品',lab('stk',st.stk)]);if(show.includes('fire'))r.push([st.kind==='receiver'?'レシーバーの種別':'発射機構',lab('fire',st.fire)]);
    if(show.includes('bl'))r.push(['銃身長',len(st.bl)]);if(show.includes('oal'))r.push(['全長',len(st.oal)]);
    if(show.includes('vfg')&&st.vfg)att.push('バーティカルフォアグリップ');if(show.includes('sup')&&st.sup)att.push('サプレッサー');if(show.includes('lch')&&st.lch!=='no')att.push('ランチャー：'+lab('lch',st.lch));
    L.advFields(st).forEach(a=>{if(st[a])att.push({cr:'C&R除外モデル',ns:'非スポーツ用と判断された散弾銃',pmf:'自家製',paint:'玩具風の塗装',pw:'マズルデバイス恒久固定',bump:'バンプストック'}[a])});
    if(show.includes('vfg')||show.includes('sup')||show.includes('lch')||att.length)r.push(['装着品・補足',att.join('、')||'なし']);
    if(show.includes('made'))r.push(['製造年',st.made==null?'不明':st.made+'年']);if(show.includes('nfrtr'))r.push(['NFRTR登録',lab('nfrtr',st.nfrtr)]);return r}
  async function judge(){if(busy)return;if(L.validate(st).length)return updateJudge();
    const f=L.buildFacts(st),j=classify(f,RULES()),prev=G.phase;busy=true;G.phase='fx';updateJudge();
    try{if(DB.set.skip)Snd.play(j.status==='LEGAL'?'ok':j.status==='PROHIBITED'?'wrong':'select');
      else await FX.run(async()=>{FX.top('持ち込み鑑定 — 入力された事実に基づく判定');await({LEGAL:()=>fxLegal(false,0),RESTRICTED:()=>fxRestricted(j),PROHIBITED:fxProhibited,INSUFFICIENT:()=>fxInsuff(j)})[j.status]()})}
    finally{G.phase=prev==='fx'?'menu':prev;busy=false;updateJudge()}
    reveal(f,j)}
  function reveal(f,j){const R=ai.res,chip='<span class="chip '+j.status+'">'+stLabel(j.status)+'</span>',cls={LEGAL:'ok',RESTRICTED:'warn',PROHIBITED:'ng',INSUFFICIENT:''}[j.status];
    const aiRow=R?(R.isGun?esc(R.top.name)+'（'+esc(R.top.ja)+'に近い外観 ・ '+pct(R.top.p)+'）':'銃器には見えない（最も近いもの：'+esc(R.top.ja)+'）'):'使用していません（手入力）';
    const rows=[['AIの見立て（外観のみ）',aiRow],['入力した種類',esc(L.KIND[st.kind][2])],['連邦法上の分類',esc(j.cls)+(j.nfa.length?'<br><small>この構成に含まれるNFA品目：'+esc(j.nfa.join(' ＋ '))+'</small>':'')],
      ['カテゴリ',esc(j.cat?CATNAME[j.cat]:'判定不能（本体の類型を決める事実が不足）')],['法的地位',chip+' <small>ルール '+esc(RULES().id)+' ・ 確認日 '+VERIFIED+'</small>']];
    let h='<div class="alert '+cls+'"><b>判定：'+stLabel(j.status)+'</b><span>'+(f.d==='non'?'連邦法上の「銃器」に当たらない物です。':SUM[j.status])+'</span></div>'
      +'<div class="scroll"><table class="rec">'+rows.map(r=>'<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>').join('')+'</table></div>';
    if(j.missing.length)h+='<div class="box I"><h4>'+(j.status==='INSUFFICIENT'?'情報不足 — 判定に足りない事実':'不明のままの事実')+'</h4><ul>'+j.missing.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ul>'
      +(j.status==='INSUFFICIENT'?'これらが分かるまで、合法・規制対象・禁止のいずれとも決められません。調書に入力すると結論が出ます。':'全体の法的地位は、これらが不明でも変わりません（他の要素で決まるため）。')+'</div>';
    if(j.conds.length)h+='<div class="box '+j.status[0]+'"><h4>法的条件（ルール '+esc(RULES().id)+'）</h4><ul>'+j.conds.map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul></div>';
    h+='<details open><summary>判定の過程 — ルールエンジンがこの結論に至った手順</summary><div><ol>'+j.trace.map(x=>'<li>'+esc(x[0])+'</li>').join('')+'</ol></div></details>'
      +'<details><summary>判定に使った調書（あなたの入力）</summary><div><table>'+factRows().map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join('')+'</table></div></details>'
      +'<details><summary>出典（'+j.refs.length+'件）— URL・確認日</summary><div><ol class="refs">'+j.refs.map(refLi).join('')+'</ol></div></details>'
      +'<div class="box I"><h4>この結果について</h4>入力された事実が正しいと仮定した場合の、米国連邦法（NFA／GCA）上の一般的な整理です。<b>法的助言ではありません。</b>実際の分類はATFや裁判所の個別判断で変わることがあり、州法・地方条例はより厳しい場合があります。日本の銃刀法など、米国外の法令は対象外です。写真と入力内容は保存・送信していません。</div>'
      +'<div class="two"><button class="big" data-sc="edit">調書を修正して再判定</button><button class="big alt" data-sc="new">別の写真を鑑定する</button></div><button class="big alt" data-sc="home">ホームへ戻る</button>';
    const r=el('scReveal');r.innerHTML=h;r.hidden=false;el('scFormWrap').hidden=true;r.scrollIntoView({behavior:DB.set.rf?'auto':'smooth',block:'start'})}
  function edit(){el('scReveal').hidden=true;el('scFormWrap').hidden=false;renderForm();el('scFormWrap').scrollIntoView({behavior:DB.set.rf?'auto':'smooth',block:'start'})}
  function reset(){clearPhoto();st=L.blank();aiTag.clear();raw.bl=raw.oal=raw.made='';el('scReveal').hidden=true;el('scFormWrap').hidden=false;renderAI();renderForm();window.scrollTo(0,0)}

  function open(){if(busy)return;if(G.phase!=='fx')G.phase='menu';show('sScan');$$('[data-act]').forEach(b=>b.classList.toggle('cur',b.dataset.act==='scan'));renderAI();renderForm()}
  function init(){const drop=el('scDrop'),file=el('scFile');
    el('scPh').innerHTML=PHOTO_PH;el('scTag').textContent='持ち込み品 ・ 写真なし';
    el('scRules').innerHTML=Object.keys(RULESETS).map(k=>'<option value="'+k+'">'+esc(RULESETS[k].label)+'</option>').join('');
    el('scRules').onchange=e=>{DB.set.rules=e.target.value;save();renderStart();$$('[data-act]').forEach(b=>b.classList.toggle('cur',b.dataset.act==='scan'))};
    const pick=()=>{file.value='';file.click()};
    drop.onclick=pick;drop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};el('scPick').onclick=pick;
    file.onchange=()=>setFile(file.files[0]);el('scSample').onclick=sample;el('scClear').onclick=()=>{Snd.play('ui');reset()};
    ['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
    ['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over')}));
    drop.addEventListener('drop',e=>setFile(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0]));
    document.addEventListener('paste',e=>{if(el('sScan').hidden||!e.clipboardData)return;const f=[...e.clipboardData.files].find(x=>/^image\//.test(x.type));if(f){e.preventDefault();setFile(f)}});
    el('scAIBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.ai==='run'){Snd.play('ui');analyze()}
      else if(b.dataset.ai==='cancel'){ai.tok++;ai.phase='idle';renderAI()}
      else if(b.dataset.cand&&ai.res){const c=ai.res.list.find(x=>x.c===b.dataset.cand);Snd.play('select');applyAI(c);renderAI()}});
    const form=el('scForm');
    form.addEventListener('change',e=>{const t=e.target;el('scReveal').hidden=true;
      if(t.id==='scKind'){st=t.value?L.withKind(st,t.value):Object.assign(L.blank(),{bl:st.bl,oal:st.oal});aiTag.clear();ai.pick=null;raw.made='';renderForm();if(ai.phase==='done')renderAI()}
      else if(t.name&&t.name.indexOf('sc_')===0){const f=t.name.slice(3);st[f]=t.value;aiTag.delete(f);if(f==='fire'&&t.value!=='auto')raw.made='',st.made=null;renderForm()}
      else if(t.dataset.f){st[t.dataset.f]=t.checked;renderForm()}
      else if(t.dataset.unit){unit[t.dataset.unit]=t.value;syncNum(t.dataset.unit);updateJudge()}
      else if(t.id==='scLch'){st.lch=t.value;updateJudge()}});
    form.addEventListener('input',e=>{const t=e.target;if(t.dataset.num){raw[t.dataset.num]=t.value;syncNum(t.dataset.num);updateJudge()}});
    el('scJudge').onclick=judge;
    el('scReveal').addEventListener('click',e=>{const b=e.target.closest('[data-sc]');if(!b)return;Snd.play('ui');if(b.dataset.sc==='edit')edit();else if(b.dataset.sc==='new')reset();else act('home')});
    renderAI();renderForm()}
  init();
  return{open,classifyImage,get state(){return st},get ai(){return ai}}
})();
