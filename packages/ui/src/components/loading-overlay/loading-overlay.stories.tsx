import { RootFontSizePreview } from '../../../.storybook/components/root-font-size-preview';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId, useState } from 'react';
import { expect } from 'storybook/test';
import { shouldRunInteractions } from '../../../.storybook/testing/interaction-mode';
import { Button } from '../button';
import { Field, FieldLabel } from '../field';
import { Input } from '../input';
import { Loading, LoadingOverlay } from './index';

function Content() {
  const id = useId();
  return (
    <div className="flex flex-col gap-4 p-6">
      <Field>
        <FieldLabel htmlFor={id}>项目名称</FieldLabel>
        <Input id={id} defaultValue="组件库" />
      </Field>
      <Button>保存项目</Button>
    </div>
  );
}

const meta = {
  title: 'Custom Components/LoadingOverlay',
  component: LoadingOverlay,
  args: {
    loading: true,
    layout: 'block',
    type: 'area',
    size: 'default',
    text: '正在加载…',
    showText: true,
    children: <Content />,
  },
  argTypes: {
    loading: { control: 'boolean', description: '显示遮罩，同时禁用内容区域的鼠标和键盘交互。' },
    layout: {
      control: 'select',
      options: ['block', 'inline'],
      description: 'block 占满可用行宽；inline 跟随内容宽度。布局样式由组件内部处理。',
    },
    type: {
      control: 'select',
      options: ['area', 'component', 'page'],
      description: '加载动画样式，不改变遮罩定位范围。',
    },
    size: { control: 'select', options: ['xs', 'sm', 'default', 'lg', 'xl'], description: '加载指示器尺寸。' },
    text: { control: 'text', description: '加载提示，支持 ReactNode。' },
    showText: { control: 'boolean', description: '是否显示提示文字。' },
    children: { control: false },
    className: { control: 'text', description: '覆盖容器的自定义类名；常规布局通过 layout 属性选择。' },
    style: { control: false, description: '覆盖容器的尺寸；百分比宽度设置在外层，内部内容填满容器。' },
  },
  decorators: [
    (Story) => (
      <div className="w-full max-w-md min-w-0 p-4 sm:p-6">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '遮罩覆盖 LoadingOverlay 外层容器，加载提示相对于该容器居中。通过 layout 选择占满整行或跟随内容，style 可指定宽度，子内容应填满外层。加载时通过 inert 禁用内容的点击与键盘聚焦，子组件保持挂载；加载提示位于禁用区域之外。type 仅选择动画，page 不代表全屏遮罩。Loading 可单独用于非阻塞加载提示。',
      },
    },
  },
} satisfies Meta<typeof LoadingOverlay>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Idle: Story = { args: { loading: false } };

export const InlineContent: Story = {
  args: {
    layout: 'inline',
    type: 'component',
    text: '正在同步…',
    children: (
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-6 text-card-foreground">
        <p className="font-medium">design-tokens.json</p>
        <p className="text-sm text-muted-foreground">128 个设计变量 · 等待同步</p>
        <Button variant="outline">查看文件</Button>
      </div>
    ),
  },
  parameters: {
    docs: {
      description: {
        story: '紧凑文件卡片使用 layout="inline"，覆盖范围随内容宽度收缩。通过 Controls 切换 loading，查看内容恢复交互后的状态。',
      },
    },
  },
};

export const WithoutText: Story = { args: { showText: false } };
export const CustomText: Story = {
  args: { text: <span>正在同步，请稍候…</span> },
};

export const AnimationTypes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-6">
      {(['area', 'component', 'page'] as const).map((type) => (
        <section key={type} className="flex flex-col gap-2" aria-label={`${type} 动画`}>
          <h3 className="text-sm font-medium">{type}</h3>
          <LoadingOverlay {...args} type={type} />
        </section>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(['area', 'component', 'page'] as const).map((type) => (
        <section key={type} className="flex flex-col gap-4" aria-label={`${type} 尺寸`}>
          <h3 className="text-sm font-medium">{type}</h3>
          <div className="flex flex-wrap items-center gap-6">
            {(['xs', 'sm', 'default', 'lg', 'xl'] as const).map((size) => (
              <Loading key={size} type={type} size={size} text={size} />
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};

export const FontSizeScaling: Story = {
  name: 'Root Font Size Scaling',
  parameters: {
    docs: {
      description: {
        story: '点击 Root 16px / Root 32px，修改预览文档的 HTML 根字号，验证图形、文字和间距是否整体放大两倍。离开示例时恢复原根字号。请保持预览缩放为 100%。',
      },
    },
  },
  render: (args) => (
    <RootFontSizePreview>
      {(['area', 'component', 'page'] as const).map((type) => (
        <section key={type} className="flex flex-col gap-4" aria-label={`${type} rem scaling`}>
          <h3 className="text-sm font-medium">{type.toUpperCase()}</h3>
          <LoadingOverlay {...args} type={type} style={{ ...args.style, width: '100%' }}>
            <div className="flex h-48 items-end justify-center rounded-lg border bg-card p-4">
              <span className="text-xs text-muted-foreground">Content area</span>
            </div>
          </LoadingOverlay>
        </section>
      ))}
    </RootFontSizePreview>
  ),
};

function InteractiveExample(args: React.ComponentProps<typeof LoadingOverlay>) {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      {/* 切换按钮留在遮罩外，加载时仍可手动结束，避免示例依赖定时器。 */}
      <Button variant="outline" onClick={() => setLoading((value) => !value)}>
        {loading ? '结束加载' : '开始加载'}
      </Button>
      <LoadingOverlay {...args} loading={loading} />
    </div>
  );
}

export const Interactive: Story = {
  render: (args) => <InteractiveExample {...args} />,
  parameters: {
    docs: { description: { story: '先修改项目名称，再切换加载状态：加载期间内容不可聚焦，结束后输入值保留。' } },
  },
  play: async ({ canvas, userEvent, step }) => {
    if (!shouldRunInteractions) return;
    const input = canvas.getByRole('textbox', { name: '项目名称' });
    await userEvent.clear(input);
    await userEvent.type(input, '自定义组件');

    await step('加载时禁用内容，外部按钮仍可操作', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '开始加载' }));
      // 使用浏览器实际聚焦行为验证 inert，不能仅检查属性是否存在。
      input.focus();
      await expect(input).not.toHaveFocus();
      const saveButton = canvas.getByRole('button', { name: '保存项目' });
      saveButton.focus();
      await expect(saveButton).not.toHaveFocus();
      await expect(input.closest('[inert]')).toHaveAttribute('aria-busy', 'true');
      await expect(canvas.getByRole('status', { name: 'Loading' })).toBeVisible();
    });

    await step('结束后恢复交互，保留原有输入', async () => {
      await userEvent.click(canvas.getByRole('button', { name: '结束加载' }));
      await expect(input).toHaveValue('自定义组件');
      input.focus();
      await expect(input).toHaveFocus();
      await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
    });
  },
};
