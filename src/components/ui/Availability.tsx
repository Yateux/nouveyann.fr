import { NewTab } from "@/components/ui/NewTab";
import { availability } from "@/data/site";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/cn";

/**
 * When the next engagement can start, and where to check it. One line, the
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
      <span aria-hidden="true"> · </span>
      <a
        href={availability.href}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold whitespace-nowrap text-ink underline decoration-1 underline-offset-4"
      >
        {availability.linkLabel[locale]}
        <NewTab label={getDictionary(locale).nav.newTab} />
      </a>
    </p>
  );
}
