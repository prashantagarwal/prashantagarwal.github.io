// Lowers the drawing's resolution only when that really buys speed. Safari and low-power mode hand out 30 frames a second
// whatever we draw, so a step down that doesn't help is taken back, and then left alone.
export function pace(last, set) {
  let level = 0, n = 0, sum = 0, before = 0, done = false;
  return raw => {
    if (done || raw <= 0 || raw > .3 || ++n <= 5) return;     // the first few frames after a change are always slow
    sum += raw; if (n < 45) return; const mean = sum / 40; n = sum = 0;
    if (before && mean > before * .85) { done = true; set(--level); return; }
    if (mean > .0225 && level < last) { before = mean; set(++level); } else before = 0; };
}
