# ATF：合法か、違法か？ — 連邦銃器法 分類クイズ（非公式パロディ）

写真と調書から、銃器が米国連邦法（NFA／GCA）でどう分類されるかを当てるクイズです。手元の写真をブラウザ内のAIが鑑定する「持ち込み鑑定（β）」つき。
**ATF・米国司法省その他いかなる政府機関とも無関係の、非公式パロディです。法的助言ではありません。**

ビルド不要の静的サイトです。このフォルダの中身をそのまま GitHub Pages に置けば動きます。

## 1. GitHub Pages で公開する

1. GitHub で **Public（公開）** のリポジトリを作ります。GitHub Free の場合、Pages が使えるのは公開リポジトリです（GitHub Docs: "GitHub Pages is available in public repositories with GitHub Free …"）。
2. このフォルダの**中身**をリポジトリにアップロードします。`index.html` が**リポジトリの直下**に来るようにしてください（フォルダごと1階層深く置くと表示されません）。アップロード後、リポジトリのファイル一覧の最上位に `index.html` と `assets` が並んでいれば正しい配置です。
   - ブラウザから：リポジトリの画面でファイルをアップロードします（通常は「Add file」→「Upload files」。`assets` フォルダごとドラッグ＆ドロップできます）。ブラウザからの追加は1ファイル 25 MiB までですが、本サイトの最大ファイルは約 220 KB です。
   - git から：
     ```bash
     git init && git add . && git commit -m "Publish"
     git branch -M main
     git remote add origin https://github.com/<ユーザー名>/<リポジトリ名>.git
     git push -u origin main
     ```
3. リポジトリの **Settings** → サイドバーの **Pages** → 「Build and deployment」の「Source」で **Deploy from a branch** を選び、ブランチ（例：`main`）とフォルダ **`/ (root)`** を選んで **Save**。
4. 反映まで最大10分ほどかかります（GitHub Docs: "It can take up to 10 minutes for changes to your site to publish"）。公開URLは `https://<ユーザー名>.github.io/<リポジトリ名>/` です。公開したサイトは、インターネット上の誰でも閲覧できます。

補足
- `.nojekyll` は Jekyll の処理を省くための空ファイルです。名前が `.` で始まる隠しファイルなので、macOS の Finder などからドラッグ＆ドロップすると漏れることがあります。漏れても動作します：GitHub Pages と同じ依存関係を再現する `github-pages` gem（v233：Jekyll 3.10.0・既定テーマ jekyll-theme-primer 0.6.0）で `.nojekyll` 無しのビルドをローカルで再現し、`index.html` と `assets/` 以下の全ファイルが1バイトも変わらずに出力されることを確認しました（GitHub 上の実ビルドそのものではありません）。`_` で始まるファイル名、Liquid 記法、既定テーマが生成する `assets/css/style.css` と重なるパスは使っていません。その場合は `CREDITS.html` と既定テーマの `assets/css/style.css` が余分に生成されますが、サイトの表示には影響しません。あとから足す場合は、リポジトリの「Add file」から `.nojekyll` という名前の空ファイルを作成します。
- すべて相対パスなので、`https://<ユーザー名>.github.io/<リポジトリ名>/` のようなサブパスでも、独自ドメインでも動きます（サブパスでの動作は自動テスト済み）。
- 更新したのに古い表示のままのときは、`index.html` 内の `?v=20261202a` を新しい値に書き換えてください（ブラウザのキャッシュ対策）。

## 2. ローカルで確認する

`index.html` をダブルクリックで開けば動きます（クイズ・持ち込み鑑定とも。Chromium で確認）。ローカルサーバーを使う場合は `python -m http.server 8000` を実行して `http://localhost:8000/` を開きます。

## 3. ファイル構成

