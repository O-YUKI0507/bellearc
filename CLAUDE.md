# Bellearc_STAY サイト（bellearcstay.com）

静的な HTML/CSS/JS。GitHub Pages（公開リポジトリ O-YUKI0507/bellearc）、独自ドメイン bellearcstay.com（DNS はお名前.com。MX は Google のメールなので消さない）。

## 進め方
- 返事はすべて日本語。結論を先に、短く。直す前に修正案を見せる。
- コミット：`git -c user.name=O-YUKI0507 -c user.email=180204929+O-YUKI0507@users.noreply.github.com commit`
- 公開（`git push origin HEAD`）は外に出る操作なので、毎回依頼者に確かめる。公開後は curl で本番に届いたか確かめる（反映に1〜数分）。

## 出してよいもの・いけないもの
- KYO-NETSU の導入先の会社名・会社のロゴは絶対に出さない。アプリ名「KYO-NETSU」とアイコンは出してよい（2026-12-02 導入先が了承）。
- Bellearc のロゴ（assets/bellearc-logo.jpeg）は加工しない。検索用アイコン（icon-48.png・icon-192.png・apple-touch-icon.png・favicon.ico）と og-image.jpg は、ロゴの絵を変えずに背景色 #B9C5EB の余白を足したもの。
- ふたりんくの素材の元 `~/Desktop/Claude Code/futari` は読むだけ。中身を絶対に変えない。「AI」が出る画面は使わない。
- kyo-netsu/privacy/ は App Store の申請に使っている URL。消さない・場所を変えない。

## 名前と文章
- 検索に出すサイト名は「Bellearc_STAY」（title・og:site_name・WebSite の構造化データ）。トップのタイトルは「Bellearc_STAY｜仕事の流れに、ちょうどいい道具を。」
- 読み「ベルアーク」は検索のためだけに使う：meta description・構造化データ・会社概要の名称の1か所。本文やタイトルに何度も書かない。
- 会社の説明は「仕事や暮らしで使うアプリを、自社で企画・開発・提供しています。」（全ページのフッターも同じ）
- お知らせの記事は事実だけ。審査中・準備中のアプリを「公開した」と書かない。導入先の会社名を書かない。
- ページを足したら：sitemap.xml・お知らせの一覧・トップのお知らせ・フッターのリンクを直し、依頼者に Search Console でサイトマップの送り直しと URL のインデックス登録のリクエストを頼む。

## デザイン
- Apple などは「考え方」だけを参考にし、色・部品は独自にする（著作権に配慮）。
- 色だけで意味を伝えない。文字の色の対比は、明るい表示・暗い表示の両方で 4.5 以上。
- `.reveal`（読み進めると現れる）は、最初の一画面に出るもの（見出し・トップのアプリの一覧）には付けない。
- 動画は見えている間だけ再生し、動きを減らす設定では止める。
- 全ページの `<body>` の頭に、後ろでゆっくり漂う色のにじみ `<div class="bg-mist" aria-hidden="true">`（span 3つ）を置く。ページを足したら同じものを入れる。色を濃くするときは、全部重なった所でも文字の対比 4.5 以上を計算で確かめる。
- 文字の色は3段階：見出し `--text`、小見出し `--sub`、本文 `--body`（補足は `--muted`）。詳細ページの本文は、見出しごとに `<section class="card reveal">` に入れる。
- 折り返し：`site.js` が、50文字までの短い文（見出し・箇条書きなど）を言葉の切れ目で折り返す（Chrome は auto-phrase、Safari などは「の・を・に・、」などの後ろに `<wbr>` を自動で入れる）。長い段落はふつうの折り返しで両端をそろえる。HTML に `<wbr>` を手で書かない。

## 守り
- 外部の読み込みはしない（フォント・計測・広告もなし）。
- 全ページの CSP：`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests`
- HTML に `style=` 属性・`<style>`・インラインの JS を書かない。`innerHTML`・`eval` を使わない。
- CSS・JS を変えたら、全ページの `style.css?v=N`・`site.js?v=N` の番号を上げる（今は style v=12、site.js v=6）。番号を上げたらこの行も直す。

## 確かめ方
- このフォルダで `python3 -m http.server 8765` を動かし、アプリ内のブラウザでパソコン（1280×800）とスマホ（375×812）の両方を見る。
- 終わったらサーバーを止め、ブラウザの大きさを戻す。
- iPhone の Safari での見え方は、iOS シミュレーターの Safari で確かめる。CSP の `upgrade-insecure-requests` が手元の http を https に変えてしまうので、確認用の写し（その1行を外したもの）を scratchpad に作り、別のポート番号で配信して見る。

## 残っていること
- メールのなりすまし対策（DNS の SPF・DKIM・DMARC）は未対応。お名前.com で依頼者が設定する。
- HSTS と frame-ancestors は GitHub Pages では付けられないため、そのままにすると決めた。
