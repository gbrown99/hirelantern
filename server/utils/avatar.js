const crypto = require('crypto');

// Draws a coloured square with someone's first letter, for people without a photo.
// The colour comes from the name, so it stays the same.
function defaultAvatar(username) {
  const hash = crypto.createHash('sha256').update(username.toLowerCase()).digest();
  const hue = hash.readUInt16BE(0) % 360;
  const letter = username
    .charAt(0)
    .toUpperCase()
    .replace(/[^A-Z0-9]/, '?');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 55% 45%)"/>
      <stop offset="1" stop-color="hsl(${(hue + 40) % 360} 60% 32%)"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" fill="url(#g)"/>
  <text x="32" y="43" font-family="system-ui, sans-serif" font-size="32" font-weight="600" fill="#fff" text-anchor="middle">${letter}</text>
</svg>`;
  return { data: Buffer.from(svg), contentType: 'image/svg+xml' };
}

module.exports = defaultAvatar;
