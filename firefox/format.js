// 書式の定義。オプション画面とバックグラウンドの両方から使います。
const DEFAULT_TEMPLATE = "{width}x{height}";
const PRESETS = [
  "{width}x{height}",
  "{width}×{height}",
  "{width} x {height}",
  "{width}, {height}",
  'width="{width}" height="{height}"',
  "width: {width}px; height: {height}px;",
];

function applyTemplate(template, { width, height }) {
  return template
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\{width\}|\{w\}/gi, width)
    .replace(/\{height\}|\{h\}/gi, height);
}
