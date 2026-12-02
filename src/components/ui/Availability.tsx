import { availability } from "@/data/site";
import { defaultLocale, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/**
 * When the next engagement can start. One line, the
 * same in the hero and on the contact page, driven by `availability` in the
 * site data: switched off there, it disappears from both.
 */
export function Availability({
  locale = defaultLocale,
  className,
  style,
}: {
  locale?: Locale;
  className?: string;
  style?: React.CSSProperties;
}) {
  if (!availability.enabled) return null;

  return (
    <p className={cn("text-[0.9rem] text-ink-muted", className)} style={style}>
      <i
        aria-hidden="true"
        className="mr-2.5 inline-block size-2 rounded-full bg-live align-middle"
      />
      {availability.text[locale]}
    </p>
  );
}
