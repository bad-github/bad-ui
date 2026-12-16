import { shouldRunInteractions } from '../../../.storybook/testing/interaction-mode';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { ThemeToggle } from './index';
import { ThemeToggleBackup } from './theme-toggle-backup';
import type { ThemeToggleProps } from './index';
import { ThemeProvider, useTheme } from '../../providers/theme-provider';
import { prepareProviderEnvironment } from '../../../.storybook/testing/provider-environment';
import { isApplePlatform, parseThemeShortcut } from '../../lib/theme-shortcut';

const storageKey = 'bad-ui:storybook:demo:theme-toggle';

function ToggleExample({ backup = false, ...args }: ThemeToggleProps & { backup?: boolean }) {
  const { theme } = useTheme();
  const Component = backup ? ThemeToggleBackup : ThemeToggle;
  return (
    <section className="gap-4 flex flex-col" aria-label="主题按钮示例" style={{ padding: 24 }}>
      <Component {...args} />
      <p role="status">当前主题：{theme}</p>
    </section>
  );
}

const meta = {
  title: 'Custom Components/ThemeToggle',
  component: ThemeToggle,
  args: { onClick: fn(), disabled: false },
  render: (args) => (
    <ThemeProvider defaultTheme="light" storageKey={storageKey}>
      <ToggleExample {...args} />
    </ThemeProvider>
  ),
  parameters: {
    isolatedThemeProvider: true,
    docs: {
      description: {
        component:
          '依赖 ThemeProvider，通过点击切换深浅主题。调用方 onClick 先执行，可通过 preventDefault() 取消本次切换。图标按钮通过 aria-label 提供可访问名称。',
      },
    },
  },
  argTypes: {
    showShortcut: { control: 'boolean', description: '在图标右侧显示 Provider 配置的快捷键。' },
    shortcutStyle: { control: 'object', description: '仅应用于原生 kbd 元素的内联样式。' },
    animation: {
      control: 'select',
      options: ['none', 'circle', 'dots'],
      description: '主题动画：关闭、圆形扩散或点阵扩散；默认关闭，尊重减少动态效果设置。',
    },
    darkLabel: { control: 'text', description: '当前浅色时按钮的可访问名称，说明切换到深色。' },
    lightLabel: { control: 'text', description: '当前深色时按钮的可访问名称，说明切换到浅色。' },
    disabled: { control: 'boolean', description: '禁用按钮，不允许用户切换主题。' },
    onClick: { control: false, description: '优先执行的点击回调，调用 preventDefault 可阻止主题切换。' },
  },
  beforeEach: () => prepareProviderEnvironment(storageKey),
} satisfies Meta<typeof ThemeToggle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args, step }) => {
    if (!shouldRunInteractions) return;
    await step('图标显示当前主题，按钮名称提示切换目标', async () => {
      await expect(canvas.getByRole('button', { name: '切换到深色主题' })).toHaveAttribute('title', '切换到深色主题');
      await userEvent.click(canvas.getByRole('button', { name: '切换到深色主题' }));
      await expect(args.onClick).toHaveBeenCalled();
      // 原生 CSS 入场动画从透明开始，等待图标实际可见后再断言。
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: '切换到浅色主题' }).querySelector('.theme-toggle__moon')).toBeVisible()
      );
      await expect(
        canvas.getByRole('button', { name: '切换到浅色主题' }).querySelector('.theme-toggle__sun')
      ).not.toBeVisible();
      await expect(canvas.getByRole('status')).toHaveTextContent('当前主题：dark');
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: '切换到浅色主题' })).toHaveAttribute('title', '切换到浅色主题')
      );
      await expect(localStorage.getItem(storageKey)).toBe('dark');
      await waitFor(() => expect(document.documentElement).not.toHaveAttribute('data-theme-toggle-transition'), {
        timeout: 3000,
      });
      await userEvent.click(canvas.getByRole('button', { name: '切换到浅色主题' }));
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：light'));
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: '切换到深色主题' })).toHaveAttribute('title', '切换到深色主题')
      );
      await waitFor(() =>
        expect(canvas.getByRole('button', { name: '切换到深色主题' }).querySelector('.theme-toggle__sun')).toBeVisible()
      );
      await expect(
        canvas.getByRole('button', { name: '切换到深色主题' }).querySelector('.theme-toggle__moon')
      ).not.toBeVisible();
      await waitFor(() => expect(document.documentElement).not.toHaveAttribute('data-theme-toggle-transition'), {
        timeout: 3000,
      });
    });
  },
};

