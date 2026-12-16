import * as React from 'react';
import { Palette } from 'lucide-react';
import { Select } from 'storybook/internal/components';
import { addons, types } from 'storybook/manager-api';
import { COLOR_THEMES, DEFAULT_PREFERENCE, type ColorTheme } from '../../src/lib/preference';
import { readColorTheme, resolveColorTheme, saveColorTheme } from '../theme/color-theme';
import { COLOR_THEME_CHANGED, PREVIEW_COLOR_THEME_READY } from '../theme/events';

const addonId = 'bad-ui/color-theme';
let colorTheme = readColorTheme();

const options = COLOR_THEMES.map(({ value, label, color }) => ({
  value,
  title: label,
  icon: (
    <span
      aria-hidden="true"
      style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', backgroundColor: color }}
    />
  ),
}));

function ColorThemeTool() {
  const [selection, setSelection] = React.useState<ColorTheme | undefined>(() =>
    colorTheme === DEFAULT_PREFERENCE.theme ? undefined : colorTheme
  );

  function selectTheme(nextSelection: ColorTheme | undefined) {
    setSelection(nextSelection);
    colorTheme = nextSelection ?? DEFAULT_PREFERENCE.theme;
    saveColorTheme(colorTheme);
    addons.getChannel().emit(COLOR_THEME_CHANGED, colorTheme);
  }

  return (
    <Select
      ariaLabel="组件配色"
      tooltip="切换组件配色"
      icon={<Palette size={16} aria-hidden="true" />}
      options={options}
      defaultOptions={selection}
      showSelectedOptionTitle={selection !== undefined && selection !== DEFAULT_PREFERENCE.theme}
      onSelect={(value) => selectTheme(resolveColorTheme(value))}
      resetLabel="重置配色（Neutral）"
      onReset={() => selectTheme(undefined)}
    />
  );
}

export function registerColorThemeTool() {
  addons.register(addonId, () => {
    const channel = addons.getChannel();
    channel.on(PREVIEW_COLOR_THEME_READY, () => channel.emit(COLOR_THEME_CHANGED, colorTheme));

    addons.add(`${addonId}/tool`, {
      title: '组件配色',
      type: types.TOOL,
      match: ({ viewMode }) => viewMode === 'story' || viewMode === 'docs',
      render: () => <ColorThemeTool />,
    });
  });
}
