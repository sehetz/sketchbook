// Pure helper functions shared across Timeline components

export function readCSSString(name, element = document.documentElement) {
  return getComputedStyle(element).getPropertyValue(name).trim();
}

export function readCSSNumber(name, element = document.documentElement) {
  const num = parseFloat(readCSSString(name, element));
  return Number.isNaN(num) ? 0 : num;
}

export function parseYear(val) {
  if (val == null) return null;
  if (typeof val === "number" && Number.isFinite(val)) return Math.floor(val);
  if (typeof val === "string") {
    const m = val.match(/(\d{4})/);
    if (m) return parseInt(m[1], 10);
  }
  return null;
}

let measureCtx = null;
const measureCache = new Map();

export function measureTextWidth(text, font) {
  if (!text) return 0;
  const cacheKey = `${font}::${text}`;
  if (measureCache.has(cacheKey)) return measureCache.get(cacheKey);
  if (!measureCtx) {
    measureCtx = document.createElement("canvas").getContext("2d");
  }
  if (!measureCtx) return 0;
  measureCtx.font = font;
  const width = measureCtx.measureText(text).width;
  measureCache.set(cacheKey, width);
  return width;
}

// Groups items into a Map keyed by keyFn(item), keeping insertion order
export function groupBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}
