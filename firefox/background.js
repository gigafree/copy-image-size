
const MENU_ID = "copy-image-size";

browser.runtime.onInstalled.addListener(() => {
  browser.menus.create({
    id: MENU_ID,
    title: "画像サイズをコピー",
    contexts: ["image"],
  });
});

browser.menus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  try {
    const size = await getImageSize(info, tab);
    if (!size) throw new Error("画像サイズを取得できませんでした");
    const { template = DEFAULT_TEMPLATE } = await browser.storage.sync.get("template");
    const text = applyTemplate(template, size);
    await copyText(text, tab);
    await notify(tab, `コピーしました: ${text}`, true);
  } catch (e) {
    console.error(e);
    await notify(tab, "画像サイズをコピーできませんでした", false);
  }
});

// ツールバーのアイコンを押すと設定画面を開く
browser.action.onClicked.addListener(() => browser.runtime.openOptionsPage());

// 画像のあるフレーム → ページ本体 → アドオン側 の順に試す
async function getImageSize(info, tab) {
  for (const frameId of new Set([info.frameId ?? 0, 0])) {
    try {
      const [res] = await browser.scripting.executeScript({
        target: { tabId: tab.id, frameIds: [frameId] },
        func: measureInPage,
        args: [info.srcUrl],
      });
      if (res?.result) return res.result;
    } catch {
      // スクリプトを実行できないページ(アドオンのページなど)
    }
  }
  return loadImageSize(info.srcUrl);
}

// ページ内で実行される関数
async function measureInPage(src) {
  // srcsetの画像はページ上の要素だとnaturalWidthが補正されるため、
  // 同じURLを読み込み直して実際のピクセル数を得る
  const size = await new Promise((resolve) => {
    const img = new Image();
    const done = () =>
      resolve(img.naturalWidth ? { width: img.naturalWidth, height: img.naturalHeight } : null);
    img.onload = done;
    img.onerror = () => resolve(null);
    setTimeout(done, 8000);
    img.src = src;
  });
  if (size) return size;
  const el = [...document.images].find((i) => i.currentSrc === src || i.src === src);
  return el?.naturalWidth ? { width: el.naturalWidth, height: el.naturalHeight } : null;
}

// Firefoxのバックグラウンドスクリプトは画面を持つため、ここでも画像を読み込める
function loadImageSize(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () =>
      resolve(img.naturalWidth ? { width: img.naturalWidth, height: img.naturalHeight } : null);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function copyText(text, tab) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch (e) {
    console.warn("バックグラウンドでのコピーに失敗。ページ内で再試行します", e);
  }
  const [res] = await browser.scripting.executeScript({
    target: { tabId: tab.id },
    func: copyInPage,
    args: [text],
  });
  if (!res?.result) throw new Error("クリップボードに書き込めませんでした");
}

// ページ内で実行される関数
function copyInPage(text) {
  const t = document.createElement("textarea");
  t.value = text;
  t.style.cssText = "position:fixed;top:-1000px;opacity:0";
  document.documentElement.append(t);
  t.select();
  const ok = document.execCommand("copy");
  t.remove();
  return ok;
}

async function notify(tab, message, ok) {
  try {
    await browser.scripting.executeScript({
      target: { tabId: tab.id },
      func: showToast,
      args: [message, ok],
    });
  } catch {
    // ページに表示できない場合はツールバーのアイコンで知らせる
    await browser.action.setBadgeText({ text: ok ? "OK" : "!" });
    setTimeout(() => browser.action.setBadgeText({ text: "" }), 2000);
  }
}

// ページ内で実行される関数
function showToast(message, ok) {
  const id = "__copy-image-size-toast";
  document.getElementById(id)?.remove();
  const el = document.createElement("div");
  el.id = id;
  el.textContent = message;
  el.style.cssText = `all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483647;
    padding:10px 16px;border-radius:8px;color:#fff;background:${ok ? "#202124" : "#b3261e"};
    font:14px/1.5 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35);pointer-events:none`;
  document.documentElement.append(el);
  setTimeout(() => el.remove(), 2000);
}
