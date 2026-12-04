// JISR_CB_FIX52: FIFO concurrency limiter with a bounded wait; exposes counters for deterministic tests.
export function createSlotLimiter({ max = 2, maxWaitMs = 20_000 } = {}) {
  let active = 0, peak = 0; const queue = []; const stats = { timedOut: 0, completed: 0 };
  async function run(fn) {
    if (active >= max) {
      await new Promise((resolve, reject) => {
        const w = { resolve: () => { clearTimeout(w.t); resolve(); } };
        w.t = setTimeout(() => { const k = queue.indexOf(w); if (k >= 0) queue.splice(k, 1); stats.timedOut++; reject(new Error('slot_queue_timeout')); }, maxWaitMs);
        queue.push(w);
      });
    } else { active++; peak = Math.max(peak, active); }
    try { return await fn(); } finally { stats.completed++; const next = queue.shift(); if (next) next.resolve(); else active--; }
  }
  return { run, stats, get active() { return active; }, get peak() { return peak; }, get queued() { return queue.length; } };
}
