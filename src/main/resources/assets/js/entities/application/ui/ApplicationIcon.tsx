import { Box } from 'lucide-react';
import { useState } from 'preact/hooks';

export type ApplicationIconProps = {
  /** The url core serves an installed application's icon at, or a market entry's remote `iconUrl`. */
  icon?: string;
  /** `sm` for a list row, `lg` for the details header. */
  size?: 'sm' | 'lg';
};

const CLASSES = { sm: 'size-6', lg: 'size-12' } as const;
const PIXELS = { sm: 24, lg: 48 } as const;

/**
 * An application's own icon where it has one, a generic package glyph where it does not. The icon
 * carries no mark of what the application is: the list's Type cell and the details' Type field say.
 */
export function ApplicationIcon({ icon, size = 'sm' }: ApplicationIconProps) {
  // ! The failing url rather than a flag: either icon is fetched and may 404, and the same element is
  // ! reused as rows are filtered in and out.
  const [failedIcon, setFailedIcon] = useState<string>();

  if (icon == null || icon === failedIcon) {
    return <Box size={PIXELS[size]} strokeWidth={1.5} aria-hidden />;
  }

  return (
    <img
      src={icon}
      alt=""
      className={`${CLASSES[size]} object-contain`}
      onError={() => setFailedIcon(icon)}
    />
  );
}
