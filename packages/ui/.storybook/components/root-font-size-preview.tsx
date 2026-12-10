import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../src/components/button';

/** rem 必须通过当前预览文档的 html 字号验证，离开示例时恢复。 */
export function RootFontSizePreview({ children }: { children: ReactNode }) {
  const [fontSize, setFontSize] = useState(16);

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.getPropertyValue('font-size');
    const priority = root.style.getPropertyPriority('font-size');
    root.style.setProperty('font-size', `${fontSize}px`);
    return () => {
      if (previous) root.style.setProperty('font-size', previous, priority);
      else root.style.removeProperty('font-size');
    };
  }, [fontSize]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3" aria-label="Root font size">
        {[16, 32].map((value) => (
          <Button key={value} variant="outline" aria-pressed={fontSize === value} onClick={() => setFontSize(value)}>
            Root {value}px
          </Button>
        ))}
      </div>
      {children}
    </div>
  );
}
