importScripts("format.js");

const MENU_ID = "copy-image-size";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: "画像サイズをコピー",
    contexts: ["image"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  try {
    const size = await getImageSize(info, tab);
    if (!size) throw new Error("画像サイズを取得できませんでした");
    const { template = DEFAULT_TEMPLATE } = await chrome.storage.sync.get("template");
    const text = applyTemplate(template, size);
    await sendToOffscreen({ type: "copy", text });
    await notify(tab, `コピーしました: ${text}`, true);
  } catch (e) {
    console.error(e);
    await notify(tab, "画像サイズをコピーできませんでした", false);
  }
});

// ツールバーのアイコンを押すと設定画面を開く
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

// 画像のあるフレーム → ページ本体 → 拡張機能側 の順に試す
async function getImageSize(info, tab) {
  for (const frameId of new Set([info.frameId ?? 0, 0])) {
    try {
      const [res] = await chrome.scripting.executeScript({
        target: { tabId: tab.id, frameIds: [frameId] },
        func: measureInPage,
        args: [info.srcUrl],
      });
      if (res?.result) return res.result;
    } catch {
      // 別ドメインのiframeなど、スクリプトを実行できない場所
    }
  }
  return sendToOffscreen({ type: "measure", src: info.srcUrl });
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

let creating;
async function sendToOffscreen(message) {
  if (!(await chrome.offscreen.hasDocument())) {
    creating ??= chrome.offscreen
      .createDocument({
        url: "offscreen.html",
        reasons: ["CLIPBOARD"],
        justification: "画像サイズをクリップボードにコピーするため",
      })
      .finally(() => (creating = undefined));
    await creating;
  }
  const res = await chrome.runtime.sendMessage({ target: "offscreen", ...message });
  if (message.type === "copy" && !res) throw new Error("クリップボードに書き込めませんでした");
  return res;
}

async function notify(tab, message, ok) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: showToast,
      args: [message, ok],
    });
  } catch {
    // ページに表示できない場合はツールバーのアイコンで知らせる
    await chrome.action.setBadgeText({ text: ok ? "OK" : "!" });
    setTimeout(() => chrome.action.setBadgeText({ text: "" }), 2000);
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
