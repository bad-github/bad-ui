"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

// 本地 rem 适配补丁（2026-12-10，基于 shadcn base-nova）。
// 官方遗留问题：轨道使用 32×18.4px / 24×14px，滑块却使用 rem；
// 修改 html 根字号时轨道不缩放、滑块变大，且选中位移混用固定 2px。
// 以 16px 根字号换算尺寸，并同步缩放透明边框，保留滑块与轨道的几何关系。
// TODO(upstream): 后续更新 shadcn 时核对官方 Switch 的根字号缩放修复；
// 官方修复后同步实现并移除此补丁，验证 default/sm、开关两态及 16px/32px。
// 历史同类修复：https://github.com/shadcn-ui/ui/pull/1891
// 尺寸重构提案：https://github.com/shadcn-ui/ui/pull/7930 （不代表当前 base-nova 已修复）。
function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border-[0.0625rem] border-transparent transition-all outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[1.15rem] data-[size=default]:w-8 data-[size=sm]:h-[0.875rem] data-[size=sm]:w-6 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-0.125rem)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-0.125rem)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
