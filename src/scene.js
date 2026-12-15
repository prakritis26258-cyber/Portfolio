// Interactive Circuit-Board / PCB Signal Canvas (no space/solar system!)
// Renders subtle hardware dot-matrix grid, glowing trace buses, and reactive signal pulses.
export function initCircuitCanvas() {
  const canvas = document.querySelector('canvas.pcb');
  if (!canvas) return { pulse() {} };
  const ctx = canvas.getContext('2d');

  let w = 0;
  let h = 0;
  let dpr = 1;
  const mx = { x: -999, y: -999 };
  const pulses = [];

  // Procedural orthogonal circuit traces
  let traces = [];
  function buildTraces() {
    traces = [];
    const step = 48;
    const cols = Math.ceil(w / step);
    const rows = Math.ceil(h / step);
    const count = Math.min(28, Math.max(12, Math.floor((cols * rows) / 26)));

    for (let i = 0; i < count; i++) {
      let cx = Math.floor(Math.random() * cols) * step;
      let cy = Math.floor(Math.random() * rows) * step;
      const pts = [{ x: cx, y: cy }];
      const segs = 3 + Math.floor(Math.random() * 4);
      for (let s = 0; s < segs; s++) {
        if (s % 2 === 0) cx += (Math.random() > 0.5 ? 1 : -1) * step * (1 + Math.floor(Math.random() * 3));
        else cy += (Math.random() > 0.5 ? 1 : -1) * step * (1 + Math.floor(Math.random() * 3));
        pts.push({ x: cx, y: cy });
      }
      traces.push({
        pts,
        t: Math.random(),
        speed: 0.002 + Math.random() * 0.003,
        color: i % 3 === 0 ? '#2dd4bf' : i % 3 === 1 ? '#5eead4' : '#fbbf24',
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildTraces();
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    mx.x = e.clientX;
    mx.y = e.clientY;
  }, { passive: true });

  function getPointOnTrace(pts, t) {
    const segCount = pts.length - 1;
    const scaled = t * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const local = scaled - idx;
    const a = pts[idx];
    const b = pts[idx + 1];
    return {
      x: a.x + (b.x - a.x) * local,
      y: a.y + (b.y - a.y) * local,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Subtle breadboard / PCB grid dots illuminated near cursor
    const spacing = 48;
    for (let x = spacing / 2; x < w; x += spacing) {
      for (let y = spacing / 2; y < h; y += spacing) {
        const dist = Math.hypot(x - mx.x, y - mx.y);
        const glow = Math.max(0, 1 - dist / 210);
        ctx.fillStyle = glow > 0.05
          ? `rgba(45, 212, 191, ${0.18 + glow * 0.65})`
          : 'rgba(153, 246, 228, 0.09)';
        const r = 1 + glow * 1.6;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Circuit traces & traveling packets
    for (const tr of traces) {
      ctx.beginPath();
      tr.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.07)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Node pads at ends
      const start = tr.pts[0];
      const end = tr.pts[tr.pts.length - 1];
      ctx.fillStyle = 'rgba(245, 239, 230, 0.09)';
      ctx.beginPath();
      ctx.arc(start.x, start.y, 2.5, 0, Math.PI * 2);
      ctx.arc(end.x, end.y, 2.5, 0, Math.PI * 2);
      ctx.fill();

      tr.t = (tr.t + tr.speed) % 1;
      const head = getPointOnTrace(tr.pts, tr.t);
      ctx.fillStyle = tr.color;
      ctx.shadowColor = tr.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Reactive shockwaves
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.r += 4;
      p.a *= 0.93;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = p.a;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (p.a < 0.03) pulses.splice(i, 1);
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  return {
    pulse(x = w / 2, y = h / 2, color = '#2ee6a6') {
      pulses.push({ x, y, r: 8, a: 0.75, color });
    },
  };
}
