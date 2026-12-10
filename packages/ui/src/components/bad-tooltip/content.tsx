'use client';
import type { ComponentProps } from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { cn } from 'cn';
import type { TooltipContent } from '../tooltip';
import type { PopupContainer } from '../../providers/config-provider';
import { defaultPopupSideOffset } from '../../lib/popup-offset';

type BadTooltipContentProps = ComponentProps<typeof TooltipContent> & { container?: PopupContainer };
/** 原始 TooltipContent 内置 Portal，无法在外部改变容器；在扩展层独立组合原语。 */
function BadTooltipContent({
  className,
  container,
  side = 'top',
  // 仅默认值跟随 rem；显式数值或函数仍沿用 Base UI 的像素语义。
  sideOffset = defaultPopupSideOffset,
  align = 'center',
  alignOffset = 0,
  children,
  ...props
}: BadTooltipContentProps) {
  const contentClassName =
    'z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95';

  return (
    // Base UI 的 null 表示暂不挂载；封装层约定 null 恢复默认容器，需转换为 undefined。
    <TooltipPrimitive.Portal container={container ?? undefined}>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={
            typeof className === 'function'
              ? (state) => cn(contentClassName, className(state))
              : cn(contentClassName, className)
          }
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-0.125rem)] rotate-45 rounded-[0.125rem] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export { BadTooltipContent, type BadTooltipContentProps };
