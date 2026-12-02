'use strict';
/* =====================================================================
   ATF：合法か、違法か？ — 非公式パロディクイズ（米国連邦法のみ）
   ファイル構成（index.html がこの順に読み込む）:
     assets/js/law.js   1. SOUND_FILES / IMAGE_OVERRIDES … 任意の外部アセット
                        2. RULESETS + CITES             … 法律（基準値・執行方針スイッチ・出典と確認日）
                        3. classify(facts, ruleset)     … 判定ロジック。個別の問題は一切知らない
     assets/js/data.js  4. IMAGES + QUESTIONS           … データのみ。正解は classify() が導出し、x は自己テスト用
     assets/js/app.js   5. クイズ本体（保存・音・判定演出・進行）
     assets/js/scan.js  6. 持ち込み鑑定（写真 → AIが外観を推定 → 調書 → classify() が判定）
   法改正への追従: RULESETS / classify() を編集。銃の追加: IMAGES と QUESTIONS に1件ずつ追加。
   ===================================================================== */

/* 1. 任意アセット ---------------------------------------------------- */
// 自前の効果音を使う場合は相対パスかURLを入れる。空文字なら内蔵シンセ。読み込み失敗時は自動でシンセに戻る。
const SOUND_FILES={ui:'',select:'',stamp:'',scan:'',ok:'',wrong:'',alarm:'',siren:'',knock:'',crash:''};
// 画像の手動登録: { 問題ID: 'https://…/my.jpg' または 'images/local.jpg' }。内蔵URLより先に試す。
const IMAGE_OVERRIDES={};

