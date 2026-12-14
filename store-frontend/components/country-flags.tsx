import * as FlagIcons from "country-flag-icons/react/3x2";
import { countryName } from "@/lib/countries";

const ICONS = FlagIcons as unknown as Record<
  string,
  React.ComponentType<React.SVGProps<SVGSVGElement> & { title?: string }>
>;

/** Up to three SVG flags. Further countries are "+N". No code means no flag. */
export function CountryFlags({ codes }: { codes: readonly string[] | undefined }) {
  const list = codes ?? [];
  const shown = list.slice(0, 3);
  const extra = list.slice(3);
  if (shown.length === 0) return null;
  const extraNames = extra
    .map((code) => countryName(code))
    .filter((name): name is string => Boolean(name));
  return (
    <span className="inline-flex items-center gap-1 align-middle">
      {shown.map((code) => {
        const name = countryName(code);
        const Flag = ICONS[code];
        if (!name || !Flag) return null;
        return (
          <Flag
            key={code}
            title={name}
            role="img"
            aria-label={name}
            className="inline-block h-3.5 w-5 shrink-0 rounded-[1px] ring-1 ring-border"
          />
        );
      })}
      {extra.length > 0 && (
        <span className="text-xs font-medium text-muted-foreground" title={extraNames.join(", ")}>
          +{extra.length}
        </span>
      )}
    </span>
  );
}