```
index.html                 画面の骨組み（これが入口）
.nojekyll                  Jekyll を無効化する空ファイル（任意）
assets/css/site.css        スタイル
assets/js/law.js           法律：基準値・出典（CITES）・判定ロジック classify()
assets/js/data.js          クイズの問題（QUESTIONS）と写真の出典（IMAGES）
assets/js/app.js           クイズ本体（進行・演出・音・記録）
assets/js/scan.js          持ち込み鑑定（写真 → AI → 調書 → 判定）
assets/js/scan-labels.js   AI用のラベルと事前計算済みベクトル（鑑定でAIを使うときだけ読み込み）
assets/img/agent.webp      ATF捜査官のキャラクター画像
assets/img/favicon.svg     アイコン
README.md / CREDITS.md     この説明／クレジット・ライセンス
```

## 4. 持ち込み鑑定（β）について

しくみ：① 写真を選ぶ → ② AIが外観から種類を推定（任意）→ ③ 写真では分からない事実（発射機構・銃身長・全長・登録の有無）を調書に入力 → ④ クイズと同じ `classify()` が分類を判定。
**合法・違法をAIが決めることはありません。** 決め手の事実が不明なら結果は「情報不足」になります。

- **写真は送信しません。** 画像の処理はすべてブラウザ内（WebAssembly）で行い、保存もしません。自動テストで、写真を選んでから結果が出るまでの通信が GET のみ（POST などの送信なし）であることを確認しています。
- **外部への通信**：「AIで外観を推定する」を押したときにだけ、`cdn.jsdelivr.net`（Transformers.js 4.3.2）と `huggingface.co` およびその配信CDN（モデル約89MB）からファイルを取得します。取得先には通常のウェブアクセスと同じくIPアドレスなどが伝わります。2回目以降はブラウザのキャッシュが使われます。押さなければ通信は発生せず、手入力だけで判定できます。
- **読み込みに失敗した場合**（オフライン、社内フィルタ、広告ブロッカーなど）は、その旨を表示して手入力に切り替えられます（自動テスト済み）。
- **AIの精度（実測）**：調整に使っていない写真52枚で、第1候補の大分類が正しかったのは 62%（95%信頼区間 48〜74%）、上位3候補に正解が含まれたのは 90%（同 79〜96%）。クイズ収録の107枚（紛らわしい銃が多い。緩い基準）では 75%／93%。銃以外の写真29枚はすべて「銃器には見えません」と判定。散弾銃とライフルの見分けは特に苦手で、ペン型などの偽装銃は銃として認識できません。あくまで入力の補助です。
- **動作環境**：WebAssembly に対応した現行のブラウザ。モデルの展開に数百MBのメモリを使うため（ヘッドレス Chromium での実測：タブのメモリ使用量が約 140 MB から最大約 700 MB に増加）、メモリの少ない端末では失敗することがあります。iPhone の HEIC 画像は Safari 以外では読めないことがあります（JPEG/PNG に変換してください）。
- 対象は米国連邦法のみです。州法・地方条例、日本の銃刀法など米国外の法令は対象外です。

### AIの設定（`assets/js/scan.js` 冒頭の `SCAN_AI`）

ライブラリの版（4.3.2）とモデルのコミットを固定しています。モデルを自分のリポジトリから配信したい場合は、`models/Xenova/clip-vit-base-patch32/` に `config.json`・`preprocessor_config.json`・`onnx/vision_model_quantized.onnx` を置き、`localModelPath:'models/'` と設定します（自動テスト済み）。ONNXファイルは約89MBあり、ブラウザからのアップロード上限（25 MiB）を超えるため、git での push が必要です（50 MiB超は警告、100 MiB超は拒否 — GitHub Docs「About large files on GitHub」）。また、GitHub Pages の帯域の目安は月 100 GB（ソフトリミット）で、モデルを自分で配信すると初回ダウンロード約1,100回分でこれに達します。特別な理由がなければ、既定（Hugging Face から取得）のままにしてください。

## 5. カスタマイズ

