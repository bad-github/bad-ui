/** Base UI 的偏移 API 使用像素；在每次定位时将默认 0.25rem 换算为像素。 */
export function defaultPopupSideOffset() {
  if (typeof document === 'undefined') return 4;
  const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  return (Number.isFinite(rootFontSize) ? rootFontSize : 16) * 0.25;
}
