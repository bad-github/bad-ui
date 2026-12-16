/** mod 在 Apple 平台映射到 Command，其他平台映射到 Control。 */
export function isApplePlatform() {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
}

export function parseThemeShortcut(value: string | undefined, apple = isApplePlatform()) {
  if (!value?.trim()) return undefined;
  const parts = value.toLowerCase().split('+').map((part) => part.trim());
  const key = parts.pop();
  const modifiers = parts.map((part) => part === 'mod' ? (apple ? 'meta' : 'ctrl') : part);
  if (!key || !modifiers.every((part) => ['ctrl', 'meta', 'alt', 'shift'].includes(part))) return undefined;
  const ctrl = modifiers.includes('ctrl');
  const meta = modifiers.includes('meta');
  const alt = modifiers.includes('alt');
  const shift = modifiers.includes('shift');
  const labels = [meta && (apple ? '⌘' : 'Meta'), ctrl && 'Ctrl', alt && (apple ? '⌥' : 'Alt'), shift && (apple ? '⇧' : 'Shift')].filter(Boolean);
  const ariaModifiers = [ctrl && 'Control', alt && 'Alt', shift && 'Shift', meta && 'Meta'].filter(Boolean);
  return {
    key, ctrl, meta, alt, shift,
    label: [...labels, key.toUpperCase()].join(apple ? ' ' : ' + '),
    aria: [...ariaModifiers, key].join('+'),
  };
}
