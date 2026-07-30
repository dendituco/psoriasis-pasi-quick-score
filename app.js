import {
  AREA_LABELS,
  REGIONS,
  calculatePasi,
  calculateRegionScore,
  formatPasiBand,
} from "./pasi.js";
import { writeResultToClipboard } from "./copy.js";

const SIGNS = Object.freeze([
  {
    key: "erythema",
    name: "红斑",
    hint: "与邻近正常皮肤比较，以该区域代表性皮损的平均表现判断",
  },
  {
    key: "induration",
    name: "浸润／皮损增厚",
    hint: "观察并触诊皮损隆起程度，以该区域平均表现判断",
  },
  {
    key: "scaling",
    name: "鳞屑",
    hint: "以该区域皮损表面鳞屑的平均程度判断",
  },
]);

const INTENSITY_LABELS = Object.freeze([
  "无",
  "轻微",
  "中等",
  "明显",
  "非常明显",
]);

const elements = Object.freeze({
  intro: document.querySelector("#intro"),
  assessment: document.querySelector("#assessment"),
  result: document.querySelector("#result"),
  regionView: document.querySelector("#region-view"),
  stepLabel: document.querySelector("#step-label"),
  liveTotal: document.querySelector("#live-total"),
  progress: document.querySelector(".progress-track"),
  progressBar: document.querySelector("#progress-bar"),
  backButton: document.querySelector("#back-button"),
  nextButton: document.querySelector("#next-button"),
  resultScore: document.querySelector("#result-score"),
  resultBand: document.querySelector("#result-band"),
  breakdown: document.querySelector("#breakdown"),
  copyButton: document.querySelector("#copy-button"),
  manualCopy: document.querySelector("#manual-copy"),
  copyOutput: document.querySelector("#copy-output"),
});

function freshScores() {
  return Object.fromEntries(
    REGIONS.map(({ id }) => [
      id,
      { erythema: 0, induration: 0, scaling: 0, area: 0 },
    ]),
  );
}

let scores = freshScores();
let step = 0;

function showOnly(id) {
  for (const section of [elements.intro, elements.assessment, elements.result]) {
    section.hidden = section.id !== id;
  }
}

function scoreButtons(key, labels, selected) {
  return labels
    .map(
      (label, value) => `
        <button
          type="button"
          class="score-choice${selected === value ? " selected" : ""}"
          data-key="${key}"
          data-value="${value}"
          aria-pressed="${selected === value}"
        >
          <strong>${value}</strong>
          <span>${label}</span>
        </button>
      `,
    )
    .join("");
}

function renderRegion() {
  const region = REGIONS[step];
  const current = scores[region.id];
  const regionScore = calculateRegionScore(current, region.weight);

  elements.stepLabel.textContent = `第 ${step + 1}/4 步 · ${region.name}`;
  elements.liveTotal.textContent = `PASI ${calculatePasi(scores).toFixed(1)}`;
  elements.progress.setAttribute("aria-valuenow", String(step + 1));
  elements.progressBar.style.width = `${(step + 1) * 25}%`;

  elements.regionView.innerHTML = `
    <div class="region-title">
      <div>
        <p>区域 ${String(step + 1).padStart(2, "0")} · 权重 ${region.weight}</p>
        <h2>${region.name}</h2>
      </div>
      <div class="region-subtotal">
        <span>区域小计</span>
        <strong>${regionScore.toFixed(1)}</strong>
      </div>
    </div>

    <div class="scoring-fields">
      ${SIGNS.map(
        (sign) => `
          <fieldset class="score-field">
            <legend>
              <span>${sign.name}</span>
              <small>${sign.hint}</small>
            </legend>
            <div class="choice-grid intensity-grid">
              ${scoreButtons(
                sign.key,
                INTENSITY_LABELS,
                current[sign.key],
              )}
            </div>
          </fieldset>
        `,
      ).join("")}

      <fieldset class="score-field area-field">
        <legend>
          <span>该区域皮损面积</span>
          <small>按当前身体区域的受累比例选择，并非全身体表面积</small>
        </legend>
        <div class="choice-grid area-grid">
          ${scoreButtons("area", AREA_LABELS, current.area)}
        </div>
      </fieldset>
    </div>
  `;

  elements.backButton.disabled = step === 0;
  elements.nextButton.innerHTML =
    step === REGIONS.length - 1
      ? "查看结果 <span aria-hidden=\"true\">→</span>"
      : "下一步 <span aria-hidden=\"true\">→</span>";
}

function resultText() {
  const total = calculatePasi(scores);
  const lines = REGIONS.map((region) => {
    const current = scores[region.id];
    const subtotal = calculateRegionScore(current, region.weight);
    return `${region.name}：${subtotal.toFixed(1)}（红斑${current.erythema}，增厚${current.induration}，鳞屑${current.scaling}，面积${current.area}）`;
  });

  return [
    `银屑病 PASI：${total.toFixed(1)}`,
    `${formatPasiBand(total)}（PASI维度参考）`,
    ...lines,
    "提示：本结果仅为PASI维度参考，不能单独代替银屑病诊断或综合严重程度判定。",
  ].join("\n");
}

function renderResult() {
  const total = calculatePasi(scores);
  elements.resultScore.textContent = total.toFixed(1);
  elements.resultBand.textContent =
    `${formatPasiBand(total)}（PASI维度参考）`;
  elements.breakdown.innerHTML = REGIONS.map((region) => {
    const current = scores[region.id];
    const subtotal = calculateRegionScore(current, region.weight);
    return `
      <div class="breakdown-row">
        <div>
          <strong>${region.name}</strong>
          <span>
            红斑 ${current.erythema} · 增厚 ${current.induration} ·
            鳞屑 ${current.scaling} · 面积 ${current.area}
          </span>
        </div>
        <b>${subtotal.toFixed(1)}</b>
      </div>
    `;
  }).join("");
  showOnly("result");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function copyResult() {
  const originalLabel = "复制结果";
  const copied = await writeResultToClipboard(resultText(), {
    modernWrite: (text) => {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      return navigator.clipboard.writeText(text);
    },
  });
  elements.copyButton.textContent = copied ? "已复制" : "请长按复制";

  if (!copied) {
    elements.copyOutput.value = resultText();
    elements.manualCopy.hidden = false;
    elements.copyOutput.focus();
    elements.copyOutput.select();
  }

  window.setTimeout(() => {
    elements.copyButton.textContent = originalLabel;
  }, 1600);
}

elements.regionView.addEventListener("click", (event) => {
  const button = event.target.closest("[data-key]");
  if (!button) return;

  const region = REGIONS[step];
  scores[region.id][button.dataset.key] = Number(button.dataset.value);
  renderRegion();
});

document.querySelector("#start-button").addEventListener("click", () => {
  showOnly("assessment");
  renderRegion();
});

elements.backButton.addEventListener("click", () => {
  if (step > 0) {
    step -= 1;
    renderRegion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

elements.nextButton.addEventListener("click", () => {
  if (step < REGIONS.length - 1) {
    step += 1;
    renderRegion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    renderResult();
  }
});

elements.copyButton.addEventListener("click", copyResult);

document.querySelector("#close-copy-button").addEventListener("click", () => {
  elements.manualCopy.hidden = true;
});

document.querySelector("#reset-button").addEventListener("click", () => {
  scores = freshScores();
  step = 0;
  elements.manualCopy.hidden = true;
  showOnly("assessment");
  renderRegion();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
