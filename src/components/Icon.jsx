// SF Symbols stand-ins, 1.3px strokes. Props: name, size.
const P = {
  search: (
    <>
      <circle cx="7" cy="7" r="5" />
      <path d="m11 11 3.5 3.5" />
    </>
  ),
  sparkle: (
    <path
      d="M8 1.5c.4 3 1.6 4.6 5 5-3.4.4-4.6 2-5 5-.4-3-1.6-4.6-5-5 3.4-.4 4.6-2 5-5Z"
      fill="currentColor"
      stroke="none"
    />
  ),
  clear: (
    <>
      <circle cx="8" cy="8" r="6.2" />
      <path d="m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4" />
    </>
  ),
  mic: (
    <>
      <rect x="5.5" y="1.5" width="5" height="8.5" rx="2.5" />
      <path d="M3 8a5 5 0 0 0 10 0M8 13v2" />
    </>
  ),
  lines: <path d="M2 4h12M2 8h12M2 12h8" />,
  stop: (
    <>
      <circle cx="8" cy="8" r="6.5" />
      <rect x="5.5" y="5.5" width="5" height="5" rx="1" fill="currentColor" />
    </>
  ),
  plus: <path d="M8 2.5v11M2.5 8h11" />,
  chev: <path d="m4 6 4 4 4-4" />,
  chevRight: <path d="m6 4 4 4-4 4" />,
  back: <path d="M10 3.5 5.5 8l4.5 4.5" />,
  notes: (
    <>
      <rect x="2" y="2.5" width="12" height="11" rx="2" />
      <path d="M5 6.5h6M5 9.5h6" />
    </>
  ),
  sources: (
    <>
      <path d="M1.5 5a1.5 1.5 0 0 1 1.5-1.5h3l1.5 1.5H13A1.5 1.5 0 0 1 14.5 6.5v5.5A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12Z" />
    </>
  ),
  sidebar: (
    <>
      <rect x="1.5" y="3" width="13" height="10" rx="2" />
      <path d="M6 3v10" />
    </>
  ),
  share: <path d="M8 1.5v8M5 4.5l3-3 3 3M4 7H3v7h10V7h-1" />,
  copy: (
    <>
      <rect x="5" y="5" width="9" height="9" rx="2" />
      <path d="M11 3a1.5 1.5 0 0 0-1.5-1.5h-6A1.5 1.5 0 0 0 2 3v6a1.5 1.5 0 0 0 1.5 1.5" />
    </>
  ),
  pin: <path d="M10 1.5 14.5 6l-2 .5-3 3 .5 3-1.5 1.5-7-7L3 5.5l3 .5 3-3Z M5 11l-3.5 3.5" />,
  trash: <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4" />,
  pencil: <path d="m10.5 2.5 3 3-8 8H2.5v-3Z" />,
  para: <path d="M7 14V2h6M10 2v12M7 9a3.5 3.5 0 0 1 0-7" />,
  more: (
    <>
      <circle cx="3" cy="8" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="13" cy="8" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  arrow: <path d="M2.5 8h11M9.5 4l4 4-4 4" />,
  folder: (
    <path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3l1.5 1.5H13A1.5 1.5 0 0 1 14.5 6v6A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12Z" />
  ),
  import: <path d="M8 1.5v8M5 6.5l3 3 3-3M2.5 10.5v3h11v-3" />,
  doc: <path d="M4 1.5h5.5L13 5v9.5H4ZM9.5 1.5V5H13" />,
  return: <path d="M13 3.5v4H4M7 4.5l-3 3 3 3" />,
  moon: <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3 5.5 5.5 0 1 0 13 9.5Z" />,
};

export default function Icon({ name, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {P[name]}
    </svg>
  );
}