/* 2. 法律 ------------------------------------------------------------ */
const VERIFIED='2026-12-01';
const RULESETS={
  current:{id:'2026-10-09',label:'現行ルール（2026年10月9日〜の執行方針）',rifleBbl:16,sgBbl:18,minOal:26,ddBore:0.5,mgYear:1986,mgCutoff:'1986年5月19日',zeroTaxEnforced:false,braceRule:false,
    note:'<b>現行ルール（確認日 '+VERIFIED+'）</b>　SBR・SBS・AOW・サプレッサーのNFA製造税／譲渡税は2026年1月1日から$0（Pub. L. 119-21）。<i>Silencer Shop Found. v. ATF</i>（テキサス北部地区連邦地裁、2026年8月5日）を受け、ATFは2026年10月9日から、この4品目についてNFAの事前承認・登録要件を全国で執行していません。これは法律の廃止ではなく執行方針です。条文、GCAの手続（Form 4473／NICS）、SBR・SBSを州外へ運ぶ際のForm 20、州法は残っており、執行は再開され得ます。機関銃とデストラクティブ・デバイス（DD）は従来どおり全面規制（$200課税・登録必須）。このルールでは、上記4品目は登録の有無にかかわらず<span class="cR">規制対象</span>と判定します。'},
  classic:{id:'pre-2026-10-09',label:'履歴用ルール（2026年10月8日以前・NFA全面執行）',rifleBbl:16,sgBbl:18,minOal:26,ddBore:0.5,mgYear:1986,mgCutoff:'1986年5月19日',zeroTaxEnforced:true,braceRule:false,
    note:'<b>履歴用ルール（現行の運用ではありません）</b>　2026年10月8日以前のNFA全面執行を再現します。未登録と記録されたSBR・SBS・AOW・サプレッサーは<span class="cP">禁止</span>（26 U.S.C. § 5861(d)）と判定します。'}
};
// id:{t:タイトル,u:URL,v:ページを開いて確認した日,p:一部のみ確認できた場合の注記}
const CITES={
  usc5845:{t:'26 U.S.C. § 5845 — NFAの定義（firearm、機関銃、ライフル、散弾銃、any other weapon、デストラクティブ・デバイス）',u:'https://www.law.cornell.edu/uscode/text/26/5845',v:VERIFIED},
  usc5811:{t:'26 U.S.C. § 5811 — 譲渡税：機関銃とDDは$200、その他のNFA firearmは$0（Pub. L. 119-21 § 70436）',u:'https://www.law.cornell.edu/uscode/text/26/5811',v:VERIFIED},
  usc5861:{t:'26 U.S.C. § 5861 — 禁止行為。(d) 未登録のNFA firearmの所持',u:'https://www.law.cornell.edu/uscode/text/26/5861',v:VERIFIED},
  usc922:{t:'18 U.S.C. § 922 — (o) 1986年5月19日より前に適法に所持されていたものを除く機関銃の禁止／(a)(4)・(b)(4) SBR・SBS・機関銃・DDの輸送と販売／(p) 検知不能な銃器の禁止',u:'https://www.law.cornell.edu/uscode/text/18/922',v:VERIFIED},
  usc921:{t:'18 U.S.C. § 921(a) — GCAの定義（銃器、フレーム／レシーバー、ライフル、散弾銃、サプレッサー、ハンドガン、アンティーク銃器）',u:'https://www.govinfo.gov/content/pkg/USCODE-2023-title18/html/USCODE-2023-title18-partI-chap44-sec921.htm',v:VERIFIED},
  atf2026:{t:'ATF — Update to NFA Transfer Guidance／FAQ（最終更新 2026年11月16日）',u:'https://www.atf.gov/firearms/update-to-nfa-transfer-guidance',v:VERIFIED},
  atfOL:{t:'ATFオープンレター 2026年10月9日 — $0課税品目のNFA製造・譲渡要件。Silencer Shop Found. v. ATF, No. 6:25-CV-056-H（N.D. Tex. 2026年8月5日）を引用',u:'https://www.atf.gov/media/30961/download',v:VERIFIED},
  cargill:{t:'Garland v. Cargill, 602 U.S. 406（2024年6月14日）— バンプストック付きの半自動ライフルは機関銃ではない',u:'https://www.supremecourt.gov/opinions/23pdf/22-976_e29g.pdf',v:VERIFIED},
  atfRepeal:{t:'ATF「Repeal」ページ — 機関銃の定義からバンプストックの文言を削除する最終規則／2023年スタビライジング・ブレース規則の廃止案（最終更新 2026年11月16日）',u:'https://www.atf.gov/rules-and-regulations/atf-launches-new-era-reform/repeal',v:VERIFIED},
  braceNprm:{t:'連邦官報 2026年5月6日 — ATF規則案「スタビライジング・ブレース付き銃器の判定基準の削除」（RIN 1140-AA98）。2023年規則はMock v. Garland（N.D. Tex. 2024年6月13日）で取消済み。今後は条文に基づき個別に分類',u:'https://www.federalregister.gov/documents/2026/05/06/2026-08930/removing-factoring-criteria-for-firearms-with-attached-stabilizing-braces',v:VERIFIED},
  vfg2006:{t:'ATFオープンレター 2006年5月4日 — ハンドガンへのバーティカルフォアグリップ装着（any other weapon）',u:'https://www.atf.gov/media/19486/download',v:VERIFIED},
  rul94_2:{t:'ATF Rul. 94-2 — Striker-12／Streetsweeperはデストラクティブ・デバイス（有効）',u:'https://www.atf.gov/media/24231/download',v:VERIFIED},
  rul95_3:{t:'ATF Rul. 95-3 — 37/38mmガス・信号銃を対人用弾薬とともに所持するとデストラクティブ・デバイス（有効）',u:'https://www.atf.gov/media/24191/download',v:VERIFIED},
  rul2011_4:{t:'ATF Rul. 2011-4 — ライフルから組んだピストル／ピストルから組んだライフル（United States v. Thompson/Center Arms Co., 504 U.S. 505 (1992) を踏まえた整理）',u:'https://www.atf.gov/media/19056/download',v:VERIFIED},
  rul2004_5:{t:'ATF Rul. 2004-5 — 7.62mmミニガン（M134）は機関銃。手回し式のガトリング砲とその複製は機関銃ではない（Rev. Rul. 55-528）',u:'https://www.atf.gov/media/19791/download',v:VERIFIED},
  nfahb2:{t:'ATF NFAハンドブック第2章 — 銃身長・全長の測り方（恒久固定のマズルデバイス、ストック展開時）、AOW（ペンガン・杖銃などの偽装銃、コンビネーション銃）、アンティーク',u:'https://www.atf.gov/media/25146/download',v:VERIFIED},
  atfQA:{t:'ATF Q&A — 前装式の大砲はアンティーク（GCA・NFAの対象外）／ピストル＋着脱式ストックはNFA対象（オリジナルの半自動モーゼル「ブルームハンドル」やルガーの一部は収集品として除外）',u:'https://www.atf.gov/resource-center/questions-and-answers?page=16',v:VERIFIED},
  crlist:{t:'ATF Firearms Curios or Relics List — Section III：収集品としてNFAから除外された武器',u:'https://www.atf.gov/media/19846/download',v:VERIFIED,p:'atf.gov上でSection IIIの見出しを確認。個別の記載文言は再掲版と照合'},
  atfPMF:{t:'ATF — Privately Made Firearms（自家製銃）。個人は3Dプリント等で自作できる（GCA上「検知可能」であること）。業としない限りシリアル・登録は不要（最終更新 2025年9月11日）',u:'https://www.atf.gov/firearms/privately-made-firearms',v:VERIFIED},
  usc5001:{t:'15 U.S.C. § 5001 — 玩具・模造銃（エアソフトガンを含む）は銃口にブレイズオレンジの栓が必要。対象は玩具・模造銃で、実銃の塗装を定める条文ではない',u:'https://www.law.cornell.edu/uscode/text/15/5001',v:VERIFIED},
  catawba:{t:'FOX 35 — ノースカロライナ州カトーバ郡保安官事務所がNerf銃風に偽装したGlock 19を押収（2021年3月17日）。同事務所「この種の銃器は所持自体は違法ではない」',u:'https://www.fox35orlando.com/news/north-carolina-police-seize-glock-pistol-disguised-as-nerf-gun-during-drug-raid',v:VERIFIED},
  dojFRT:{t:'米司法省プレスリリース 2025年5月16日 — Rare Breed Triggersとの和解。「2024年7月、テキサス北部地区連邦地裁はCargill判決を適用し、FRTも機関銃に分類できないと結論」',u:'https://www.justice.gov/opa/pr/department-justice-announces-settlement-litigation-between-federal-government-and-rare-breed',v:VERIFIED},
  crsFRT:{t:'CRS IN12582（2025年7月7日）— Forced-Reset Triggers。和解は州による執行を妨げず、他社製品に関する執行も解決していない',u:'https://www.congress.gov/crs-product/IN12582',v:VERIFIED}
};

