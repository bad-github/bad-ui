'use client';
import { LoadingIcon } from './loading-icon';
import type * as React from 'react';
import { cn } from 'cn';
import { useConfig } from '../../providers/config-provider';

type TProps = {
  /** 显示遮罩并禁用内容交互；内容始终保持挂载。 */
  loading?: boolean;
  children: React.ReactNode;
  /** block 占满可用行宽；inline 跟随内容宽度。默认 block，遮罩始终相对于该容器居中。 */
  layout?: 'block' | 'inline';
  /** 自定义覆盖容器的样式；常规布局优先通过 layout 选择。 */
  className?: string;
  /** 覆盖容器的尺寸；百分比宽度设置在这里，加载提示使用 rem 跟随根字号缩放。 */
  style?: React.CSSProperties;
  /** 仅选择加载动画，page 不会将遮罩变成全屏。 */
  type?: 'page' | 'component' | 'area';
  text?: React.ReactNode;
  showText?: boolean;
  /** 根字号 16px 时 xs/sm/default/lg/xl 对应 16/24/32/48/64px。 */
  size?: 'default' | 'sm' | 'xs' | 'lg' | 'xl';
};

type TLoadingProps = Pick<TProps, 'type' | 'text' | 'showText' | 'size' | 'className' | 'style'>;
type TSizeProps = Pick<TProps, 'size'>;

// 图形使用 rem，随根字号等比缩放。
const SizeMap = {
  xs: 'size-4',
  sm: 'size-6',
  default: 'size-8',
  lg: 'size-12',
  xl: 'size-16',
};

const LoadingComponent = ({ size = 'default' }: TSizeProps) => {
  const config = useConfig();
  const bars = Array.from({ length: 12 }, (_, i) => {
    const rotate = i * 30; // 360 / 12
    const opacity = Number((1 - (i * 0.9) / 11).toFixed(3)); // 1 到 0.1 递减
    return (
      <div key={i} style={{ transform: `rotate(${rotate}deg)`, opacity }} className="absolute inset-0">
        <div className="mx-auto h-[25%] w-0.5 rounded-sm bg-primary"></div>
      </div>
    );
  });

  return (
    <div
      className={cn('bad-ui-loading-component relative', SizeMap[size])}
      role="status"
      aria-live="polite"
      aria-label={config.locale.loading.label}
    >
      {bars}
    </div>
  );
};

const LoadingArea = ({ size = 'default' }: TSizeProps) => {
  const config = useConfig();
  return (
    <LoadingIcon
      role="status"
      aria-label={config.locale.loading.label}
      className={cn('animate-spin fill-primary', SizeMap[size])}
    />
  );
};

const LoadingPage = ({ size = 'default' }: TSizeProps) => {
  const config = useConfig();
  const className = cn('bad-ui-loading-page rounded-full bg-primary', SizeMap[size]);
  return (
    <div className="flex gap-2" role="status" aria-label={config.locale.loading.label}>
      <span className={className} style={{ animationDelay: '-0.32s' }}></span>
      <span className={className} style={{ animationDelay: '-0.16s' }}></span>
      <span className={className}></span>
    </div>
  );
};

const Loading = (props: TLoadingProps) => {
  const config = useConfig();
  const { type = 'area', text = config.locale.loading.text, showText = true, size, className, style } = props;
  const Component = type === 'page' ? LoadingPage : type === 'component' ? LoadingComponent : LoadingArea;

  return (
    <div
      className={cn('inline-flex flex-col items-center gap-2 text-xs text-muted-foreground', className)}
      style={style}
    >
      <Component size={size} />
      {showText && text}
    </div>
  );
};

/**
 * 外层负责布局和遮罩定位，默认保持块级布局。
 * layout 在内部选择块级或随内容收缩的布局，使用方无需重复编写布局类名。
 * 百分比宽度仍设置在外层 style 上，不会自动继承子元素的宽度。
 * 子内容应填满外层，使内容与遮罩共用同一边界，无需测量或监听 DOM。
 */
const LoadingOverlay = (props: TProps) => {
  const {
    className,
    style,
    loading = false,
    layout = 'block',
    children,
    text,
    type = 'area',
    showText = true,
    size = 'default',
  } = props;

  return (
    <div
      className={cn('relative', layout === 'inline' ? 'inline-flex max-w-full flex-col align-top' : 'block', className)}
      style={style}
    >
      {/* 内容始终挂载；contents 保留布局，inert 在加载时禁用鼠标、键盘交互。 */}
      <div className="contents" inert={loading} aria-busy={loading}>
        {children}
      </div>
      {/* 遮罩覆盖外层并居中；与内容同级，避免加载提示受 inert 和 aria-busy 影响。 */}
      {loading && (
        <div className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-background/70 select-none">
          <Loading type={type} text={text} showText={showText} size={size} />
        </div>
      )}
    </div>
  );
};

export { LoadingOverlay, Loading, LoadingPage, LoadingArea, LoadingComponent };
