// Simple line icons (24×24, stroke). Each " M" starts a new sub-path.
const paths = {
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  arrowLeft: 'M19 12H5M11 6l-6 6 6 6',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  arrowDown: 'M12 5v14M6 13l6 6 6-6',
  arrowUp: 'M12 19V5M6 11l6-6 6 6',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  pin: 'M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z M12 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  code: 'M9 18l-6-6 6-6M15 6l6 6-6 6',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z M5 11a7 7 0 0 0 14 0M12 18v3',
  sparkles: 'M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9L18 15Z',
  users: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M22 20v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M16 8l-2.3 5.7L8 16l2.3-5.7L16 8Z',
  shield: 'M12 22s8-3.4 8-9.5V6l-8-3-8 3v6.5C4 18.6 12 22 12 22Z',
  shieldCheck: 'M12 22s8-3.4 8-9.5V6l-8-3-8 3v6.5C4 18.6 12 22 12 22Z M9 12l2 2 4-4',
  check: 'M4 12.5 9 17.5 20 6.5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  chevronDown: 'M6 9l6 6 6-6',
  instagram:
    'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M17.5 6.5h.01',
  whatsapp:
    'M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6L3 21Z M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 1c-1.2-.5-2.4-1.7-2.9-2.9l1-1-1-2L9 8.5Z',
  plus: 'M12 5v14M5 12h14',
  star: 'M12 3l2.9 6.2 6.6.9-4.9 4.6 1.2 6.6L12 18.2 5.2 21.3l1.2-6.6L1.5 10.1l6.6-.9L12 3Z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z M12 1.5v2.2M12 20.3v2.2M3.5 3.5l1.6 1.6M18.9 18.9l1.6 1.6M1.5 12h2.2M20.3 12h2.2M3.5 20.5l1.6-1.6M18.9 5.1l1.6-1.6',
  moon: 'M20.8 13.4A8.5 8.5 0 1 1 10.6 3.2a6.7 6.7 0 0 0 10.2 10.2Z',
  broadcast: 'M12 13a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8M12 13v8',
  pen: 'M15 4l5 5L9 20H4v-5L15 4Z M13 6l5 5',
  boxes: 'M7.5 4.5 12 7v5l-4.5 2.5L3 12V7l4.5-2.5Z M16.5 4.5 21 7v5l-4.5 2.5L12 12V7l4.5-2.5Z M12 12l4.5 2.5V19.5L12 22l-4.5-2.5V14.5L12 12Z',
  megaphone: 'M3 10v4h4l8 4V6L7 10H3Z M19 9a4 4 0 0 1 0 6M7 14l1.5 5h3L10 15',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z',
  asterisk: 'M12 4v16M5.1 8l13.8 8M18.9 8 5.1 16',
  table: 'M4 4h16v16H4z M4 9.5h16M4 15h16M9.5 4v16M15 4v16',
  userPlus: 'M15 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M8.5 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M19 8v6M16 11h6',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 6v6l4 2',
  cap: 'M2 9l10-5 10 5-10 5L2 9Z M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6',
  terminal: 'M4 17l6-5-6-5M12 19h8',
  network: 'M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M5 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M19 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M12 9v3M12 12l-5.5 3.5M12 12l5.5 3.5',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M12 11v6M12 7.5v.01',
}

export default function Icon({ name, size = 18, className = '', strokeWidth = 1.7 }) {
  const d = paths[name]
  if (!d) return null

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  )
}
