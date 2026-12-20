const api = globalThis.browser ?? chrome;
const SAMPLE = { width: 1200, height: 800 };

const presetsBox = document.getElementById("presets");
const customRadio = document.getElementById("customRadio");
const customInput = document.getElementById("custom");
const preview = document.getElementById("preview");
const status = document.getElementById("status");

// PRESETS / applyTemplate / DEFAULT_TEMPLATE は format.js で定義
init();

async function init() {
  for (const t of PRESETS) {
    const label = document.createElement("label");
    label.className = "opt";
    const radio = Object.assign(document.createElement("input"), { type: "radio", name: "fmt", value: t });
    const code = document.createElement("code");
    code.textContent = applyTemplate(t, SAMPLE);
    label.append(radio, code);
    presetsBox.append(label);
  }

  const { template = DEFAULT_TEMPLATE } = await api.storage.sync.get("template");
  const preset = [...document.querySelectorAll('input[name="fmt"]')].find((r) => r.value === template);
  if (preset && preset !== customRadio) {
    preset.checked = true;
  } else {
    customRadio.checked = true;
    customInput.value = template;
  }
  refresh(false);

  document.addEventListener("change", (e) => {
    if (e.target.name === "fmt") {
      if (customRadio.checked && !customInput.value) customInput.value = DEFAULT_TEMPLATE;
      if (customRadio.checked) customInput.focus();
      refresh(true);
    }
  });
  customInput.addEventListener("input", () => refresh(true));
}

function currentTemplate() {
  const checked = document.querySelector('input[name="fmt"]:checked');
  return checked === customRadio ? customInput.value : checked.value;
}

let timer;
function refresh(save) {
  customInput.disabled = !customRadio.checked;
  const template = currentTemplate();
  const ok = /\{(width|w|height|h)\}/i.test(template);
  preview.textContent = applyTemplate(template, SAMPLE).replace(/\n/g, "↵").replace(/\t/g, "⇥");
  if (!save) return;
  clearTimeout(timer);
  if (!ok) {
    status.textContent = "{width} か {height} を入れてください(保存されていません)";
    return;
  }
  status.textContent = "";
  timer = setTimeout(async () => {
    await api.storage.sync.set({ template });
    status.textContent = "保存しました";
  }, 300);
}
