'use client';

import type { ComponentProps, CSSProperties } from 'react';
import { useSyncExternalStore } from 'react';
import { Button } from '../button';
import { useConfig } from '../../providers/config-provider';
import { useTheme } from '../../providers/theme-provider';
import { useHydrated } from '../../hooks/use-hydrated';
import { parseThemeShortcut } from '../../lib/theme-shortcut';
import { MoonIcon, SunIcon } from './icons';
import { animateThemeChange, type ThemeToggleAnimation } from './theme-animation';

type ThemeToggleProps = Omit<ComponentProps<typeof Button>, 'children'> & {
  /** 主题切换动画，默认为 none；circle 为圆形扩散，dots 为点阵扩散。 */
  animation?: ThemeToggleAnimation;
  /** 在图标右侧显示 ThemeProvider 配置的快捷键，默认关闭。 */
  showShortcut?: boolean;
  /** 仅设置快捷键文本的原生内联样式。 */
  shortcutStyle?: CSSProperties;
  /** 切换到深色模式的无障碍文案，默认为“切换到深色主题”。 */
  darkLabel?: string;
  /** 切换到浅色模式的无障碍文案，默认为“切换到浅色主题”。 */
  lightLabel?: string;
};

function subscribeThemeClass(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const getDarkSnapshot = () => document.documentElement.classList.contains('dark');
const getServerDarkSnapshot = () => false;

function ThemeToggle({
  animation = 'none',
  showShortcut = false,
  shortcutStyle,
  darkLabel: darkLabelProp,
  lightLabel: lightLabelProp,
  variant = 'outline',
  size: sizeProp,
  title: titleProp,
  disabled,
  className,
  onClick,
  ...props
}: ThemeToggleProps) {
  const config = useConfig();
  const darkLabel = darkLabelProp ?? config.locale.themeToggle.darkLabel;
  const lightLabel = lightLabelProp ?? config.locale.themeToggle.lightLabel;
  // 与图标共用根节点的实际模式，包含 system 随系统配色变化的情况。
  const isDark = useSyncExternalStore(subscribeThemeClass, getDarkSnapshot, getServerDarkSnapshot);
  const { toggleTheme, keyboardShortcut } = useTheme();
  const hydrated = useHydrated();
  const shortcut = parseThemeShortcut(keyboardShortcut, hydrated ? undefined : false);
  const shortcutLabel = shortcut?.label;
  const visibleShortcut = showShortcut && shortcutLabel;
  const size = sizeProp ?? (visibleShortcut ? 'default' : 'icon');
  const actionLabel = isDark ? lightLabel : darkLabel;
  const accessibleLabel = visibleShortcut ? `${actionLabel} ${shortcutLabel}` : actionLabel;
  const title = titleProp ?? (visibleShortcut ? `${actionLabel}（${shortcutLabel}）` : actionLabel);
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      title={title}
      aria-label={accessibleLabel}
      aria-keyshortcuts={shortcut?.aria}
      {...props}
      disabled={disabled ?? config.disabled}
      data-theme-toggle-size={size}
      // 继续使用现有 Button 的样式与状态，只追加主题图标所需的 CSS 类。
      className={
        typeof className === 'function'
          ? (state) => ['theme-toggle', className(state)].filter(Boolean).join(' ')
          : ['theme-toggle', className].filter(Boolean).join(' ')
      }
      onClick={(event) => {
        // 先执行调用方回调，允许通过 preventDefault 取消主题切换。
        onClick?.(event);
        if (event.defaultPrevented) return;
        animateThemeChange(event.currentTarget, animation, toggleTheme);
      }}
    >
      <MoonIcon data-icon="inline-start" aria-hidden="true" className="theme-toggle__icon theme-toggle__moon" />
      <SunIcon data-icon="inline-start" aria-hidden="true" className="theme-toggle__icon theme-toggle__sun" />
      {visibleShortcut && (
        <kbd className="theme-toggle__shortcut" style={shortcutStyle} aria-hidden="true">{shortcutLabel}</kbd>
      )}
    </Button>
  );
}

export { ThemeToggle, type ThemeToggleProps };