export const WithShortcut: Story = {
  args: { showShortcut: true },
  render: (args) => (
    <ThemeProvider defaultTheme="light" storageKey={storageKey}>
      <ToggleExample {...args} />
    </ThemeProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    if (!shouldRunInteractions) return;
    const button = canvas.getByRole('button', { name: /^切换到深色主题/ });
    const shortcut = parseThemeShortcut('mod+shift+l')!;
    await expect(button.querySelector('kbd')).toHaveTextContent(shortcut.label);
    await expect(button).toHaveAttribute('aria-keyshortcuts', shortcut.aria);
    await expect(button).toHaveAttribute('title', `切换到深色主题（${shortcut.label}）`);
    await expect(button).toHaveAttribute('data-theme-toggle-size', 'default');
    await expect(button.getBoundingClientRect().width).toBeLessThan(button.parentElement!.getBoundingClientRect().width);
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：dark'));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: /^切换到浅色主题/ })).toHaveAttribute('title', `切换到浅色主题（${shortcut.label}）`)
    );
    await userEvent.keyboard(isApplePlatform() ? '{Meta>}{Shift>}L{/Shift}{/Meta}' : '{Control>}{Shift>}L{/Shift}{/Control}');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：light'));
  },
};

export const ShortcutHidden: Story = {
  args: { showShortcut: false },
  render: WithShortcut.render,
  play: async ({ canvas, userEvent }) => {
    if (!shouldRunInteractions) return;
    const button = canvas.getByRole('button', { name: '切换到深色主题' });
    await expect(button.querySelector('kbd')).toBeNull();
    await expect(button).toHaveAttribute('aria-keyshortcuts', parseThemeShortcut('mod+shift+l')!.aria);
    await expect(button).toHaveAttribute('data-theme-toggle-size', 'icon');
    await userEvent.click(button);
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：dark'));
    await userEvent.keyboard(isApplePlatform() ? '{Meta>}{Shift>}L{/Shift}{/Meta}' : '{Control>}{Shift>}L{/Shift}{/Control}');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：light'));
  },
};

export const ShortcutStyle: Story = {
  args: {
    showShortcut: true,
    shortcutStyle: { fontSize: '0.75rem', border: '1px solid currentColor', borderRadius: '0.25rem', padding: '0.125rem 0.25rem' },
  },
  render: WithShortcut.render,
};

export const Circle: Story = {
  args: { animation: 'circle' },
  play: Default.play,
};

export const Dots: Story = {
  args: { animation: 'dots' },
  play: async ({ canvas, userEvent }) => {
    if (!shouldRunInteractions) return;
    await userEvent.click(canvas.getByRole('button', { name: '切换到深色主题' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：dark'));
    await waitFor(() => expect(document.documentElement).not.toHaveAttribute('data-theme-toggle-transition'), {
      timeout: 3000,
    });
    await expect(document.querySelector('.theme-toggle__dots')).toBeNull();
    await expect(localStorage.getItem(storageKey)).toBe('dark');
    await userEvent.click(canvas.getByRole('button', { name: '切换到浅色主题' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('当前主题：light'));
    await waitFor(() => expect(document.documentElement).not.toHaveAttribute('data-theme-toggle-transition'), {
      timeout: 3000,
    });
  },
};

export const PreventToggle: Story = {
  // fn 包裹真实示例回调：既执行取消操作，又保留 Actions / 断言所需的调用记录。
  args: { onClick: fn((event: { preventDefault: () => void }) => event.preventDefault()) },
  play: async ({ canvas, userEvent, args }) => {
    if (!shouldRunInteractions) return;
    await userEvent.click(canvas.getByRole('button', { name: '切换到深色主题' }));
    await expect(args.onClick).toHaveBeenCalled();
    await expect(canvas.getByRole('status')).toHaveTextContent('当前主题：light');
    await expect(localStorage.getItem(storageKey)).toBeNull();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    if (!shouldRunInteractions) return;
    await expect(canvas.getByRole('button', { name: '切换到深色主题' })).toBeDisabled();
    await expect(canvas.getByRole('status')).toHaveTextContent('当前主题：light');
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LegacyBackup: Story = {
  render: (args) => (
    <ThemeProvider defaultTheme="light" storageKey={storageKey}>
      <ToggleExample {...args} backup />
    </ThemeProvider>
  ),
  parameters: {
    docs: { description: { story: '保留改造前的 Button + Tailwind + Lucide 实现，用于对照外观和原有切换行为。' } },
  },
  play: async ({ canvas, userEvent }) => {
    if (!shouldRunInteractions) return;
    await userEvent.click(canvas.getByRole('button', { name: '切换到深色主题' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('当前主题：dark');
  },
};
