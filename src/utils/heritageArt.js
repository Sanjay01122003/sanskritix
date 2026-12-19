const PALETTES = {
  'Crafts & Textiles': ['#5c2c12', '#c68b3c'],
  'Oral Traditions': ['#432369', '#d97706'],
  Architecture: ['#6e2b11', '#d4944c'],
  'Rituals & Festivals': ['#174a3c', '#d4a13e'],
  'Performing Arts': ['#1b4d32', '#c83e4d'],
  'Culinary Heritage': ['#733015', '#e09132'],
};

export function getHeritageArtworkDataUrl(item) {
  const [c1, c2] = PALETTES[item?.category] || ['#4a2511', '#c68b3c'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="#1b120c"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <g fill="none" stroke="${c2}" stroke-opacity="0.28">
      <circle cx="400" cy="250" r="95" stroke-width="1.5"/>
      <circle cx="400" cy="250" r="155" stroke-width="1" stroke-dasharray="6 6"/>
      <circle cx="400" cy="250" r="220" stroke-width="1"/>
      <path d="M400 70 L440 210 L580 250 L440 290 L400 430 L360 290 L220 250 L360 210 Z" stroke-width="1.2"/>
    </g>
    <circle cx="400" cy="250" r="14" fill="${c2}" fill-opacity="0.6"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}