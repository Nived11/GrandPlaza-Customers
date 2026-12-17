// SVG marker artwork for the live order tracking map.

const toDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;

const GREEN = "#015A41";

// 60x84 artwork; the dot at (30, 69) marks the exact map position.
const pin = (art: string) => `
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="168" viewBox="0 0 60 84">
  <defs>
    <filter id="s" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.18"/>
    </filter>
  </defs>
  <circle cx="30" cy="69" r="14" fill="#CDE5C4" opacity="0.55"/>
  <path d="M30 63C30 63 7 42 7 26a23 23 0 1 1 46 0C53 42 30 63 30 63Z" fill="#FBEFCB" filter="url(#s)"/>
  <path d="M30 57.5C30 57.5 11.5 39.5 11.5 26a18.5 18.5 0 1 1 37 0C48.5 39.5 30 57.5 30 57.5Z" fill="${GREEN}"/>
  ${art}
  <circle cx="30" cy="69" r="6.5" fill="${GREEN}" stroke="#FFFFFF" stroke-width="2.5"/>
</svg>`;

const hotelArt = `
  <g fill="#FFFFFF">
    <path d="M19.2 13.5h1.7v7.3h1.3v-7.3h1.7v7.3h1.3v-7.3h1.7v9.2c0 1.7-1 3-2.4 3.500V38a1.650 1.650 0 0 1-3.3 0V26.200c-1.400-.500-2.400-1.800-2.400-3.500z"/>
    <ellipse cx="37.500" cy="19.500" rx="5" ry="6.500"/>
    <rect x="35.850" y="24" width="3.300" height="15.600" rx="1.650"/>
  </g>`;

const homeArt = `
  <path d="M30 12.500L16.500 24.500h3.800V37a1.500 1.500 0 0 0 1.500 1.500h5.700v-8.200h5v8.200h5.700a1.500 1.500 0 0 0 1.500-1.500V24.500h3.800z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.200" stroke-linejoin="round"/>`;

export const HOTEL_PIN_URL = toDataUrl(pin(hotelArt));

export const HOME_PIN_URL = toDataUrl(pin(homeArt));

/**
 * Delivery partner marker: the scooter stays upright so it is always readable, and
 * the arrow on the rim turns to the direction of travel (0 = north, 90 = east).
 * Pass null when the direction isn't known yet.
 */
export const riderIconUrl = (heading: number | null) =>
  toDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 72 72">
  <defs>
    <filter id="ep-rider-s" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="1.5" stdDeviation="1.8" flood-color="#000" flood-opacity="0.28"/>
    </filter>
  </defs>
  <circle cx="36" cy="36" r="28" fill="#10B981" opacity="0.3">
    <animate attributeName="r" values="23;35" dur="1.6s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0.4;0" dur="1.6s" repeatCount="indefinite"/>
  </circle>
  ${
    heading === null
      ? ""
      : `<path transform="rotate(${heading} 36 36)" d="M36 1.5 47.5 19h-23Z" fill="${GREEN}" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/>`
  }
  <circle cx="36" cy="36" r="22" fill="${GREEN}" stroke="#FFFFFF" stroke-width="3" filter="url(#ep-rider-s)"/>
  <g transform="translate(20.5 20.5) scale(0.65)" fill="#FFFFFF">
    <rect x="3" y="14" width="14" height="13" rx="2.5"/>
    <circle cx="11" cy="38" r="5.5" fill="none" stroke="#FFFFFF" stroke-width="3.5"/>
    <circle cx="38" cy="38" r="5.5" fill="none" stroke="#FFFFFF" stroke-width="3.5"/>
    <path d="M5 34c0-4 3-5.500 7-5.500h9l3 5h6.500l4-16h3.500l-.500 12c-3.500.500-6 3-6.500 6.500H17c-1-5-11-5-12-2z"/>
    <path d="M31 17l-1.500-4.500H38" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="24" cy="7.500" r="4.500"/>
    <path d="M19.500 27l.500-11c.200-2.500 2-4 4.200-3.800 2.200.200 3.600 2 3.300 4.300l-.500 4 5 3v8h-4v-5.500z"/>
  </g>
</svg>`);
