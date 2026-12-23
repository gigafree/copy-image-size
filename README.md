# 画像サイズをコピー (Copy Image Size)
<img width="440" height="464" alt="screenshot" src="https://github.com/user-attachments/assets/1c608c8d-8895-4300-a328-ef768e911814" />

[日本語](#日本語) | [English](#english)

ウェブページ上で右クリックした画像の元のサイズ(幅×高さ)を、クリップボードにコピーするブラウザ拡張機能です。Chrome版とFirefox版があります。

A browser extension that copies the original dimensions (width × height) of a right-clicked image to the clipboard. Available for Chrome and Firefox.

---

## 日本語

### 特長

- 画像を右クリックして「画像サイズをコピー」を選ぶだけで、`1200x800` のようにコピーできます
- ページ上の表示サイズではなく、**画像ファイル自体のピクセル数**をコピーします(縮小・拡大表示されている画像でも正確です)
- コピーする書式を設定画面で変更できます
- コピーすると、画面右下に結果が表示されます
- データの収集や外部への送信は一切行いません

### インストール

#### Firefox

[Firefox Add-ons](https://addons.mozilla.org/ja/firefox/addon/copy-image-size/ "Copy Image Size") からインストールしてください。Firefox 140 以降に対応しています（デスクトップ版のみ）。

#### Chrome

1. このリポジトリをダウンロードし、`chrome` フォルダを、消さない場所に置きます
2. Chromeで `chrome://extensions` を開き、右上の「デベロッパーモード」をオンにします
3. 「パッケージ化されていない拡張機能を読み込む」を押し、`chrome` フォルダを選びます

Chrome 116 以降に対応しています。

### 使い方

1. 画像を右クリックし、「画像サイズをコピー」を選びます
2. 好きな場所に貼り付けます

### 書式の設定

ツールバーの拡張機能アイコンをクリックすると、設定画面が開きます。

| 選べる書式 | コピーされる例 |
| --- | --- |
| `{width}x{height}`(既定) | `1200x800` |
| `{width}×{height}` | `1200×800` |
| `{width} x {height}` | `1200 x 800` |
| `{width}, {height}` | `1200, 800` |
| `width="{width}" height="{height}"` | `width="1200" height="800"` |
| `width: {width}px; height: {height}px;` | `width: 1200px; height: 800px;` |

「自分で書式を入力」を選ぶと、自由な書式を指定できます。

- `{width}` は幅に、`{height}` は高さに置き換わります
- `\n` は改行、`\t` はタブになります
- 例: `{width}px × {height}px` → `1200px × 800px`

設定は入力と同時に保存され、ブラウザの同期機能で他の端末にも引き継がれます。

### 注意

- CSSの背景画像や、透明な要素が上に重なっている画像では、右クリックメニューが表示されないことがあります
- サイトが縮小版の画像を読み込んでいる場合は、その縮小版のサイズがコピーされます

### フォルダ構成

```
copy-image-size/
├── README.md
├── LICENSE
├── chrome/     Chrome版(Manifest V3, Service Worker + Offscreen Document)
└── firefox/    Firefox版(Manifest V3, Event Page)
```

`format.js`、`options.html`、`options.js` は両方の版で共通です。変更するときは両方を同じ内容にしてください。

Firefox版をAMOに提出するときは、`firefox` フォルダの**中身**を選んでZIPにします(ZIPのいちばん上に `manifest.json` が来るようにします)。

### 不具合の報告・要望

[Issues](../../issues) からお知らせください。

### ライセンス

[MIT License](LICENSE)

---

## English

### Features

- Right-click an image and choose "画像サイズをコピー" (Copy image size) to copy its size, such as `1200x800`
- Copies the **actual pixel dimensions of the image file**, not its displayed size, so it stays accurate even when the image is scaled on the page
- The copy format can be changed in the settings
- A small notice in the bottom-right corner confirms what was copied
- Collects and sends no data

### Installation

#### Firefox

<!-- Replace this line with a link to the add-on page once it is published on AMO -->
Install it from Firefox Add-ons (addons.mozilla.org). Requires Firefox 140 or later (desktop only).

#### Chrome

1. Download this repository and keep the `chrome` folder somewhere permanent
2. Open `chrome://extensions` in Chrome and turn on "Developer mode" (top right)
3. Click "Load unpacked" and select the `chrome` folder

Requires Chrome 116 or later.

### Usage

1. Right-click an image and choose "画像サイズをコピー"
2. Paste it wherever you like

The menu and settings page are currently in Japanese only.

### Format settings

Click the extension icon in the toolbar to open the settings.

| Format | Example output |
| --- | --- |
| `{width}x{height}` (default) | `1200x800` |
| `{width}×{height}` | `1200×800` |
| `{width} x {height}` | `1200 x 800` |
| `{width}, {height}` | `1200, 800` |
| `width="{width}" height="{height}"` | `width="1200" height="800"` |
| `width: {width}px; height: {height}px;` | `width: 1200px; height: 800px;` |

Choose "自分で書式を入力" (custom format) to write your own:

- `{width}` and `{height}` are replaced with the numbers
- `\n` becomes a line break and `\t` a tab
- Example: `{width}px × {height}px` → `1200px × 800px`

Settings are saved as you type and synced to your other devices through the browser's sync.

### Notes

- The menu may not appear for CSS background images or for images covered by a transparent element
- If a site loads a smaller version of an image, the size of that smaller version is copied

### Repository layout

```
copy-image-size/
├── README.md
├── LICENSE
├── chrome/     Chrome version (Manifest V3, service worker + offscreen document)
└── firefox/    Firefox version (Manifest V3, event page)
```

`format.js`, `options.html` and `options.js` are shared by both versions; keep them identical when making changes.

To submit the Firefox version to AMO, zip the **contents** of the `firefox` folder so that `manifest.json` is at the top level of the ZIP.

### Bug reports and requests

Please use [Issues](../../issues).

### License

[MIT License](LICENSE)
