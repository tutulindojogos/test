/* ===== v26 — exclusivo ✦ : tilt da carta holográfica + rastro de brilhos no cursor ===== */
(function () {
  const clk = document.querySelector('#sysClock b');
  if (clk) { const tick = () => { clk.textContent = new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}); }; tick(); setInterval(tick, 20000); }
  const B = document.body, REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches && matchMedia('(min-width: 901px)').matches;
  if (!fine) return;

  /* --- carta: inclina e espalha o brilho seguindo o mouse --- */
  const card = document.querySelector('.holo'), hc = card && card.querySelector('.hc');
  let raf = 0, px = 0, py = 0;
  function tilt() {
    raf = 0; if (!hc) return;
    const r = card.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const nx = Math.max(-1, Math.min(1, (px - cx) / (innerWidth * .45))), ny = Math.max(-1, Math.min(1, (py - cy) / (innerHeight * .45)));
    hc.style.setProperty('--ry', (nx * 14).toFixed(1) + 'deg'); hc.style.setProperty('--rx', (-ny * 12).toFixed(1) + 'deg');
    hc.style.setProperty('--mx', (50 + nx * 40).toFixed(0) + '%'); hc.style.setProperty('--my', (40 + ny * 40).toFixed(0) + '%');
    hc.style.setProperty('--gx', (nx * 14).toFixed(0) + 'px'); hc.style.setProperty('--gy', (ny * 14).toFixed(0) + 'px');
  }
  if (card && !REDUCE) addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY; if (px > 520) { if (card._on) { card._on = 0; hc.style.cssText = ''; } return; } card._on = 1;
    if (!raf) raf = requestAnimationFrame(tilt);
  }, { passive: true });

  /* --- rastro de brilhos (estrelinhas de 4 pontas, branco puro) --- */
  if (REDUCE) return;
  const cv = document.createElement('canvas'); cv.id = 'sparkTrail'; B.appendChild(cv);
  const x = cv.getContext('2d'); let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const P = []; let run = 0, lx = -99, ly = -99, last = 0;
  function star(cx, cy, R) {
    x.beginPath(); x.moveTo(cx, cy - R);
    x.quadraticCurveTo(cx + R * .16, cy - R * .16, cx + R, cy); x.quadraticCurveTo(cx + R * .16, cy + R * .16, cx, cy + R);
    x.quadraticCurveTo(cx - R * .16, cy + R * .16, cx - R, cy); x.quadraticCurveTo(cx - R * .16, cy - R * .16, cx, cy - R); x.fill();
  }
  function frame(t) {
    x.clearRect(0, 0, W, H);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i], k = (t - p.t0) / p.life;
      if (k >= 1) { P.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vy += .012;
      const a = (1 - k) * (k < .15 ? k / .15 : 1);
      x.save(); x.globalAlpha = a; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 8;
      x.translate(p.x, p.y); x.rotate(p.r + k * p.spin); star(0, 0, p.s * (1 - k * .5)); x.restore();
    }
    if (P.length) run = requestAnimationFrame(frame); else { run = 0; x.clearRect(0, 0, W, H); }
  }
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || B.classList.contains('lite')) return;
    const now = performance.now(), d = Math.hypot(e.clientX - lx, e.clientY - ly);
    if (d < 18 || now - last < 28) return; lx = e.clientX; ly = e.clientY; last = now;
    P.push({ x: e.clientX + (Math.random() - .5) * 8, y: e.clientY + (Math.random() - .5) * 8, vx: (Math.random() - .5) * .5, vy: Math.random() * .3 - .1,
      s: 3 + Math.random() * 5, r: Math.random() * 1.2, spin: (Math.random() - .5) * 2, t0: now, life: 650 + Math.random() * 450 });
    if (P.length > 36) P.shift();
    if (!run) run = requestAnimationFrame(frame);
  }, { passive: true });
})();
