// Game time is real time: the player's own clock sets the date, the daylight and every clock face.
let skew = 0;
export const now = () => new Date(Date.now() + skew);
// For checks only: pretend it is this hour today. With no hour, go back to real time.
export const pretend = h => { const d = new Date(); skew = h == null ? 0 : new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.round(h % 1 * 60)) - d; };
export const hourOf = d => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;

const formats = {}, seen = {};
function reading(zone, d) { // hours and minutes there, worked out once a minute
  if (!zone) return [d.getHours(), d.getMinutes()]; const k = Math.floor(d / 60000); if (seen[zone]?.k === k) return seen[zone].at;
  const f = formats[zone] ??= new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), at = f.formatToParts(d).filter(x => x.type === 'hour' || x.type === 'minute').map(x => +x.value);
  seen[zone] = { k, at }; return at;
}
export function hands(p, { x, y, r, zone }, d) {
  const [h, m] = reading(zone, d), to = (turn, n, c) => p.line(x, y, x + Math.round(Math.sin(turn * Math.PI * 2) * n), y - Math.round(Math.cos(turn * Math.PI * 2) * n), c);
  to(m / 60, r, '#3a3050'); to((h % 12 + m / 60) / 12, r * .6, '#c03a50');
}
