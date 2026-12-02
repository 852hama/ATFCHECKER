# クレジット・ライセンス

## 持ち込み鑑定（β）で読み込む第三者ソフトウェア・モデル

利用者が「AIで外観を推定する」を押したときにだけ、ブラウザが下記を取得します（リポジトリには同梱していません）。

| 名称 | 用途 | ライセンス | 取得元 |
|---|---|---|---|
| [Transformers.js](https://github.com/huggingface/transformers.js) 4.3.2（`@huggingface/transformers`） | ブラウザ内でのモデル実行 | Apache-2.0（npm レジストリ記載） | cdn.jsdelivr.net |
| ONNX Runtime Web（Transformers.js に同梱） | WebAssembly 推論 | MIT（npm レジストリ記載） | cdn.jsdelivr.net |
| [Xenova/clip-vit-base-patch32](https://huggingface.co/Xenova/clip-vit-base-patch32)（OpenAI CLIP ViT-B/32 の ONNX 変換、コミット `6b7c5237…`） | 画像の特徴抽出（画像側のみ・8bit量子化・約89MB） | MIT（モデルカード記載） | huggingface.co とその配信CDN |

`assets/js/scan-labels.js` には、同モデルのテキスト側（fp32）で事前計算した 135 句の埋め込みベクトルを収録しています。

## キャラクター画像

`assets/img/agent.webp` は、本サイトの依頼者から提供された画像の背景を透過加工したものです。公開にあたっては、権利者の許諾の範囲内でご利用ください（差し替える場合は同名のファイルを置き換えます）。

## 写真（107点）

クイズの写真は Wikimedia Commons から、各ファイルのライセンスに基づいて直接読み込んでいます（リポジトリには同梱していません）。「再現イメージ」「トリミング」と注記したものだけは、加工して `assets/js/data.js` に埋め込んでいます。同じ一覧はサイト内の「出典・クレジット」にも表示されます。

| 問題 | ファイル（出典ページ） | 作者 | ライセンス | 加工 |
|---|---|---|---|---|
| Glock 17 | [Glock 17 (6825676904).jpg](https://commons.wikimedia.org/wiki/File:Glock_17_(6825676904).jpg) | Askild Antonsen | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| Glock 17 | [Glock 17 Gen 5 Gun white bg crop.png](https://commons.wikimedia.org/wiki/File:Glock_17_Gen_5_Gun_white_bg_crop.png) | Tony Webster (original image), LeoPavouk (derived work) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| Glock 17 | [Glock 17 (transparent background).jpg](https://commons.wikimedia.org/wiki/File:Glock_17_(transparent_background).jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| Smith & Wesson Model 686 | [Smith and Wesson 686.jpg](https://commons.wikimedia.org/wiki/File:Smith_and_Wesson_686.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| Taurus Judge | [Taurus Judge Magnum noBG.jpg](https://commons.wikimedia.org/wiki/File:Taurus_Judge_Magnum_noBG.jpg) | HarveyHenkelmann | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Ruger 10/22 カービン | [Ruger-1022.jpg](https://commons.wikimedia.org/wiki/File:Ruger-1022.jpg) | Dictouray at English Wikipedia | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | リサイズのみ |
| M1 ガーランド | [M1 Garand rifle - USA - 30-06 - Armémuseum.jpg](https://commons.wikimedia.org/wiki/File:M1_Garand_rifle_-_USA_-_30-06_-_Arm%C3%A9museum.jpg) | Armémuseum (The Swedish Army Museum) | Public domain | リサイズのみ |
| M1 ガーランド | [Springfield Armory M1 Garand Rifle-NMAH-AHB2015q026946.jpg](https://commons.wikimedia.org/wiki/File:Springfield_Armory_M1_Garand_Rifle-NMAH-AHB2015q026946.jpg) | The Smithsonian Institution | Public domain | リサイズのみ |
| Barrett M82A1 | [Barrett M82.jpg](https://commons.wikimedia.org/wiki/File:Barrett_M82.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| Barrett M82A1 | [Dutch Barrett M82A1.jpg](https://commons.wikimedia.org/wiki/File:Dutch_Barrett_M82A1.jpg) | Staffotografen Directie Voorlichting Ministerie van Defensie | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| FN PS90 | [PS90.jpg](https://commons.wikimedia.org/wiki/File:PS90.jpg) | Metroplex at English Wikipedia | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | リサイズのみ |
| Kel-Tec KSG | [Kel-tec KSG1.jpg](https://commons.wikimedia.org/wiki/File:Kel-tec_KSG1.jpg) | Mesa Tactical | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| Kel-Tec KSG | [Kel-tec KSG2.jpg](https://commons.wikimedia.org/wiki/File:Kel-tec_KSG2.jpg) | Mesa Tactical | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| Stoeger コーチガン | [Stoeger-Coach-Gun.jpg](https://commons.wikimedia.org/wiki/File:Stoeger-Coach-Gun.jpg) | Picanox | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Stag Arms Stag-6.8（AR-15型） | [Stag Arms Stag 6.8.jpg](https://commons.wikimedia.org/wiki/File:Stag_Arms_Stag_6.8.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| M1A1 カービン（空挺モデル） | [M1 carbin with folding stock-IMG 6561-white.jpg](https://commons.wikimedia.org/wiki/File:M1_carbin_with_folding_stock-IMG_6561-white.jpg) | Rama | [CC BY-SA 3.0 fr](https://creativecommons.org/licenses/by-sa/3.0/fr/deed.en) | リサイズのみ |
| WASR-10＋Slide Fire製バンプストック | [Slide Fire Solutions Slidefire Stock on a GP WASR-10 AK-47 (no watermark).JPG](https://commons.wikimedia.org/wiki/File:Slide_Fire_Solutions_Slidefire_Stock_on_a_GP_WASR-10_AK-47_(no_watermark).JPG) | WASR | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| FN ブローニング・ハイパワー「カピタン」＋板型ストック | [Pistolet semi-automatique FN-Browning Grande Puissance 1935 Capitan avec crosse d'épaule 01.jpg](https://commons.wikimedia.org/wiki/File:Pistolet_semi-automatique_FN-Browning_Grande_Puissance_1935_Capitan_avec_crosse_d%27%C3%A9paule_01.jpg) | Gabon100 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Bates & Dittus TBL-37（37mm フレアランチャー） | [37mm flare launcher1.JPG](https://commons.wikimedia.org/wiki/File:37mm_flare_launcher1.JPG) | Bates & Dittus LLC | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| Glockピストル＋CAA Micro RONIキット | [Micro RONI kit - Right.jpg](https://commons.wikimedia.org/wiki/File:Micro_RONI_kit_-_Right.jpg) | יאיר צפורי | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Glockピストル＋CAA Micro RONIキット | [Micro RONI kit - Left.jpg](https://commons.wikimedia.org/wiki/File:Micro_RONI_kit_-_Left.jpg) | יאיר צפורי | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| KRISS Vector SBR | [KRISS Vector SBR 9mm semi-automatic, bullet casings on the floor.jpg](https://commons.wikimedia.org/wiki/File:KRISS_Vector_SBR_9mm_semi-automatic,_bullet_casings_on_the_floor.jpg) | Alexis Jazz | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| Ruger Mark IV 22/45 Lite＋サプレッサー | [Ruger Standard Mark IV 22-45 Lite (55329608114).jpg](https://commons.wikimedia.org/wiki/File:Ruger_Standard_Mark_IV_22-45_Lite_(55329608114).jpg) | Mitch Barrie | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Knight's Armament SR-25＋サプレッサー | [SR-25 pic02.jpg](https://commons.wikimedia.org/wiki/File:SR-25_pic02.jpg) | Zachi Evenor and User:MathKnight | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| Serbu Super-Shorty | [My Serbu.jpg](https://commons.wikimedia.org/wiki/File:My_Serbu.jpg) | Bluejames19 | Public domain | リサイズのみ |
| Ithaca Auto & Burglar Gun モデルA | [Ithaca-auto-burglar.jpg](https://commons.wikimedia.org/wiki/File:Ithaca-auto-burglar.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| 切り詰めた水平二連散弾銃（「ルパラ」） | [Lupara.jpg](https://commons.wikimedia.org/wiki/File:Lupara.jpg) | Bluedog | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | リサイズのみ |
| Saiga-12K | [Saiga 12K.JPG](https://commons.wikimedia.org/wiki/File:Saiga_12K.JPG) | Hrd10 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| Saiga-12K | [Saiga-12K 2013.jpg](https://commons.wikimedia.org/wiki/File:Saiga-12K_2013.jpg) | ARMS_&_Hunting_2013_exhibition_(529-01).jpg: Vitaly V. Kuzmin derivative work: Markscheide | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| Armsel Striker（Striker-12／Streetsweeper型） | [Armsel Striker no background.png](https://commons.wikimedia.org/wiki/File:Armsel_Striker_no_background.png) | Rama | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | リサイズのみ |
| Armsel Striker（Striker-12／Streetsweeper型） | [Armsel Striker.jpg](https://commons.wikimedia.org/wiki/File:Armsel_Striker.jpg) | Amendola90 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| M79 グレネードランチャー | [M79 Grenade Launcher (7414625716).jpg](https://commons.wikimedia.org/wiki/File:M79_Grenade_Launcher_(7414625716).jpg) | U.S. Air Force | Public domain | リサイズのみ |
| Ingram MAC-10＋サプレッサー | [MAC10.jpg](https://commons.wikimedia.org/wiki/File:MAC10.jpg) | Mike Cumpston (Mcumpston at English Wikipedia) | Public domain | リサイズのみ |
| Colt M16A1 | [M16A1 brimob.jpg](https://commons.wikimedia.org/wiki/File:M16A1_brimob.jpg) | Dragunova | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) | リサイズのみ |
| Colt M4 カービン | [PEO M4 Carbine RAS M68 CCO.png](https://commons.wikimedia.org/wiki/File:PEO_M4_Carbine_RAS_M68_CCO.png) | PEO Soldier (U.S. Army) | Public domain | リサイズのみ |
| M4 カービン＋M203 グレネードランチャー | [M4 Carbine with M203 Grenade Launcher (7414626424).jpg](https://commons.wikimedia.org/wiki/File:M4_Carbine_with_M203_Grenade_Launcher_(7414626424).jpg) | U.S. Air Force | Public domain | リサイズのみ |
| FN P90 | [FN-P90 2.jpg](https://commons.wikimedia.org/wiki/File:FN-P90_2.jpg) | The RedBurn | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| FN P90 | [P90 Cyprus.jpg](https://commons.wikimedia.org/wiki/File:P90_Cyprus.jpg) | eLNuko | Public domain | リサイズのみ |
| Glock 18C | [Glock 18C.jpg](https://commons.wikimedia.org/wiki/File:Glock_18C.jpg) | AmmuNation | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| 機関銃化装置（「Glockスイッチ」「スイフトリンク」） | [PMF-GlockSwitchAndSwiftLink.png](https://commons.wikimedia.org/wiki/File:PMF-GlockSwitchAndSwiftLink.png) | U.S. Department of Justice, Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| FN M249 Para | [PEO M249 Para ACOG.jpg](https://commons.wikimedia.org/wiki/File:PEO_M249_Para_ACOG.jpg) | PEO Soldier (U.S. Army) | Public domain | リサイズのみ |
| AA-12（Auto Assault-12） | [AA-12.jpg](https://commons.wikimedia.org/wiki/File:AA-12.jpg) | Mulhollant | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| Heckler & Koch MP5K-PDW | [MP5K Submachine Gun (7414624602) noBG.png](https://commons.wikimedia.org/wiki/File:MP5K_Submachine_Gun_(7414624602)_noBG.png) | U.S. Air Force (background removed by a Commons contributor) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Beretta 93R | [Beretta 93r modern.jpg](https://commons.wikimedia.org/wiki/File:Beretta_93r_modern.jpg) | Mrclean47 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| スチェッキン APS＋ホルスターストック | [Stechkin APS.jpg](https://commons.wikimedia.org/wiki/File:Stechkin_APS.jpg) | Vitaly V. Kuzmin | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| MP 40 | [MP 40 AYF 3.JPG](https://commons.wikimedia.org/wiki/File:MP_40_AYF_3.JPG) | Quickload at English Wikipedia | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| MP 40 | [MP 40 AYF 2.JPG](https://commons.wikimedia.org/wiki/File:MP_40_AYF_2.JPG) | Quickload at English Wikipedia | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| M14 ライフル | [M14 rifle - USA - 7,62x51mm - Armémuseum noBG.png](https://commons.wikimedia.org/wiki/File:M14_rifle_-_USA_-_7,62x51mm_-_Arm%C3%A9museum_noBG.png) | Armémuseum (The Swedish Army Museum) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| RPG-7 ランチャー＋PG-7 ロケット弾 | [RPG-7 detached.jpg](https://commons.wikimedia.org/wiki/File:RPG-7_detached.jpg) | Michal Maňas | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5) | リサイズのみ |
| AK型ライフル（AKMタイプ） | [AKM automatkarbin, Ryssland - 7,62x39mm - Armémuseum.jpg](https://commons.wikimedia.org/wiki/File:AKM_automatkarbin,_Ryssland_-_7,62x39mm_-_Arm%C3%A9museum.jpg) | Armémuseum (The Swedish Army Museum) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| Bushmaster XM15-E2S（M4型カービン） | [M4gery.jpg](https://commons.wikimedia.org/wiki/File:M4gery.jpg) | Mika Järvinen | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| IMI Uzi サブマシンガン | [UZI Submachine Gun (7414624230).jpg](https://commons.wikimedia.org/wiki/File:UZI_Submachine_Gun_(7414624230).jpg) | U.S. Air Force | Public domain | リサイズのみ |
| IMI Uzi サブマシンガン | [Uzi of the israeli armed forces.jpg](https://commons.wikimedia.org/wiki/File:Uzi_of_the_israeli_armed_forces.jpg) | Uziel Galishto | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| 「メアーズレッグ」型レバーアクション（Rossi Ranch Hand系） | [MareLeg.JPG](https://commons.wikimedia.org/wiki/File:MareLeg.JPG) | Mike - Μολὼν λαβέ | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| Palmetto State Armory「Mixtape Vol. 1」ARピストル＋ブレース | [Palmetto State Armory Mixtape Vol. 1.jpg](https://commons.wikimedia.org/wiki/File:Palmetto_State_Armory_Mixtape_Vol._1.jpg) | Efeesh | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| Kel-Tec P50＋ブレース | [Lel-Kek P50.jpg](https://commons.wikimedia.org/wiki/File:Lel-Kek_P50.jpg) | east718 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| AR-15型ピストル＋サプレッサー | [AR-15 style pistol with suppressor and weapon light in the dark.jpg](https://commons.wikimedia.org/wiki/File:AR-15_style_pistol_with_suppressor_and_weapon_light_in_the_dark.jpg) | Bradley Lanphear for CAT Outdoors | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| CZ Scorpion EVO 3 S1（ストック付き） | [CZ EVO 3 S1 left.jpg](https://commons.wikimedia.org/wiki/File:CZ_EVO_3_S1_left.jpg) | Costas-1963 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| CZ Scorpion EVO 3 S1（ストック付き） | [CZ EVO 3 S1 right.jpg](https://commons.wikimedia.org/wiki/File:CZ_EVO_3_S1_right.jpg) | Costas-1963 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| CZ Scorpion EVO 3 A1 | [CZ SCORPION EVO 3 A1.jpg](https://commons.wikimedia.org/wiki/File:CZ_SCORPION_EVO_3_A1.jpg) | Land68 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| B&T APC9K（米陸軍 Sub Compact Weapon） | [B&T APC 9 K side profile.jpg](https://commons.wikimedia.org/wiki/File:B%26T_APC_9_K_side_profile.jpg) | PEO Soldier | Public domain | リサイズのみ |
| Kel-Tec PLR-16 | [PLR-16.JPG](https://commons.wikimedia.org/wiki/File:PLR-16.JPG) | Izord | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | リサイズのみ |
| Ruger Charger | [Ruger Charger with Swift pistol scope.jpg](https://commons.wikimedia.org/wiki/File:Ruger_Charger_with_Swift_pistol_scope.jpg) | Rdmenotte | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| Thompson/Center Contender（ピストル構成） | [Thompson Center Contender.jpg](https://commons.wikimedia.org/wiki/File:Thompson_Center_Contender.jpg) | Mike Searson at English Wikipedia | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| Cobray M11/9（半自動） | [Flickr - ~Steve Z~ - Cobray M11.jpg](https://commons.wikimedia.org/wiki/File:Flickr_-_~Steve_Z~_-_Cobray_M11.jpg) | Stephen Z | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | リサイズのみ |
| MAC-11A1（M11A1） | [MAC11.jpg](https://commons.wikimedia.org/wiki/File:MAC11.jpg) | IkapitanzurseeI at English Wikipedia | Public domain | リサイズのみ |
| IMI Uzi ピストル | [UZI pistol.jpg](https://commons.wikimedia.org/wiki/File:UZI_pistol.jpg) | Fotikon | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| IMI マイクロ Uzi | [Uzi-p1030098.jpg](https://commons.wikimedia.org/wiki/File:Uzi-p1030098.jpg) | Rama | [CC BY-SA 2.0 fr](https://creativecommons.org/licenses/by-sa/2.0/fr/deed.en) | リサイズのみ |
| Steyr SPP | [Steyr SPP.jpg](https://commons.wikimedia.org/wiki/File:Steyr_SPP.jpg) | Naireland | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Steyr SPP | [Steyr SPP 9mmPara 008.jpg](https://commons.wikimedia.org/wiki/File:Steyr_SPP_9mmPara_008.jpg) | Spectrums | Public domain | リサイズのみ |
| Steyr TMP | [Steyr TMP 9mmPara 001.jpg](https://commons.wikimedia.org/wiki/File:Steyr_TMP_9mmPara_001.jpg) | Spectrums | Public domain | リサイズのみ |
| 玩具（Nerf）風に塗装したGlock 17 | [再現イメージ（実物の写真ではありません）](https://commons.wikimedia.org/wiki/File:Glock_17_(transparent_background).jpg) | 原画像：U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives（Glock 17）／着色加工：本ゲーム | Public domain（原画像） | ATF提供のパブリックドメイン画像を青・オレンジに着色した再現イメージ |
| Nerf ブラスター（スポンジ弾の玩具） | [Nerf Shockwave.jpg](https://commons.wikimedia.org/wiki/File:Nerf_Shockwave.jpg) | Ich, Gabriel | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Nerf ブラスター（スポンジ弾の玩具） | [Toy Guns in Pile.jpg](https://commons.wikimedia.org/wiki/File:Toy_Guns_in_Pile.jpg) | Noah Wulf | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| 東京マルイ MP5A4（電動エアソフトガン） | [Tokyo Marui MP5A4 Airsoft AEG.jpg](https://commons.wikimedia.org/wiki/File:Tokyo_Marui_MP5A4_Airsoft_AEG.jpg) | Dwt110 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| AK-74M型 エアソフトガン | [AK-74M airsoft 01.jpg](https://commons.wikimedia.org/wiki/File:AK-74M_airsoft_01.jpg) | Алексей Трефилов | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Glock 18C型 エアソフトガン（レーザーサイト付き） | [Airsoft Glock 18C with laser sight.JPG](https://commons.wikimedia.org/wiki/File:Airsoft_Glock_18C_with_laser_sight.JPG) | BrokenSphere | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| 12ポンド・ナポレオン砲（前装式野砲） | [12-Pound-Napoleon-Cannon-01.jpg](https://commons.wikimedia.org/wiki/File:12-Pound-Napoleon-Cannon-01.jpg) | Veggies | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| Colt 1851 Navy 複製（Pietta製・パーカッション式） | [Pietta 1851 Navy (23903809062).jpg](https://commons.wikimedia.org/wiki/File:Pietta_1851_Navy_(23903809062).jpg) | James Case from Philadelphia, Mississippi, U.S.A. | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| ガトリング砲（手回し式・1875年型） | [Gatling Gun 7859.jpg](https://commons.wikimedia.org/wiki/File:Gatling_Gun_7859.jpg) | Chris Light | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| ガトリング砲（手回し式・1875年型） | [Gatling gun 1865.jpg](https://commons.wikimedia.org/wiki/File:Gatling_gun_1865.jpg) | Max Smith (Megapixie) | Public domain | リサイズのみ |
| M134 ミニガン | [Karabin maszynowy M134 Minigun na MSPO 2021.jpg](https://commons.wikimedia.org/wiki/File:Karabin_maszynowy_M134_Minigun_na_MSPO_2021.jpg) | Narodowe Centrum Badań i Rozwoju | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | リサイズのみ |
| ペンガン（ペン型の単発銃） | [Pen gun.jpg](https://commons.wikimedia.org/wiki/File:Pen_gun.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| 杖銃（ケインガン） | [Cane gun.jpg](https://commons.wikimedia.org/wiki/File:Cane_gun.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| 携帯電話型の4連発銃 | [Four-barreled cell phone gun.jpg](https://commons.wikimedia.org/wiki/File:Four-barreled_cell_phone_gun.jpg) | U.S. Army Training and Doctrine Command | Public domain | リサイズのみ |
| Marble's Game Getter（銃身15インチ） | [Marble’s Game Getter.png](https://commons.wikimedia.org/wiki/File:Marble%E2%80%99s_Game_Getter.png) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| Welrod Mk II（消音ピストル） | [Welrod Mk II (6825681888).jpg](https://commons.wikimedia.org/wiki/File:Welrod_Mk_II_(6825681888).jpg) | Askild Antonsen | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | リサイズのみ |
| AR-15 ロワーレシーバー（単体） | [Mil-Spec AR-15 lower receiver right side view.jpg](https://commons.wikimedia.org/wiki/File:Mil-Spec_AR-15_lower_receiver_right_side_view.jpg) | Thewellman | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| FGC-9（3Dプリント製 9mmカービン） | [JStark1809s FGC-9 MkI Protoype Left Side.png](https://commons.wikimedia.org/wiki/File:JStark1809s_FGC-9_MkI_Protoype_Left_Side.png) | JStark1809 / Deterrence Dispensed | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| FGC-9（3Dプリント製 9mmカービン） | [FGC-9 MKII Stingray.png](https://commons.wikimedia.org/wiki/File:FGC-9_MKII_Stingray.png) | hotsauce | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| 3Dプリント製フレームのトカレフ型ピストル | [TTBell2020.jpg](https://commons.wikimedia.org/wiki/File:TTBell2020.jpg) | PB2020Bell | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| フォースド・リセット・トリガー（FRT） | [ATF-FRT.jpg](https://commons.wikimedia.org/wiki/File:ATF-FRT.jpg) | U.S. Department of Justice, Bureau of Alcohol, Tobacco, Firearms, and Explosives. | Public domain | リサイズのみ |
| Mossberg 590 Shockwave／Remington 870 Tac-14 | [Mitch Barrie - flickr - Rifles and shotguns.png](https://commons.wikimedia.org/wiki/File:Mitch_Barrie_-_flickr_-_Rifles_and_shotguns.png) | Mitch Barrie | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | 原画像の下半分をトリミング（CC BY-SA 2.0、同一ライセンスで継承） |
| Springfield Armory M1A ナショナルマッチ | [SA M1A NM.jpg](https://commons.wikimedia.org/wiki/File:SA_M1A_NM.jpg) | Michael Sullivan | Public domain | リサイズのみ |
| Ruger Mini-14 GB | [Ruger Mini-14 GB NB.jpg](https://commons.wikimedia.org/wiki/File:Ruger_Mini-14_GB_NB.jpg) | Jan Hrdonka. Edited by Dybdal | Public domain | リサイズのみ |
| SVD ドラグノフ | [SVD Dragunov.jpg](https://commons.wikimedia.org/wiki/File:SVD_Dragunov.jpg) | Hokos | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Winchester Model 1894 | [Winchester Mod 1894.jpg](https://commons.wikimedia.org/wiki/File:Winchester_Mod_1894.jpg) | Hmaag | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| Franchi SPAS-12 | [Franchi SPAS-12 Shotgun.JPG](https://commons.wikimedia.org/wiki/File:Franchi_SPAS-12_Shotgun.JPG) | Joguwa86 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
| Ruger 10/22（タクティカル・シャーシ仕様） | [Ruger-10-22-rifle--Police-OpenDay-005.jpg](https://commons.wikimedia.org/wiki/File:Ruger-10-22-rifle--Police-OpenDay-005.jpg) | MathKnight | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| Mauser C96「ブルームハンドル」＋木製ホルスターストック | [Pistol, automatic (AM 1936.321-22).jpg](https://commons.wikimedia.org/wiki/File:Pistol,_automatic_(AM_1936.321-22).jpg) | Waffenfabrik Mauser Oberndorf | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | リサイズのみ |
| 切り詰めたWinchester Model 1887（レバーアクション散弾銃） | [Sawed off winchester shottie.jpg](https://commons.wikimedia.org/wiki/File:Sawed_off_winchester_shottie.jpg) | Bradosh | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| 銃身を切り詰めた単身散弾銃（Shinkosha・日本製） | [Shinkosha short barrel shotgun.jpg](https://commons.wikimedia.org/wiki/File:Shinkosha_short_barrel_shotgun.jpg) | U.S. Bureau of Alcohol, Tobacco, Firearms and Explosives | Public domain | リサイズのみ |
| Thompson M1A1 サブマシンガン | [Thompson M1A1 SMG.jpg](https://commons.wikimedia.org/wiki/File:Thompson_M1A1_SMG.jpg) | Joe Mabel | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| Heckler & Koch MP5 | [Heckler & Koch MP5-1.jpg](https://commons.wikimedia.org/wiki/File:Heckler_%26_Koch_MP5-1.jpg) | Heckler_&_Koch_MP5.jpg: Samuli Silvennoinen derivative work: Hic et nunc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | リサイズのみ |
| Heckler & Koch MP7 | [HK MP7 Bundeswehr noBG.png](https://commons.wikimedia.org/wiki/File:HK_MP7_Bundeswehr_noBG.png) | KrisfromGermany | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | リサイズのみ |
| Steyr AUG | [Steyr AUG 5,56 mm.JPG](https://commons.wikimedia.org/wiki/File:Steyr_AUG_5,56_mm.JPG) | MoserB | Public domain | リサイズのみ |
| Škorpion vz. 61 | [Sa vz 61 Škorpion.jpg](https://commons.wikimedia.org/wiki/File:Sa_vz_61_%C5%A0korpion.jpg) | Land68 | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | リサイズのみ |
