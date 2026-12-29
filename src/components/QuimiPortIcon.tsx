type IconSize = "sm" | "md";

type QuimiPortIconProps = {
  size?: IconSize;
};

const ICON_SIZE_CLASSES: Record<IconSize, string> = {
  sm: "h-7 w-10",
  md: "h-9 w-12",
};

export default function QuimiPortIcon({ size = "md" }: QuimiPortIconProps) {
  return (
    <svg
      className={ICON_SIZE_CLASSES[size]}
      viewBox="0 0 44 32"
      fill="none"
      aria-hidden="true"
    >
      <rect x="6" y="13" width="6" height="5" rx="0.8" fill="#0F5C5C" />
      <rect x="13" y="13" width="6" height="5" rx="0.8" fill="#0F5C5C" />
      <rect x="20" y="13" width="6" height="5" rx="0.8" fill="#0F5C5C" />
      <rect x="13" y="7" width="6" height="5" rx="0.8" fill="#0F5C5C" />
      <rect x="20" y="7" width="6" height="5" rx="0.8" fill="#0F5C5C" />
      <rect x="20" y="1" width="6" height="5" rx="0.8" fill="#0B4646" />
      <rect
        x="28"
        y="9"
        width="7"
        height="9"
        rx="1"
        stroke="#0F5C5C"
        strokeWidth="1.8"
        fill="#E6F1F1"
      />
      <rect x="30" y="11" width="3" height="2.2" fill="#0F5C5C" />
      <rect x="31" y="5" width="2.4" height="4" rx="0.5" fill="#0B4646" />
      <path d="M2 19H42L37.5 26H6.5L2 19Z" fill="#0F5C5C" />
      <path
        d="M2 29.5C5 28 8 31 11 29.5C14 28 17 31 20 29.5C23 28 26 31 29 29.5C32 28 35 31 38 29.5C39.5 28.7 41 28.7 42 29.5"
        stroke="#0F5C5C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
