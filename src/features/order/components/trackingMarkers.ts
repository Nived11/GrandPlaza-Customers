// SVG marker artwork for the live order tracking map.

const toDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;

const pin = (id: string, from: string, to: string, ring: string, art: string) => `
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="80" viewBox="0 0 64 80">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <filter id="${id}-s" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#000" flood-opacity="0.28"/>
    </filter>
  </defs>
  <ellipse cx="32" cy="75" rx="13" ry="3.5" fill="#000" opacity="0.16"/>
  <path d="M32 74C32 74 7 50 7 30a25 25 0 1 1 50 0C57 50 32 74 32 74Z"
        fill="url(#${id})" stroke="${ring}" stroke-width="2.5" filter="url(#${id}-s)"/>
  <circle cx="32" cy="29.5" r="20" fill="#FFFDF8"/>
  ${art}
</svg>`;

const hotelArt = `
  <path d="M19 43h26" stroke="#0F3D2E" stroke-width="2" stroke-linecap="round"/>
  <rect x="22" y="17" width="20" height="26" rx="2" fill="#0F3D2E"/>
  <path d="M32 9.8l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#D4AF37"/>
  <g fill="#F5D77A">
    <rect x="25.5" y="21" width="4" height="4" rx=".8"/>
    <rect x="34.5" y="21" width="4" height="4" rx=".8"/>
    <rect x="25.5" y="28" width="4" height="4" rx=".8"/>
    <rect x="34.5" y="28" width="4" height="4" rx=".8"/>
  </g>
  <path d="M28.5 43v-5.5a3.5 3.5 0 0 1 7 0V43z" fill="#D4AF37"/>`;

const homeArt = `
  <rect x="39" y="15" width="4.5" height="9" rx="1" fill="#0F3D2E"/>
  <path d="M21 28v15.5a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V28L32 19z" fill="#F3E5C4" stroke="#0F3D2E" stroke-width="2"/>
  <path d="M16.5 30.5L32 16.5l15.5 14" fill="none" stroke="#0F3D2E" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M28.5 45.5V36a3.5 3.5 0 0 1 7 0v9.5z" fill="#D9A441"/>
  <circle cx="33.5" cy="39.5" r=".9" fill="#0F3D2E"/>`;

export const HOTEL_PIN_URL = toDataUrl(
  pin("ep-hotel", "#17543F", "#082A1F", "#D4AF37", hotelArt)
);

export const HOME_PIN_URL = toDataUrl(
  pin("ep-home", "#EDBE5B", "#C68C24", "#FFFFFF", homeArt)
);

export const RIDER_ICON_URL = toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
  <defs>
    <filter id="ep-rider-s" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#000" flood-opacity="0.3"/>
    </filter>
  </defs>
  <circle cx="48" cy="48" r="38" fill="#10B981" opacity="0.3">
    <animate attributeName="r" values="34;47" dur="1.6s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.45;0" dur="1.6s" repeatCount="indefinite"/>
  </circle>
  <circle cx="48" cy="48" r="35" fill="#FFFDF8" stroke="#0F3D2E" stroke-width="3.5" filter="url(#ep-rider-s)"/>
  <g transform="translate(16 16)">
    <path d="M8 55h48" stroke="#0F3D2E" stroke-opacity=".12" stroke-width="3" stroke-linecap="round"/>
    <!-- food box -->
    <rect x="4" y="19" width="19" height="19" rx="3.5" fill="#D9A441" stroke="#8C6415" stroke-width="1.6"/>
    <path d="M10 24v4a2 2 0 0 0 4 0v-4M12 24v10M18 24c-2.6 1-2.6 6 0 6.5V34" fill="none" stroke="#FFF" stroke-width="1.6" stroke-linecap="round"/>
    <!-- scooter body -->
    <path d="M6 45c0-6 4-8 10-8h11l4 7h11l5-17h5l-1 18a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#0F3D2E"/>
    <path d="M47 27l-2-6h9" fill="none" stroke="#0F3D2E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="53.5" cy="28" r="2.6" fill="#FACC15"/>
    <!-- rider -->
    <path d="M28 35l1-15c.3-4 3-6 6-5.5s5 3 4.500 6.500L38 29l6 4v10h-6v-7l-8-1z" fill="#10B981"/>
    <path d="M36 19l8 5 5-3" fill="none" stroke="#059669" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="35" cy="7.5" r="8" fill="#D9A441" stroke="#8C6415" stroke-width="1.6"/>
    <path d="M36 4.500h6.500c.8 2 .8 4.500 0 6.500H36a3.250 3.250 0 0 1 0-6.500z" fill="#0F3D2E"/>
    <!-- wheels -->
    <g fill="#1E293B">
      <circle cx="15" cy="49" r="7.5"/>
      <circle cx="48" cy="49" r="7.5"/>
    </g>
    <g fill="#E2E8F0">
      <circle cx="15" cy="49" r="3.2"/>
      <circle cx="48" cy="49" r="3.2"/>
    </g>
  </g>
</svg>`);
