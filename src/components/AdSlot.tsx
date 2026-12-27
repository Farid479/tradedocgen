import React from 'react';

interface AdSlotProps {
  format: 'rectangle-300x250' | 'horizontal-in-article' | 'sidebar-300x250';
  label?: string;
  className?: string;
}

export function AdSlot({format, label = 'Advertisement', className = ''}: AdSlotProps) {
  const dimensionClasses =
    format === 'horizontal-in-article'
      ? 'w-full min-h-[100px] sm:min-h-[120px]'
      : 'w-[300px] h-[250px] max-w-full';

  const sizeLabel = format === 'horizontal-in-article' ? 'Responsive Display Slot' : '300 × 250 AdSense Slot';

  return (
    <aside
      aria-label={label}
      className={`print:hidden flex flex-col items-center ${className}`}
    >
      <div className="mb-1.5 text-[11px] font-medium tracking-wide text-slate-400">
        {label}
      </div>
      <div
        className={`${dimensionClasses} border border-dashed border-slate-300 bg-slate-50 rounded-md flex flex-col items-center justify-center px-4 text-center`}
      >
        <span className="text-xs font-medium text-slate-500">{sizeLabel}</span>
        <span className="mt-1 text-[11px] text-slate-400">
          Reserved non-overlapping unit
        </span>
      </div>
    </aside>
  );
}