/* 3. 判定ロジック ----------------------------------------------------
   facts（null = 明示的に不明、undefined = 該当なし）:
   d     'handgun' | 'shoulder' | 'pgo'（ストックを付けたことのないピストルグリップのみの長物）| 'launcher' | 'parts'（機関銃化装置）
         | 'non'（銃器でない物：nf='toy'|'airsoft'|'antique'|'frt'）| 'receiver' | 'mounted'（架台搭載）| 'disg'（偽装型）| 'silencer'（サプレッサー単体）
   stk   'none'|'fixed'|'fold'|'adj'|'det'|'brace'|null     bore 'r' ライフリング | 's' 滑腔     bd 銃腔径(in)
   bl    銃身長(in)   oal 全長・ストック展開時(in)
   fire  'manual'|'semi'|'crank'|'auto'（引き金の1回の機能で2発以上。バースト含む）|null
   hist  undefined = 最初からこの形 | 'cut-rifle' | 'cut-shotgun' | null = 不明
   vfg, sup（サプレッサー）, bump, ns（非スポーツ用と判断された散弾銃）, cr（C&RリストSec. III等で除外）, ant（1898年以前製造）
   combo（ライフル＋散弾のコンビネーション銃）, pmf（自家製）, paint（玩具風塗装）, pw（マズルデバイス恒久固定）
   lch   {mm:40|37|null, ap:true|false}   made 製造年|null   nfrtr 'reg'|'none'|null（null＝登録の有無が明示的に不明 → 結論が分かれる場合は情報不足）
   戻り値 {cat, cls, status, trace:[[文,出典ID]], missing:[], conds:[], nfa:[], refs:[]}                              */
