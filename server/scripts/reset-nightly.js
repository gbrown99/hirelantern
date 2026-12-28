// Used by the public demo: loads fresh sample data now, then again every night.
const { main: loadSampleData } = require('./populate-db');

const RESET_HOUR_UTC = 11;

function msUntilReset(now = new Date()) {
  const next = new Date(now);
  next.setUTCHours(RESET_HOUR_UTC, 0, 0, 0);
  if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
  return next - now;
}

// If loading the data fails, the error ends this script and Docker starts it again.
async function reset() {
  await loadSampleData();
  const wait = msUntilReset();
  console.log(`Next reset in ${(wait / (60 * 60 * 1000)).toFixed(1)} hours`);
  setTimeout(reset, wait);
}

if (require.main === module) reset();

module.exports = msUntilReset;