- **問題を足す**：`assets/js/data.js` の `IMAGES` と `QUESTIONS` に1件ずつ追加します。正解は `classify()` が事実（`f`）から導き、`x` は自己テスト用の期待値です。ページ下部の「データ自己テスト」が全問合格になっていることを確認してください。
- **法改正に追従する**：`assets/js/law.js` の `RULESETS`／`CITES`／`classify()` を編集します。
- **キャラクターを差し替える**：`assets/img/agent.webp` を置き換えます（背景透過の縦長画像）。
- **効果音を差し替える**：`assets/js/law.js` の `SOUND_FILES` に相対パスを入れます。

## 6. 公開にあたっての注意

- 画面上部・フッターの「公式サイトではありません」「非公式パロディ」の表示は消さないでください。GitHub は、Acceptable Use Policies に沿ったパロディや風刺を概ね認めていますが（GitHub Impersonation ポリシー）、他者や組織を誤認させる表示は禁止されています。本サイトは配色とレイアウトを参考にしただけで、ロゴは自作です。ATF の紋章・ロゴや、公式サイトの画面・デザイン素材は使っていません。クイズ写真 107 点のうち 12 点は、Wikimedia Commons で作者が ATF、ライセンスがパブリックドメインと記載されている写真で、出典を表示して使っています（うち 1 点は着色加工した再現イメージ）。
- GitHub Docs「GitHub Pages limits」は、既存サイトの複製を学習目的で作る場合の条件として "you must write the code yourself, the site must not collect any user data, and you must include a prominent disclaimer on the site indicating that the project is not associated with the original and was only created for educational purposes" を挙げています。本サイトは複製ではありませんが、コードは独自実装で、利用者のデータを収集せず（記録はブラウザ内の localStorage のみ）、非公式である旨を常時表示しています。改変する場合も、この3点は保ってください。
- GitHub Pages の上限：公開サイトは 1 GB まで、帯域は月 100 GB（ソフトリミット）。商取引を主目的とするサイトには使えません（GitHub Docs「GitHub Pages limits」）。本サイトは約 0.6 MB です。
- クイズの写真は Wikimedia Commons から直接読み込みます（クレジットはサイト内「出典・クレジット」と `CREDITS.md`）。キャラクター画像は依頼者提供のものです。公開前に利用許諾の範囲をご確認ください。
- 判定ルールは 2026-12-01 に確認した内容です（ATF「Update to NFA Transfer Guidance」のページは 2026-12-02 に再確認し、最終更新日は 2026-11-16 のままでした）。現行ルールセットが前提にしている不執行方針は執行上の裁量によるもので、ATF 自身が、状況の変化により執行が再開され得ると説明しています。

## 7. 検証結果（2026-12-02）

- データ自己テスト：190／190（95問 × 2ルールセット）。エンジン改修後も、全問の判定結果・判定過程・出典が改修前と完全に一致。
- 持ち込み鑑定のロジック：期待結果つき90ケース合格、入力の全組み合わせ 1,016,040 通りで例外・空の判定過程・出典欠落なし。
- ブラウザ自動テスト（ヘッドレス Chromium。`/<リポジトリ名>/` に相当するサブパスで配信）：クイズ3モード（全問正解で 1700 点、全問不正解で 0 点になる採点を含む）、持ち込み鑑定（手入力／写真＋AI／サンプル）、突入演出、不正なファイル、CDN 遮断時の代替動作、モデルの自己ホスト、スマホ幅（390px）で横スクロールなし、`file://` での動作。コンソールエラーは 0 件（CDN を意図的に遮断した試験を除く）、テスト全体を通じて GET 以外の通信は 0 件。
- `.nojekyll` を外した状態の Jekyll ビルド（`github-pages` gem v233 によるローカル再現）：成功。サイトのファイルはすべて無変更で出力。
- 未検証：実際の GitHub Pages へのデプロイ、Safari・Firefox、スマートフォン実機。
