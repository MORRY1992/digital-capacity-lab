const number = (id,label,value,min,max,step='any') =>
  `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="number" inputmode="${step==='1'?'numeric':'decimal'}" min="${min}" max="${max}" step="${step}" required value="${value}"></div>`;
const charges = (prefix,title) => `<fieldset><legend>${title}</legend><div class="form-grid">
  ${number(prefix+'monthly','月額平均（円）','',0,1000000,1)}
  ${number(prefix+'initial','初期費用（円）',0,0,10000000,1)}
  ${number(prefix+'extra','その他の総額（円）',0,0,10000000,1)}
  ${number(prefix+'discount','確実な割引総額（円）',0,0,10000000,1)}
</div></fieldset>`;

export const uploadPage = `<div class="wrap send">
<div class="breadcrumbs"><a href="/">ホーム</a> ／ 送信時間</div>
<section class="tool-heading">
<p class="eyebrow">04 / UPLOAD</p>
<h1>動画の送信、あと何分？</h1>
<p class="lead">動画のアップロード時間を、原本と軽量版で比較します。軽量版は書き出しの時間も含めます。</p>
<div class="examples" aria-label="入力例">
<button class="secondary-button" data-example>旅の素材 10 GB</button>
<button class="secondary-button" data-example>短い動画 150 MB</button>
<button class="secondary-button" data-example>納品用 2 GB</button>
</div>
</section>
<a id="send-jump" href="#report" hidden></a>
<noscript>計算にはJavaScriptが必要です。</noscript>
<div class="workspace">
<form class="panel" id="send-form" autocomplete="off">
<p id="handover" role="status">初期値は例です。上り速度には実測した値を使ってください。</p>
<div class="form-grid">
${number('amount','合計容量',10,0.000000000001,100000000)}
<div class="field"><label for="unit">容量の単位</label><select id="unit" name="unit">
<option>GB</option><option>MB</option><option>GiB</option><option>MiB</option></select></div>
${number('speed','上り速度（Mbps）',20,0.01,100000)}
${number('deadline','残り時間（分）',30,0.01,10080)}
${number('ratio','軽量版の容量比（%）',25,0.01,100)}
${number('prep','書き出し時間（分）',14,0,10080)}
${number('alternate','比較する上り（Mbps）',100,0.01,100000)}
</div>
<p class="hint">容量比25%なら原本の4分の1。比較する速度は、別の回線などで原本を送る場合の仮定です。</p>
<button class="primary" type="submit">この条件で計算する</button>
<p id="send-error" role="alert"></p>
<a href="/storage/">撮影時間や写真の枚数から容量を調べる →</a>
</form>
<section class="panel result" id="report" tabindex="-1" aria-live="polite" hidden>
<h2 id="send-head"></h2>
<div aria-label="今回の計算条件"><p id="send-amount"></p><p id="send-speed"></p><p id="send-deadline"></p></div>
<p>一定速度での試算。再送・接続準備・送信先の処理時間は含みません。</p><div class="big" id="send-main"></div>
<p class="secondary" id="send-rate"></p>
<div id="send-bars"></div>
<p>白い縦線が締切です。オレンジは時間を超える場合です。</p>
<p id="breakdown"></p><p id="send-limit"></p>
<strong id="recommend"></strong>
</section></div>
<details class="panel" id="home-compare">
<summary>自宅で何度も遅いときは？　回線の24か月総額を比較</summary>
<p>まず同じ端末で時間帯を変え、有線接続とWi-Fiを比較。送信先の上限や混雑も調べます。旅先で一度遅かっただけでは、自宅の回線を替える理由にはなりません。</p>
<p>比較する際は、提供エリア、建物の配線方式、工事日、上りの条件を先に確認。広告の最大速度は実測値とは異なります。</p>
<form id="costs" autocomplete="off">
<h2>今から24か月の支払い見込み</h2>
<p>税込・円単位で入力。月額には必須オプションも含めます。工事費の残額や今の契約をやめる費用などは、発生する方の「その他」に合計して入れます。月額に含めた費用・割引は二重に入れないでください。不明な金額は見積もりで確認しましょう。</p>
<div class="workspace">${charges('a','現在のまま')}${charges('b','乗り換え候補')}</div>
<button type="submit" class="primary">支払総額を比較する</button>
<p id="cost-result" role="status"></p></form>
<p>24か月総額 ＝ 月額平均 × 24 ＋ 初期費用 ＋ その他の総額 − 割引総額。入力した費用だけの比較です。例えば月額が500円下がっても、初期費用が18,000円かかれば、ほかの条件が同じなら24か月で6,000円高くなります。</p>
<p>確認例　<a href="https://www.au.com/internet/mansion/typeG/" rel="noreferrer">au公式の速度に関する注意</a> ／ <a href="https://www.au.com/support/service/internet/procedure/contract/cancel/" rel="noreferrer">解約時の費用</a>（通常の参考リンク）</p>
</details>
<section class="callout"><h2>10 GBを30分で送りたいとき</h2>
<p>上り20 Mbpsで原本は1時間6分40秒。2.5 GBにすると送信は16分40秒ですが、書き出しに14分かかると合計30分40秒です。先に必要なカットだけを送れないか、相手に確認してみましょう。</p>
<details><summary>計算方法と範囲</summary>
<p>秒数 ＝ バイト数 × 8 ÷（上りMbps × 1,000,000）。軽量版は容量比を掛けた送信秒数に書き出し時間を加えます。必要な上り速度は原本のビット数を残り秒数と100万で割ります。所要時間は秒単位、必要速度は小数第2位まで切り上げ。差が1秒未満の余裕は「余裕なし」とします。</p>
<p>1バイト〜100 TB、速度0.01〜100,000 Mbps、残り0.01〜10,080分、容量比0.01〜100%、書き出し0〜10,080分。一定速度での試算で、再送・接続準備・送信先での処理は含みません。速度測定、圧縮、ファイルの送信や保存は行いません。</p></details></section>
</div>`;
