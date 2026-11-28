// Deterministic pastel colour per tag, from the portfolio palette.
const PALETTE = ["#C6F135", "#E3D44A", "#6B93A8", "#F5B8D0", "#BFE3F5", "#C8F0D8", "#FFF3B0", "#FF9F43"];

export function tagColor(tag = "") {
  let hash = 0;
  const value = String(tag).toLowerCase();
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return PALETTE[hash % PALETTE.length];
}
