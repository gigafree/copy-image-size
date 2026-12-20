chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.target !== "offscreen") return;

  if (msg.type === "copy") {
    const t = document.getElementById("t");
    t.value = msg.text;
    t.select();
    sendResponse(document.execCommand("copy"));
    return;
  }

  if (msg.type === "measure") {
    const img = new Image();
    img.onload = () =>
      sendResponse(img.naturalWidth ? { width: img.naturalWidth, height: img.naturalHeight } : null);
    img.onerror = () => sendResponse(null);
    img.src = msg.src;
    return true; // 非同期で応答する
  }
});