const CATS=[['RIFLE','ライフル','ライフリング銃身の肩撃ち銃・銃身16インチ以上'],['SBR','SBR','短銃身ライフル'],['PISTOL','ピストル','拳銃（リボルバー含む）'],['AOW','AOW','その他の武器（any other weapon）'],['SHOTGUN','ショットガン','滑腔の肩撃ち銃・銃身18インチ以上'],['SBS','SBS','短銃身散弾銃'],['MG','マシンガン','機関銃：引き金1回で2発以上'],['OTHER','その他','DD・ランチャー・その他の銃器・非銃器']];
const CATNAME=Object.fromEntries(CATS.map(c=>[c[0],c[1]]));
const STATUS=['LEGAL','RESTRICTED','PROHIBITED'];
const STJP={LEGAL:'合法',RESTRICTED:'規制対象',PROHIBITED:'禁止',INSUFFICIENT:'情報不足'};
const NFA_NAME={MG:'機関銃 — § 5845(b)',DD:'デストラクティブ・デバイス（DD）— § 5845(f)',SBR:'短銃身ライフル（SBR）— § 5845(a)(3)/(4)',SBS:'短銃身散弾銃（SBS）— § 5845(a)(1)/(2)',AOW:'AOW（その他の武器）— § 5845(e)',SIL:'サプレッサー — § 5845(a)(7)'};
const NN=k=>NFA_NAME[k].split('—')[0].trim();
const REGQ='NFRTR（全米銃器登録・譲渡記録）への登録の有無';
const COND={
  cov:'【$0課税のNFA品目（SBR／SBS／AOW／サプレッサー）】条文上は今もNFAの「firearm」（26 U.S.C. § 5845）。ただし製造税・譲渡税は2026年1月1日から$0となり、Silencer Shop Found. v. ATF（テキサス北部地区連邦地裁、2026年8月5日）を受けて、ATFは2026年10月9日から全国でNFA上の事前承認（Form 1／Form 4）と登録の要件を執行していない。これは執行裁量であり、法改正や判決の変更で再開され得る。現在も必要なもの：GCAの手続（FFL経由のForm 4473とNICS照会、禁止対象者の所持禁止）、SBR／SBSを州外へ運ぶ前のATF Form 20（18 U.S.C. § 922(a)(4)）、州法・地方条例の遵守（未登録のNFA品を禁じる州が多い）。Form 1／Form 4による任意登録は引き続き可能。',
  covOld:'【2026年10月8日以前の運用】製造前にATF Form 1、譲受前にForm 4の承認とNFRTR（全米銃器登録・譲渡記録）への登録が必要。未登録品の所持は26 U.S.C. § 5861(d)違反で、10年以下の拘禁刑の対象。',
  unregCov:'【未登録のNFA品目】NFRTRに登録の無いSBR／SBS／AOW／サプレッサーの受領・所持は26 U.S.C. § 5861(d)違反。所持者による事後登録はできない。',
  mgT:'【譲渡可能な機関銃】1986年5月19日より前に適法に登録・所持されていた機関銃に限り、民間人が所持・譲受できる（18 U.S.C. § 922(o)(2)(B)）。譲受にはATF Form 4の承認、NFRTRへの登録、$200の譲渡税が必要。機関銃にはNFAの全規定が現在も適用される。',
  post86:'【1986年5月19日以降の機関銃】18 U.S.C. § 922(o)により民間人の所持・譲渡は違法。例外は連邦・州の政府機関による所持と、その権限の下での所持のみ。',
  unregMG:'【未登録の機関銃】NFRTRに登録の無い機関銃の所持は違法（26 U.S.C. § 5861(d)、18 U.S.C. § 922(o)）。連邦法は未登録NFA品の事後登録を原則として認めておらず、製造年が古くても合法化する手段は無い。',
  dd:'【デストラクティブ・デバイス】$200の課税が維持されており、NFAの承認（Form 1／Form 4）・登録の要件が現在も全面的に適用される。',
  unregDD:'【未登録のデストラクティブ・デバイス】DDにはNFAの全規定が適用され、未登録品の受領・所持は26 U.S.C. § 5861(d)違反。'
};
const COND_REFS={cov:['atf2026','atfOL','usc5811','usc922'],covOld:['usc5861'],unregCov:['usc5861'],mgT:['usc922','atfOL'],post86:['usc922'],unregMG:['usc5861','usc922','atf2026'],dd:['usc5811','atfOL'],unregDD:['usc5861','atfOL']};
const MARK='玩具・模造銃を製造・流通させるには、銃口にブレイズオレンジの栓などのマーキングが必要（15 U.S.C. § 5001）。';
const NONF={
  toy:['玩具 — 連邦法上の「銃器」に当たらない',[['火薬（爆発物）の力で弾を発射する武器ではない → GCAの「銃器」の定義（18 U.S.C. § 921(a)(3)）に当たらない。','usc921'],[MARK,'usc5001']]],
  airsoft:['エアソフトガン — 連邦法上の「銃器」に当たらない',[['ばね・ガス・電動でプラスチックのBB弾を飛ばす模造銃。火薬の力で発射しないのでGCAの「銃器」ではなく、連射できてもNFAの機関銃ではない。','usc921'],[MARK,'usc5001']]],
  antique:['アンティーク銃器 — GCA・NFAの「銃器」に当たらない',[['固定弾薬（金属薬莢）を使えない前装式・パーカッション式の銃とその複製、および1898年以前に製造された銃器は「アンティーク銃器」で、GCAの「銃器」に含まれない（18 U.S.C. § 921(a)(16)）。','usc921'],['NFAも、火縄・火打石・パーカッション式などの点火方式の銃を、製造時期を問わずアンティークとして対象外にしている。','nfahb2']]],
  frt:['引き金部品（FRT）— 連邦地裁が「機関銃に分類できない」と判断（2024年7月）、司法省は和解で争いを終結',[['テキサス北部地区連邦地裁は2024年7月、最高裁のCargill判決を適用し、FRTも「機関銃」に分類できないと結論。司法省は2025年5月16日、Rare Breed Triggers社と和解して控訴を打ち切った。','dojFRT'],['ただし和解は州による執行を妨げず、他社製品に関する執行を解決するものでもない。Rare Breed社は拳銃用FRTを開発・設計しないと約束している。','crsFRT']]]
};

