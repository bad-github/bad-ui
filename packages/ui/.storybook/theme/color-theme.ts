import { COLOR_THEMES, DEFAULT_PREFERENCE } from '../../src/lib/preference';
import type { ColorTheme } from '../../src/lib/preference';
import { themeStorageKeys } from './storage-keys';

export function resolveColorTheme(value: unknown): ColorTheme | undefined {
  return COLOR_THEMES.find((option) => option.value === value)?.value;
}

export function readColorTheme(): ColorTheme {
  try {
    return resolveColorTheme(localStorage.getItem(themeStorageKeys.colorTheme)) ?? DEFAULT_PREFERENCE.theme;
  } catch {
    return DEFAULT_PREFERENCE.theme;
  }
}

export function saveColorTheme(theme: ColorTheme) {
  try {
    localStorage.setItem(themeStorageKeys.colorTheme, theme);
  } catch {
    // 存储不可用时，仍通过 Storybook 通道同步当前会话的配色。
  }
}
