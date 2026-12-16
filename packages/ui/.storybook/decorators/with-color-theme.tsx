import { useLayoutEffect } from 'react';
import type { Decorator } from '@storybook/react-vite';
import { addons } from 'storybook/preview-api';
import { readColorTheme, resolveColorTheme } from '../theme/color-theme';
import { createDocsThemeChannel } from '../theme/docs-channel';
import { COLOR_THEME_CHANGED, PREVIEW_COLOR_THEME_READY } from '../theme/events';

function SyncColorTheme() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousTheme = root.dataset.theme;
    const bridge = window.parent !== window.top ? createDocsThemeChannel('preview') : undefined;
    const channel = bridge?.channel ?? addons.getChannel();
    const applyTheme = (value: unknown) => {
      const theme = resolveColorTheme(value);
      if (theme) root.dataset.theme = theme;
    };

    root.dataset.theme = readColorTheme();
    channel.on(COLOR_THEME_CHANGED, applyTheme);
    channel.emit(PREVIEW_COLOR_THEME_READY);

    return () => {
      channel.off(COLOR_THEME_CHANGED, applyTheme);
      bridge?.dispose();
      if (previousTheme === undefined) delete root.dataset.theme;
      else root.dataset.theme = previousTheme;
    };
  }, []);

  return null;
}

export const withColorTheme: Decorator = (Story, context) => (
  <>
    {!context.parameters.isolatedPreferenceProvider && <SyncColorTheme />}
    <Story />
  </>
);
