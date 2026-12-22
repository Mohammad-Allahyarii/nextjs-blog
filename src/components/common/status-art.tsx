import LockIcon from "@/src/components/icons/lock-icon";

export type StatusArtKind = "404" | "500" | "403";

const RULE_Y = [46, 66, 86, 106];

function NotFoundArt() {
  return (
    <svg
      viewBox="0 0 200 164"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full"
    >
      {/* Soft paper shadow underneath. */}
      <ellipse cx="100" cy="146" rx="56" ry="7" className="fill-surface-muted" />
      {/* Crumpled notebook page. */}
      <polygon
        points="46,24 134,18 158,52 146,96 154,132 104,142 52,130 38,84"
        className="fill-surface-notebook stroke-border"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Faint ruled lines following the paper tilt. */}
      <line x1="50" y1="48" x2="140" y2="44" className="stroke-rule-line" strokeWidth="1.2" />
      <line x1="46" y1="68" x2="146" y2="63" className="stroke-rule-line" strokeWidth="1.2" />
      <line x1="44" y1="88" x2="142" y2="85" className="stroke-rule-line" strokeWidth="1.2" />
      <line x1="49" y1="108" x2="144" y2="106" className="stroke-rule-line" strokeWidth="1.2" />
      {/* Notebook margin line. */}
      <line
        x1="122"
        y1="20"
        x2="128"
        y2="138"
        className="stroke-margin-rule"
        strokeWidth="1.5"
        opacity="0.7"
      />
      {/* Crumple folds. */}
      <path d="M46,24 L88,62 L134,18" className="stroke-border" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M88,62 L66,104 L104,142" className="stroke-border" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M88,62 L146,96" className="stroke-border" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Folded corner facet. */}
      <polygon
        points="134,18 158,52 132,46"
        className="fill-surface-muted stroke-border"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Scribbled question mark. */}
      <path
        d="M84,66 C84,56 98,54 102,62 C105,68 95,73 94,81"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="94" cy="91" r="2" className="fill-primary" />
      {/* Soft underline below the scribble. */}
      <path
        d="M78,104 Q96,100 110,104"
        className="stroke-primary"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  );
}

function ServerErrorArt() {
  return (
    <svg
      viewBox="0 0 200 164"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full"
    >
      {/* Base shadow. */}
      <ellipse cx="100" cy="146" rx="58" ry="7" className="fill-surface-muted" />
      {/* Ruled notebook sheet. */}
      <rect
        x="44"
        y="20"
        width="112"
        height="118"
        rx="10"
        className="fill-surface-notebook stroke-border"
        strokeWidth="1.5"
      />
      <line
        x1="132"
        y1="22"
        x2="132"
        y2="136"
        className="stroke-margin-rule"
        strokeWidth="1.5"
        opacity="0.7"
      />
      {RULE_Y.map((y) => (
        <line
          key={y}
          x1="56"
          y1={y}
          x2="124"
          y2={y}
          className="stroke-rule-line"
          strokeWidth="1.2"
        />
      ))}
      {/* Small spilled ink blot on the sheet. */}
      <path
        d="M84,96 C78,94 74,102 80,107 C84,111 94,110 97,104 C100,98 92,92 84,96 Z"
        className="fill-primary-soft stroke-primary"
        strokeWidth="1.3"
      />
      <circle cx="105" cy="109" r="2.5" className="fill-primary" />
      {/* Tipped pen nib resting on the page. */}
      <g transform="translate(88, 52) rotate(-32)">
        <rect x="-5" y="0" width="10" height="28" rx="2" className="fill-foreground" />
        <polygon
          points="-5,28 5,28 0,42"
          className="fill-primary-soft stroke-primary-hover"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <line x1="0" y1="31" x2="0" y2="40" className="stroke-primary-hover" strokeWidth="1" />
      </g>
    </svg>
  );
}

export default function StatusArt({ kind }: { kind: StatusArtKind }) {
  if (kind === "403") {
    return (
      <div
        aria-hidden="true"
        className="flex size-20 items-center justify-center rounded-chip bg-primary-soft text-primary-soft-foreground"
      >
        <LockIcon className="size-9" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-36 w-44 items-center justify-center md:h-40 md:w-48"
    >
      {kind === "404" ? <NotFoundArt /> : <ServerErrorArt />}
    </div>
  );
}
