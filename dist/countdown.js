const scheduledChecks = ['2026-11-30', '2026-12-01', '2026-12-05', '2026-12-06', '2026-12-13']
  .map(date => new Date(date + 'T18:00:00Z'));
const checkDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric'
});
function updateCountdown() {
  const now = Date.now();
  const next = scheduledChecks.find(date => date.getTime() > now);
  const timer = document.getElementById('timer');
  const label = document.getElementById('nextCheck');
  if (!next) {
    timer.textContent = '00:00:00';
    label.textContent = 'The scheduled check window has ended. Open the price log to see what was recorded.';
    return false;
  }
  const seconds = Math.ceil((next.getTime() - now) / 1000);
  const days = Math.floor(seconds / 86400);
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
  timer.textContent = (days ? days + 'd ' : '') + clock;
  label.textContent = 'Next price check · ' + checkDate.format(next) + ' at 1 p.m. Eastern';
  return true;
}
if (updateCountdown()) {
  const tick = setInterval(() => { if (!updateCountdown()) clearInterval(tick); }, 1000);
}
