import { cn } from '@enonic/ui';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export type NoticeProps = {
  title: string;
  /** The explanation under the title. */
  children: ReactNode;
  /** Beside the title, e.g. `Info`; decorative, the title carries the meaning. */
  icon?: LucideIcon;
  className?: string;
  'data-component'?: string;
};

const NOTICE_NAME = 'Notice';
const GLYPH = 20;

/**
 * A boxed note standing in a panel's flow: a bold title and a line or two under it. It states a
 * fact about the item on show, not an error or an outcome, which a toast carries.
 */
export function Notice({
  title,
  children,
  icon: Icon,
  className,
  'data-component': componentName = NOTICE_NAME,
}: NoticeProps) {
  return (
    <div
      role="note"
      data-component={componentName}
      className={cn('border-bdr-soft flex gap-3 rounded-lg border px-4 py-3', className)}
    >
      {Icon && <Icon size={GLYPH} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0" />}

      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-base font-semibold">{title}</span>
        <span className="text-subtle text-sm">{children}</span>
      </div>
    </div>
  );
}

Notice.displayName = NOTICE_NAME;
