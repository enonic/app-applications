import { Tooltip } from '@enonic/ui';
import { BellDot } from 'lucide-react';

import { useI18n } from '../../../shared/i18n';

export type ApplicationVersionsProps = {
  /** Absent for an application declaring no version, which reads as a dash. */
  installed?: string;
  updateAvailable?: boolean;
};

const TOOLTIP_DELAY = 300;

/** What stands for a version the application does not declare. */
export const NO_VERSION = '\u2014';

/**
 * The version meta cell. The enclosing cell supplies the type scale and the selected-row colour, so
 * this only lays the version out beside the update bell.
 *
 * ! Of a fixed width: a meta cell takes the width of its content beyond a minimum, and a version
 * ! such as `2.0.0.SNAPSHOT` beside the bell exceeds it, which would push the cells beside it out of
 * ! column with the other rows. Wide enough for a snapshot version; a longer one overflows the cell.
 */
export function ApplicationVersions({ installed, updateAvailable }: ApplicationVersionsProps) {
  const updateLabel = useI18n('applications.row.updateAvailable');

  return (
    <span className="inline-flex w-36 items-center justify-end gap-1">
      {installed ?? NO_VERSION}

      {/* Held open whether or not there is an update, so the versions stay in column down the list. */}
      <span className="inline-flex size-4 shrink-0 items-center justify-center">
        {updateAvailable === true && (
          <Tooltip value={updateLabel} side="top" delay={TOOLTIP_DELAY} asChild>
            {/* The tooltip is hover-only, so the label has to name the glyph as well. */}
            <span role="img" aria-label={updateLabel} className="inline-flex">
              <BellDot size={16} strokeWidth={1.5} aria-hidden />
            </span>
          </Tooltip>
        )}
      </span>
    </span>
  );
}
