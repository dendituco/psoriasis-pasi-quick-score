export const REGIONS = Object.freeze([
  { id: "head", name: "头部", weight: 0.1 },
  { id: "upper", name: "上肢", weight: 0.2 },
  { id: "trunk", name: "躯干", weight: 0.3 },
  { id: "lower", name: "下肢", weight: 0.4 },
]);

export const AREA_LABELS = Object.freeze([
  "无皮损",
  "1%～9%",
  "10%～29%",
  "30%～49%",
  "50%～69%",
  "70%～89%",
  "90%～100%",
]);

function requireInteger(value, minimum, maximum, label) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new RangeError(`${label}必须是${minimum}～${maximum}之间的整数`);
  }
}

export function calculateRegionScore(scores, weight) {
  requireInteger(scores.erythema, 0, 4, "红斑");
  requireInteger(scores.induration, 0, 4, "浸润/增厚");
  requireInteger(scores.scaling, 0, 4, "鳞屑");
  requireInteger(scores.area, 0, 6, "面积");
  const score = weight *
    (scores.erythema + scores.induration + scores.scaling) *
    scores.area;
  return Number(score.toFixed(1));
}

export function calculatePasi(input) {
  const total = REGIONS.reduce((sum, region) => {
    return sum + calculateRegionScore(input[region.id], region.weight);
  }, 0);
  return Number(total.toFixed(1));
}

export function formatPasiBand(score) {
  if (score < 3) return "PASI＜3";
  if (score < 10) return "PASI 3～＜10";
  return "PASI≥10";
}
