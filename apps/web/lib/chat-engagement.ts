// Time counted only while the chat is visible and within 60 seconds of an interaction.
// Report two milestones per room visit, never the interaction, text, or room ID.
export function chatTimer(report: (seconds: number) => void) {
  let activeUntil = 0;
  let last = 0;
  let total = 0;
  const thresholds = [60, 180];

  function tick(now: number) {
    total += Math.max(0, Math.min(now, activeUntil) - last);
    last = now;
    if (thresholds.length && total >= thresholds[0] * 1000) report(thresholds.shift()!);
  }
  return {
    tick,
    interact(now: number) { tick(now); activeUntil = now + 60_000; },
    pause(now: number) { tick(now); activeUntil = 0; },
  };
}