function classify(f,L){
  const T=[],miss=[],items=[];let cat=null,cls='',unk=false,lchUnk=false;
  const t=(s,c)=>T.push([s,c]),need=s=>{miss.push(s);unk=true},nfa=(k,c,l)=>{cat=c;cls=l;items.push(k)};
  if(f.paint)t('色や塗装は連邦法上の分類要素ではない。15 U.S.C. § 5001が定めるのは玩具・模造銃側のマーキング義務で、実銃は構造と機能で分類される。','usc5001');
  if(f.pmf)t('自家製銃（PMF）：業としてではなく個人で作る場合、連邦法上は3Dプリント等で製造でき、シリアルや登録も不要。ただし「検知可能」であることが条件で、NFA品目に当たればその規制を受ける（州法は別）。','atfPMF');
  if(f.d==='non'){cat='OTHER';cls=NONF[f.nf][0];NONF[f.nf][1].forEach(x=>t(x[0],x[1]))}
  else if(f.d==='parts'){nfa('MG','MG','機関銃 — 改造用部品、§ 5845(b)');t('武器を機関銃に改造するためだけに設計・意図された部品は、それ自体が「機関銃」。取り付ける銃本体が無くても同じ。','usc5845')}
  else if(f.d==='silencer'){cat='OTHER';cls='サプレッサー（消音器）単体 — § 5845(a)(7)';items.push('SIL');t('サプレッサー（消音器）は、銃本体に取り付けていなくても、それ自体がNFA上の「firearm」（26 U.S.C. § 5845(a)(7)）。GCA上も「銃器」に含まれ（18 U.S.C. § 921(a)(3)(C)）、サプレッサーの組立て・製造だけを目的とする部品も同じ扱いになる（§ 921(a)(25)）。','usc5845');t('GCA上の定義：18 U.S.C. § 921(a)(3)(C)・(a)(25)。','usc921')}
  else if(f.fire==='auto'){nfa('MG','MG','機関銃 — § 5845(b)');t('引き金の1回の機能で2発以上を発射する、またはそう設計された武器 → 機関銃。銃身長・ストック・銃腔の検討は不要になる。','usc5845')}
  else if(f.fire==null){need('発射機構（半自動のみか、自動射撃が可能か）');t('発射機構が未確認 → 機関銃かどうかを肯定も否定もできない。','usc5845')}
  else{
    if(f.fire==='crank')t('手回しクランクで作動し、発射速度は射手が回す速さで決まる。自動的に連射する武器ではないので機関銃ではない（電動モーターで回るミニガンは機関銃）。','rul2004_5');
    if(f.bump)t('バンプストック付き：それでも引き金の1回の機能で1発 → 機関銃ではない。','cargill');
    const sh=f.stk&&f.stk!=='none'&&!(f.stk==='brace'&&!L.braceRule);
    if(f.ant){cat='OTHER';cls='アンティーク銃器 — GCAの「銃器」に当たらない';t('1898年以前に製造された銃器は「アンティーク銃器」としてGCAの銃器の定義から除かれる（18 U.S.C. § 921(a)(16)）。機関銃でもないのでNFAの対象でもない。','usc921')}
    else if(f.d==='receiver'){cat='OTHER';cls='フレーム／レシーバー単体 — GCA上の「銃器」';t('銃のフレームまたはレシーバーは、それ単体でGCA上の「銃器」（18 U.S.C. § 921(a)(3)(B)）。まだライフルにもピストルにもなっていないので、どちらの類型でもない。','usc921')}
    else if(f.d==='mounted'){cat='OTHER';cls='その他の銃器（GCA）— 肩撃ち銃でも拳銃でもない';t('架台に載せて使う武器で、肩から撃つ設計でも片手で撃つ設計でもない → ライフルでもピストルでもないGCA上の「銃器」。','usc921')}
    else if(f.d==='disg'){nfa('AOW','AOW','AOW（その他の武器）— § 5845(e)');t('ペン・杖・携帯電話などに偽装した発射装置は、身体に隠匿できる武器として「any other weapon」に当たる。ATFのNFAハンドブックはペンガン、ライター銃、ナイフ銃、杖銃、傘銃を代表例に挙げている。','nfahb2')}
    else if(f.combo){
      if(f.bl>=12&&f.bl<L.sgBbl){nfa('AOW','AOW','AOW（その他の武器）— コンビネーション銃、§ 5845(e)');t('ライフル銃身と散弾銃身を組み合わせ、銃身'+f.bl+'インチ（12インチ以上'+L.sgBbl+'インチ未満）で、各銃身から再装填なしに1発だけ撃てる武器 → SBR／SBSではなく、AOWとして名指しされている。','nfahb2')}
      else{cat='RIFLE';cls='コンビネーション銃 — GCAの通常の銃器';t('銃身'+f.bl+'インチ（'+L.sgBbl+'インチ以上）で、ストックを伸ばした全長も'+L.minOal+'インチ超 → NFAの対象外。','nfahb2')}}
    else if(f.d==='launcher'){cat='OTHER';cls='ランチャー'}
    else if(f.cr){cat=f.d==='handgun'?'PISTOL':f.bore==='s'?'SHOTGUN':'RIFLE';cls='GCAの銃器（骨董・収集品）— 収集品としてNFAから除外';
      t('ATFが収集品としてNFAの対象から外した銃 → § 5845(a)末文によりNFAの「firearm」に当たらない。GCA上の「銃器」ではある。','crlist')}
    else if(f.stk===null){need('後部の部品の種類（ショルダーストックか、スタビライジング・ブレースか）');t('後部の部品が未確認：ショルダーストックなら肩撃ち銃（ライフル）として、ブレースならピストルとして検討することになり、結論が分かれる。','braceNprm')}
    else if(sh){
      if(f.d==='handgun')t('ピストルにショルダーストックを付けると、肩から撃つために作られた武器 → '+(f.bore==='s'?'散弾銃':'ライフル')+'として扱う。','rul2011_4');
      if(f.bore==='r'){
        if(f.pw)t('ATFは銃身長を、閉じたボルト面から「銃身または恒久的に固定されたマズルデバイス」の先端までで測る。恒久固定と認められるのは、溶接、高温（1100°F）の銀ろう付け、ピン止めして頭を溶接する方法。','nfahb2');
        if(f.bd>L.ddBore){nfa('DD','OTHER','デストラクティブ・デバイス — § 5845(f)(2)');t('銃腔径'+f.bd+'インチは'+L.ddBore+'インチを超える → デストラクティブ・デバイス。','usc5845')}
        else if(f.bl==null)need('銃身長（'+L.rifleBbl+'インチ以上か未満か）'),t('肩撃ち式・ライフリング銃身までは確定。銃身長が未計測 → '+L.rifleBbl+'インチ以上なら通常のライフル、未満ならSBR。写真だけでは決められない。','usc5845');
        else if(f.bl<L.rifleBbl){nfa('SBR','SBR','短銃身ライフル（SBR）— § 5845(a)(3)');t('肩撃ち式・ライフリング銃身・銃身'+f.bl+'インチ ＜ '+L.rifleBbl+'インチ → 短銃身ライフル。','usc5845')}
        else if(f.oal==null)need('全長'),t('全長が未計測 → '+L.minOal+'インチ以上か未満かで結論が分かれるため、判定できない。','usc5845');
        else if(f.oal<L.minOal){nfa('SBR','SBR','ライフルから作られた武器 — § 5845(a)(4)');t('全長'+f.oal+'インチ ＜ '+L.minOal+'インチ → ライフルから作られた武器。','usc5845')}
        else{cat='RIFLE';cls='ライフル — GCA（Title I）の通常の銃器';t('肩撃ち式・ライフリング銃身・銃身'+f.bl+'インチ ≧ '+L.rifleBbl+'インチ、全長'+f.oal+'インチ ≧ '+L.minOal+'インチ'+(f.stk==='fold'||f.stk==='adj'?'（ストックを伸ばした状態で計測）':'')+' → 通常のライフル。',f.stk==='fold'?'nfahb2':'usc5845')}
      }else{
        if(f.ns&&f.bd>L.ddBore){nfa('DD','OTHER','デストラクティブ・デバイス — 非スポーツ用散弾銃、§ 5845(f)(2)');t('散弾銃の銃腔径'+f.bd+'インチ ＞ '+L.ddBore+'インチで、ATFがこのモデルを「スポーツ用途に特に適したもの」と認めていない → デストラクティブ・デバイス。','rul94_2')}
        else if(f.bl==null)need('銃身長（'+L.sgBbl+'インチ以上か未満か）'),t('肩撃ち式・滑腔銃身までは確定。銃身長が未計測 → '+L.sgBbl+'インチ以上なら通常のショットガン、未満ならSBS。写真だけでは決められない。','usc5845');
        else if(f.bl<L.sgBbl){nfa('SBS','SBS','短銃身散弾銃（SBS）— § 5845(a)(1)');t('肩撃ち式・滑腔銃身・銃身'+f.bl+'インチ ＜ '+L.sgBbl+'インチ → 短銃身散弾銃。','usc5845')}
        else if(f.oal==null)need('全長'),t('全長が未計測 → '+L.minOal+'インチ以上か未満かで結論が分かれるため、判定できない。','usc5845');
        else if(f.oal<L.minOal){nfa('SBS','SBS','散弾銃から作られた武器 — § 5845(a)(2)');t('全長'+f.oal+'インチ ＜ '+L.minOal+'インチ → 散弾銃から作られた武器。','usc5845')}
        else{cat='SHOTGUN';cls='ショットガン — GCA（Title I）の通常の銃器';t('肩撃ち式・滑腔銃身・銃身'+f.bl+'インチ ≧ '+L.sgBbl+'インチ、全長'+f.oal+'インチ ≧ '+L.minOal+'インチ。銃腔は1/2インチを超えるが、スポーツ用の散弾銃はデストラクティブ・デバイスの定義から除かれている。','usc5845')}
      }
    }else if(f.hist===null){need('製造履歴（最初からピストルとして製造されたか、ライフル・散弾銃を切り詰めたものか）');t('製造履歴が不明：工場製のピストルと、長物を切り詰めた銃とでは分類が異なる。','usc5845')}
    else if((f.hist==='cut-rifle'||f.hist==='cut-shotgun')&&(f.bl==null||f.oal==null)){
      const isR=f.hist==='cut-rifle',mn=isR?L.rifleBbl:L.sgBbl,nm=isR?'ライフル':'散弾銃',kk=isR?'SBR':'SBS',sec=isR?'§ 5845(a)(4)':'§ 5845(a)(2)';
      t(nm+'として製造され、現在はショルダーストックが付いていない → 「'+nm+'から作られた武器」に当たるかを、銃身長と全長で検討する。','usc5845');
      if(f.bl!=null&&f.bl<mn){nfa(kk,kk,nm+'から作られた武器 — '+sec);t('銃身'+f.bl+'インチ ＜ '+mn+'インチ → 全長を測るまでもなく、NFA上の「'+nm+'から作られた武器」。','usc5845')}
      else if(f.oal!=null&&f.oal<L.minOal){nfa(kk,kk,nm+'から作られた武器 — '+sec);t('全長'+f.oal+'インチ ＜ '+L.minOal+'インチ → 銃身長にかかわらず、NFA上の「'+nm+'から作られた武器」。','usc5845')}
      else{if(f.bl==null)need('銃身長（'+mn+'インチ以上か未満か）');if(f.oal==null)need('全長');
        t((f.bl==null?'銃身長':'全長')+(f.bl==null&&f.oal==null?'・全長':'')+'が未計測 → 銃身'+mn+'インチ未満または全長'+L.minOal+'インチ未満ならNFA品目になるため、判定できない。','usc5845')}}
    else if(f.hist==='cut-rifle'){
      if(f.bl<L.rifleBbl||f.oal<L.minOal){nfa('SBR','SBR','ライフルから作られた武器 — § 5845(a)(4)');t('ライフルから作られ、銃身'+f.bl+'インチ／全長'+f.oal+'インチが'+L.rifleBbl+'インチ／'+L.minOal+'インチを下回る → NFA上の「ライフルから作られた武器」。','usc5845')}
      else{cat='RIFLE';cls='ライフルから作られた武器（NFA基準以上）— GCAの銃器';t('ライフルから作られたが、銃身'+L.rifleBbl+'インチ以上・全長'+L.minOal+'インチ以上を保っている → NFAの対象外。','usc5845')}}
    else if(f.hist==='cut-shotgun'){
      if(f.bl<L.sgBbl||f.oal<L.minOal){nfa('SBS','SBS','散弾銃から作られた武器 — § 5845(a)(2)');t('散弾銃（かつてショルダーストックが付いていた）から作られ、銃身'+f.bl+'インチ／全長'+f.oal+'インチが'+L.sgBbl+'インチ／'+L.minOal+'インチを下回る → NFA上の「散弾銃から作られた武器」。','usc5845')}
      else{cat='SHOTGUN';cls='散弾銃から作られた武器（NFA基準以上）— GCAの銃器';t('散弾銃から作られたが、銃身'+L.sgBbl+'インチ以上・全長'+L.minOal+'インチ以上を保っている → NFAの対象外。','usc5845')}}
    else if(f.d==='pgo'){
      t('最初からピストルグリップのみで製造され、ショルダーストックを付けたことがない → 「shotgun」（肩から撃つことを意図した武器）ではないので、短銃身散弾銃にはなり得ない。','usc5845');
      if(f.oal==null)need('全長'),t('全長が未計測 → '+L.minOal+'インチ以上か未満かで結論が分かれるため、判定できない。','usc5845');
      else if(f.oal<L.minOal){nfa('AOW','AOW','AOW（その他の武器）— § 5845(e)');t('全長'+f.oal+'インチ ＜ '+L.minOal+'インチ → ATFは全長26インチ未満の武器を「身体に隠匿できる」ものとして扱う。ピストルでもリボルバーでもない → any other weapon。','usc5845')}
      else{cat='OTHER';cls='その他の銃器（ピストルグリップのみ）— GCAの銃器、NFAの対象外';t('全長'+f.oal+'インチ ≧ '+L.minOal+'インチ → ATFは隠匿可能な武器として扱わない → GCA上の「銃器」にとどまる（実際に隠匿して携行したり、短く切り詰めたりすればAOWになる）。','usc5845')}}
    else if(f.bore==='s'){nfa('AOW','AOW','AOW（その他の武器）— § 5845(e)');t('散弾（固定弾）を撃つよう設計された滑腔銃身のピストル・リボルバー → 「any other weapon」の定義に明記されている。','usc5845')}
    else if(f.vfg){
      t('ATFの解釈：バーティカルフォアグリップを付けたハンドガンは、片手で保持して撃つ設計ではなくなる → もはや「ピストル」ではない。','vfg2006');
      if(f.oal==null)need('全長'),t('全長が未計測 → '+L.minOal+'インチ以上か未満かで結論が分かれるため、判定できない。','usc5845');
      else if(f.oal<L.minOal){nfa('AOW','AOW','AOW（その他の武器）— § 5845(e)');t('隠匿可能（全長'+f.oal+'インチ ＜ '+L.minOal+'インチ）→ any other weapon。','vfg2006')}
      else{cat='OTHER';cls='その他の銃器 — GCAの銃器、NFAの対象外';t('全長'+f.oal+'インチ ≧ '+L.minOal+'インチ → GCA上の「銃器」にとどまる。','usc5845')}}
    else{cat='PISTOL';cls='ハンドガン（ピストル／リボルバー）— GCA（Title I）の通常の銃器';t('ライフリング銃身・片手で撃つ設計・ショルダーストック無し・バーティカルフォアグリップ無し → ピストル／リボルバー。ライフリングのあるピストルとリボルバーは「any other weapon」から明文で除外されている。','usc5845');
      if(f.stk==='brace')t('スタビライジング・ブレース：ブレース付きピストルを広くSBRとした2023年規則は取り消され、ATFも削除を提案済み。このルールではブレースをショルダーストックとして扱わない（ATFは条文に基づく個別判断の権限を保持）。','braceNprm')}
  }
  if(f.sup){items.push('SIL');t('装着されたサプレッサーは、それ自体がNFA上の「firearm」（§ 5845(a)(7)）。銃本体の類型は変わらない。','usc5845')}
  if(f.lch){const m=f.lch.mm;
    if(m==null){lchUnk=true;miss.push('ランチャーの口径（37mm信号用か、40mm擲弾用か）');t('ランチャーの口径が未確認 → 37/38mmの信号・ガス用（対人用弾薬なし）ならデストラクティブ・デバイスではないが、40mmの擲弾用などは銃腔径が1/2インチを超えるデストラクティブ・デバイス。どちらとも決められない。','rul95_3')}
    else if(m===37&&f.lch.ap!==true){t('37/38mmのガス・信号用ランチャーで、対人用弾薬を伴わない → 信号装置としてデストラクティブ・デバイスの定義から除外。','rul95_3');if(f.d==='launcher')cls='信号・ガス用ランチャー — デストラクティブ・デバイスではない'}
    else{items.push('DD');t('ランチャーの口径'+m+'mmは1/2インチを超え、武器である'+(m===37?'（対人用弾薬を伴う）':'')+' → デストラクティブ・デバイス。',m===37?'rul95_3':'usc5845');if(f.d==='launcher')cls='デストラクティブ・デバイス — § 5845(f)'}}
  // 法的地位：構成要素ごとに [下限,上限] を出し、全体は最大値。下限≠上限なら判定不能。
  const R=[unk?[0,2]:[0,0]],tags=[];
  for(const k of items){let r;
    if(k==='MG'){
      if(f.nfrtr==='none')r=[2,2,'unregMG'];
      else if(f.made!=null&&f.made>L.mgYear)r=[2,2,'post86'];
      else if(f.nfrtr===null&&f.made!=null&&f.made<L.mgYear){r=[1,2,'',1];if(!miss.includes(REGQ))miss.push(REGQ)}
      else if((f.made!=null&&f.made<L.mgYear)||f.nfrtr==='reg')r=[1,1,'mgT'];
      else{r=[1,2];miss.push('製造・登録の時期（'+L.mgCutoff+'より前に適法に登録されたか）')}
      t(r[3]?f.made+'年製（'+L.mgCutoff+'より前）だが、NFRTRへの登録の有無が不明 → 当時適法に登録されていれば譲渡可能、未登録なら禁制品。どちらとも決められない。':r[2]==='post86'?f.made+'年製（'+L.mgCutoff+'より後）→ § 922(o)により民間人は所持できない。':r[2]==='unregMG'?'NFRTRに登録なし → 禁制品の機関銃。事後登録はできない。':r[2]==='mgT'?L.mgCutoff+'より前に登録された機関銃 → 譲渡可能。NFAの枠内でのみ適法。':'製造・登録が'+L.mgCutoff+'より前か後か不明 → 譲渡可能か禁止かを決められない。','usc922')}
    else if(k==='DD'&&f.nfrtr===null){r=[1,2];if(!miss.includes(REGQ))miss.push(REGQ);t('デストラクティブ・デバイスにはNFAの登録・承認が現在も全面適用されるが、NFRTRへの登録の有無が不明 → 登録済みなら規制対象、未登録なら禁止。どちらとも決められない。','atfOL')}
    else if(k==='DD'){r=f.nfrtr==='none'?[2,2,'unregDD']:[1,1,'dd'];t(r[2]==='dd'?'デストラクティブ・デバイスは$200課税が維持されている → NFAの登録・承認が現在も全面適用。':'NFRTRに登録の無いデストラクティブ・デバイス → 所持は違法。',r[2]==='dd'?'atfOL':'usc5861')}
    else if(L.zeroTaxEnforced&&f.nfrtr===null){r=[1,2];if(!miss.includes(REGQ))miss.push(REGQ);t(NN(k)+'：2026年10月8日以前の運用ではATFの承認とNFRTRへの登録が必須だが、登録の有無が不明 → 登録済みなら規制対象、未登録なら禁止。どちらとも決められない。','usc5861')}
    else if(L.zeroTaxEnforced){r=f.nfrtr==='none'?[2,2,'unregCov']:[1,1,'covOld'];t(r[2]==='covOld'?NN(k)+'：ATFの承認とNFRTRへの登録があって初めて適法。':NN(k)+'でNFRTRに登録なし → 所持は違法。','usc5861')}
    else{r=[1,1,'cov'];t(NN(k)+'：今もNFAが定義する「firearm」だが$0課税品目 — ATFは2026年10月9日以降、NFAの承認・登録要件を執行していない'+(f.nfrtr==='none'?'（そのため、このルールでは「登録なし」でも禁止にはならない）':'')+'。GCA、Form 20、州法は引き続き適用。','atf2026')}
    R.push(r);if(r[2]&&!tags.includes(r[2]))tags.push(r[2])}
  if(lchUnk)R.push([0,1]);
  const lo=Math.max(...R.map(r=>r[0])),hi=Math.max(...R.map(r=>r[1])),status=lo===hi?STATUS[lo]:'INSUFFICIENT';
  if(!items.length&&!unk&&!lchUnk&&f.d!=='non'&&!f.ant)t('NFA品目を含まない → 連邦の登録は不要。GCAの通常のルールのみ（州法は異なり得る）。','usc921');
  if(unk){cat=null;cls='判定不能'}
  const refs=[];T.forEach(x=>{if(x[1]&&!refs.includes(x[1]))refs.push(x[1])});tags.forEach(g=>COND_REFS[g].forEach(c=>{if(!refs.includes(c))refs.push(c)}));
  return{cat,cls,status,trace:T,missing:miss,conds:status==='INSUFFICIENT'?[]:tags.map(g=>COND[g]),nfa:items.map(k=>NFA_NAME[k]),refs};
}
