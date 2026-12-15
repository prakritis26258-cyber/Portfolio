import Lenis from 'lenis';
import { sound } from './audio.js';
import { initOpeningGate } from './film.js';
import { initCircuitCanvas } from './scene.js';

// ── 1. PCB TRACE BACKGROUND & SMOOTH SCROLL ──────────────────────────────
const pcb = initCircuitCanvas();

const lenis = new Lenis({
  duration: 1.05,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
});
function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const sel = a.getAttribute('href');
    if (!sel || sel === '#') return;
    const target = document.querySelector(sel);
    if (!target) return;
    e.preventDefault();
    sound.playTick();
    document.querySelector('.nav')?.classList.remove('is-open');
    lenis.scrollTo(target, { offset: -20 });
  });
});

// Active section tracking for nav & bottom dock
const sections = [...document.querySelectorAll('section[data-sec]')];
const navLinks = [...document.querySelectorAll('.nav-links a')];
const dockLinks = [...document.querySelectorAll('.dock a')];

window.addEventListener('scroll', () => {
  const mid = window.scrollY + window.innerHeight * 0.42;
  let activeId = sections[0]?.id;
  for (const sec of sections) {
    if (sec.offsetTop <= mid) activeId = sec.id;
  }
  navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === `#${activeId}`));
  dockLinks.forEach((l) => l.classList.toggle('is-on', l.getAttribute('href') === `#${activeId}`));
}, { passive: true });

// Mobile menu & sound toggle
const nav = document.querySelector('.nav');
const menuBtn = document.querySelector('.menu-toggle');
menuBtn?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});

const soundBtn = document.querySelector('.sound-toggle');
soundBtn?.addEventListener('click', () => {
  const on = sound.toggle();
  soundBtn.setAttribute('aria-pressed', String(on));
  showToast(on ? 'Audio SFX enabled' : 'Audio muted');
});
window.addEventListener('keydown', (e) => {
  if ((e.key === 'm' || e.key === 'M') && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    const on = sound.toggle();
    soundBtn?.setAttribute('aria-pressed', String(on));
    showToast(on ? 'Audio SFX enabled' : 'Audio muted');
  }
});

// ── 2. INTERACTIVE MOVING CAT COMPANION (MEOW-3000) ───────────────────────
const catMover = document.getElementById('cat-mover');
const catSvg = document.getElementById('cat-svg');
const catBubble = document.getElementById('cat-bubble');
const eyeL = document.querySelector('#eye-l .pupil');
const eyeR = document.querySelector('#eye-r .pupil');

const CAT_LINES = [
  { emoji: '😻', text: 'Meow~ Purr-fectly calibrated at 100% teal vibes! 🐾' },
  { emoji: '⌨️', text: 'I stepped on the Arduino keyboard and fixed your bug! ✨' },
  { emoji: '😼', text: 'Touch my jumper wires and I will knock them off the desk! 💥' },
  { emoji: '🎮', text: 'Scroll down to play the Scratchathon game—I dare you! 🕹️' },
  { emoji: '💖', text: 'Certified Chief Purr Officer & Hardware Inspector 🐾' },
];
const CAT_JOKES = [
  { emoji: '😹', text: 'Why did the cat sit on the Arduino? To catch the mouse pointer! 🖱️' },
  { emoji: '🐟', text: 'Cat’s favorite AI prompt: "Give me treats, zero hallucinations." 🤖' },
  { emoji: '📡', text: 'My ultrasonic sensor says you are 100% awesome. Meow! ✨' },
  { emoji: '💡', text: 'Why did kitty stare at the LDR lamp? Waiting for dramatic lighting! 😎' },
];
let catLineIdx = 0;
let jokeIdx = 0;
let catTargetX = 0;
let catTargetY = 0;
let catCurX = 0;
let catCurY = 0;

window.addEventListener('pointermove', (e) => {
  if (!catSvg || !eyeL || !eyeR) return;
  const r = catSvg.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * 0.38;
  const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
  const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
  eyeL.setAttribute('cx', (dx * 4.4).toFixed(2));
  eyeL.setAttribute('cy', (dy * 4.4).toFixed(2));
  eyeR.setAttribute('cx', (dx * 4.4).toFixed(2));
  eyeR.setAttribute('cy', (dy * 4.4).toFixed(2));
  catTargetX = dx * 22;
  catTargetY = dy * 12;
}, { passive: true });

// Continuous smooth spring movement + playful idle sway so cat always feels alive
function animateCatMotion(t) {
  if (catMover) {
    const idleX = Math.sin(t * 0.0018) * 10;
    const idleY = Math.cos(t * 0.0026) * 5;
    catCurX += (catTargetX + idleX - catCurX) * 0.08;
    catCurY += (catTargetY + idleY - catCurY) * 0.08;
    const tilt = (catCurX * 0.28).toFixed(2);
    catMover.style.transform = `translate3d(${catCurX.toFixed(1)}px, ${catCurY.toFixed(1)}px, 0) rotate(${tilt}deg)`;
  }
  requestAnimationFrame(animateCatMotion);
}
requestAnimationFrame(animateCatMotion);

function spawnEmojis(x, y, pool = ['💖', '🐾', '✨', '😻'], count = 5) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('span');
      el.className = 'cat-heart';
      el.textContent = pool[Math.floor(Math.random() * pool.length)];
      el.style.left = `${x + (Math.random() - 0.5) * 44}px`;
      el.style.top = `${y - 8 + (Math.random() - 0.5) * 16}px`;
      el.style.setProperty('--ex', `${(Math.random() - 0.5) * 56}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1050);
    }, i * 55);
  }
}

function petCat(msg, x, y, emoji = '😻', pool = ['💖', '🐾', '✨', '😻', '💚']) {
  if (!catSvg) return;
  sound.autoUnlock();
  catSvg.classList.remove('is-pet', 'is-zoomies');
  void catSvg.offsetWidth;
  catSvg.classList.add('is-pet');
  sound.playMeow();
  if (catBubble) {
    const item = msg ? { emoji, text: msg } : CAT_LINES[catLineIdx++ % CAT_LINES.length];
    catBubble.innerHTML = `<span id="cat-mood">${item.emoji}</span> ${item.text}`;
  }
  const rx = x ?? (catSvg.getBoundingClientRect().left + catSvg.getBoundingClientRect().width / 2);
  const ry = y ?? (catSvg.getBoundingClientRect().top + 40);
  spawnEmojis(rx, ry, pool, 5);
}

catSvg?.addEventListener('pointerenter', () => {
  if (sound.enabled) sound.playPurr();
});
catSvg?.addEventListener('click', (e) => {
  petCat(null, e.clientX, e.clientY);
  spawnConfetti(e.clientX, e.clientY, 16);
});
document.querySelectorAll('[data-cat]').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    const mode = btn.dataset.cat;
    if (mode === 'pet') {
      petCat(null, e.clientX, e.clientY);
    } else if (mode === 'joke') {
      const j = CAT_JOKES[jokeIdx++ % CAT_JOKES.length];
      petCat(j.text, e.clientX, e.clientY, j.emoji, ['😹', '🐟', '✨', '🐾']);
    } else if (mode === 'party') {
      petCat('CATNIP ZOOMIES!! PURR MODE MAXIMUM!! 🐾⚡', e.clientX, e.clientY, '🥳', ['🥳', '⚡', '🐾', '🎉', '😻']);
      catSvg?.classList.remove('is-pet', 'is-zoomies');
      void catSvg?.offsetWidth;
      catSvg?.classList.add('is-zoomies');
      spawnConfetti(e.clientX, e.clientY, 44);
      sound.playMeow();
      setTimeout(() => sound.playPurr(), 260);
    }
  });
});

// ── 3. CREW TILT, REVEALS & COUNTERS ──────────────────────────────────────
const tiltEl = document.querySelector('[data-tilt]');
if (tiltEl) {
  tiltEl.addEventListener('pointermove', (e) => {
    const r = tiltEl.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tiltEl.style.transform = `perspective(700px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
  });
  tiltEl.addEventListener('pointerleave', () => { tiltEl.style.transform = ''; });
}

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    entry.target.querySelectorAll('[data-count]').forEach((dd) => {
      if (dd.dataset.counted) return;
      dd.dataset.counted = '1';
      const target = parseInt(dd.dataset.count, 10) || 0;
      let cur = 0;
      const step = () => {
        cur++;
        dd.textContent = String(cur).padStart(2, '0');
        if (cur < target) setTimeout(step, 95);
      };
      if (target > 0) step();
    });
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));

// ── 4. HARDWARE PROTOTYPE SIMULATORS ─────────────────────────────────────
const hSlider = document.getElementById('sim-height');
const wSlider = document.getElementById('sim-weight');
const hwLbl = document.getElementById('sim-h-lbl');
const echoEl = document.getElementById('sim-echo');
const gapEl = document.getElementById('sim-gap');
const bmiEl = document.getElementById('sim-bmi');
const personEl = document.getElementById('gantry-person');
const beamEl = document.getElementById('gantry-beam');

function updateBiometric() {
  if (!hSlider || !wSlider) return;
  const h = Number(hSlider.value);
  const w = Number(wSlider.value);
  const gap = Math.max(5, 200 - h);
  const echoMs = ((2 * gap) / 34.3).toFixed(2);
  const bmi = (w / Math.pow(h / 100, 2)).toFixed(1);

  if (hwLbl) hwLbl.textContent = `${h} cm · ${w} kg`;
  if (echoEl) echoEl.textContent = `${echoMs} ms`;
  if (gapEl) gapEl.textContent = `${gap} cm`;
  if (bmiEl) bmiEl.textContent = bmi;

  // Map height 110..195 to visual pixel height 42..96px inside 145px gantry box
  const personPx = Math.round(42 + ((h - 110) / 85) * 52);
  const beamPx = Math.max(8, 106 - personPx);
  if (personEl) personEl.style.height = `${personPx}px`;
  if (beamEl) beamEl.style.height = `${beamPx}px`;
}
hSlider?.addEventListener('input', updateBiometric);
wSlider?.addEventListener('input', updateBiometric);
updateBiometric();

// Smart Lamp & Security Table
const ldrSlider = document.getElementById('sim-ldr');
const ldrLbl = document.getElementById('sim-ldr-lbl');
const lampBox = document.getElementById('lamp-box');
const lampState = document.getElementById('lamp-state');
const alarmState = document.getElementById('alarm-state');
let tamper = false;

function updateLamp() {
  if (!ldrSlider || !lampBox) return;
  const lux = Number(ldrSlider.value);
  const dark = lux < 45;
  if (ldrLbl) ldrLbl.textContent = `${lux}% (${dark ? 'Dark' : 'Bright'})`;
  lampBox.classList.toggle('is-lit', dark);
  lampBox.classList.toggle('is-alarm', tamper);
  if (lampState) lampState.textContent = dark ? '💡✨ LAMP ON — Auto Night Mode' : '☀️😎 LAMP OFF — Energy Saved';
  if (alarmState) {
    alarmState.textContent = tamper ? '🚨 HANDS OFF THE DESK! CALLING MOM!' : '🛡️ Security Table: Armed & Judgy';
    alarmState.style.color = tamper ? 'var(--coral)' : 'var(--dim)';
  }
}
ldrSlider?.addEventListener('input', updateLamp);
document.getElementById('sim-tamper-btn')?.addEventListener('click', (e) => {
  tamper = true;
  updateLamp();
  sound.playBuzz();
  pcb.pulse(e.clientX, e.clientY, '#fbbf24');
  spawnEmojis(e.clientX, e.clientY, ['🚨', '😱', '🔊', '🐾'], 6);
  showToast('🚨 Desk Intruder Detected! Buzzer screaming!');
});
document.getElementById('sim-reset-btn')?.addEventListener('click', () => {
  tamper = false;
  updateLamp();
  sound.playTick();
});
updateLamp();

// Multi-Agent AI Mini Pipeline
const AGENT_ANSWERS = {
  smoke: 'Overthinker → Builder → Hype Agent: Zero magic smoke! Just 47 jumper wires, Arduino, ultrasonic sensors, load cells, and sheer determination.',
  hire: 'Overthinker → Builder → Hype Agent: She has a Patent Secured, ATL Marathon Top 10, builds real hardware AND Multi-Agent AI, and didn’t even use Comic Sans.',
  superpower: 'Overthinker → Builder → Hype Agent: Turning random sensors + Blender 3D + Spark AR + singing + drawings into an unfair multi-talent combo.',
};
const agNodes = [document.getElementById('ag-1'), document.getElementById('ag-2'), document.getElementById('ag-3')];
const agOut = document.getElementById('agent-out');

document.querySelectorAll('.agent-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.agent-chip').forEach((c) => c.classList.remove('is-active'));
    chip.classList.add('is-active');
    const key = chip.dataset.prompt;
    agNodes.forEach((n) => n?.classList.remove('is-active'));
    if (agOut) agOut.textContent = 'Running multi-agent handoff…';

    [0, 1, 2].forEach((i) => {
      setTimeout(() => {
        agNodes[i]?.classList.add('is-active');
        sound.playChime(460 + i * 110);
        if (i === 2 && agOut) {
          agOut.textContent = AGENT_ANSWERS[key] || '';
        }
      }, i * 260);
    });
  });
});

// ── 5. SCRATCHATHON ARCADE MINI-GAME ("CATCH THE HARDWARE!") ─────────────
const arcCanvas = document.getElementById('arcade-canvas');
const arcCtx = arcCanvas?.getContext('2d');
const arcScoreEl = document.getElementById('arc-score');
const arcTimeEl = document.getElementById('arc-time');
const arcBestEl = document.getElementById('arc-best');
const arcStartBtn = document.getElementById('arc-start');

let bestScore = Number(localStorage.getItem('ps_arcade_best') || 0);
if (arcBestEl) arcBestEl.textContent = String(bestScore);

const game = {
  running: false,
  score: 0,
  timeLeft: 30,
  trayX: 320,
  trayW: 92,
  items: [],
  keys: { left: false, right: false },
  lastSpawn: 0,
  timerId: null,
};

function spawnItem() {
  const roll = Math.random();
  let kind = 'sensor'; // +10
  if (roll > 0.82) kind = 'spark'; // +25
  else if (roll > 0.62) kind = 'bug'; // -15
  else if (roll > 0.35) kind = 'arduino'; // +15

  game.items.push({
    x: 28 + Math.random() * (640 - 56),
    y: -18,
    vy: 2.3 + Math.random() * 2.2,
    kind,
  });
}

function drawArcade(now) {
  if (!arcCtx) return;
  const W = 640;
  const H = 320;
  arcCtx.clearRect(0, 0, W, H);

  // Grid backdrop
  arcCtx.strokeStyle = 'rgba(245, 239, 230, 0.05)';
  arcCtx.lineWidth = 1;
  for (let x = 0; x < W; x += 32) {
    arcCtx.beginPath(); arcCtx.moveTo(x, 0); arcCtx.lineTo(x, H); arcCtx.stroke();
  }
  for (let y = 0; y < H; y += 32) {
    arcCtx.beginPath(); arcCtx.moveTo(0, y); arcCtx.lineTo(W, y); arcCtx.stroke();
  }

  if (game.running) {
    if (game.keys.left) game.trayX -= 7;
    if (game.keys.right) game.trayX += 7;
    game.trayX = Math.max(game.trayW / 2 + 8, Math.min(W - game.trayW / 2 - 8, game.trayX));

    if (now - game.lastSpawn > 540) {
      spawnItem();
      game.lastSpawn = now;
    }

    for (let i = game.items.length - 1; i >= 0; i--) {
      const it = game.items[i];
      it.y += it.vy;

      // Draw item
      arcCtx.save();
      arcCtx.translate(it.x, it.y);
      if (it.kind === 'sensor') {
        arcCtx.fillStyle = '#2dd4bf';
        arcCtx.beginPath(); arcCtx.arc(0, 0, 11, 0, Math.PI * 2); arcCtx.fill();
        arcCtx.fillStyle = '#041517';
        arcCtx.font = 'bold 10px JetBrains Mono'; arcCtx.textAlign = 'center'; arcCtx.textBaseline = 'middle';
        arcCtx.fillText('S', 0, 1);
      } else if (it.kind === 'arduino') {
        arcCtx.fillStyle = '#ecfdf5';
        arcCtx.fillRect(-11, -9, 22, 18);
        arcCtx.fillStyle = '#041517';
        arcCtx.font = 'bold 10px JetBrains Mono'; arcCtx.textAlign = 'center'; arcCtx.textBaseline = 'middle';
        arcCtx.fillText('MCU', 0, 1);
      } else if (it.kind === 'spark') {
        arcCtx.fillStyle = '#38bdf8';
        arcCtx.beginPath();
        arcCtx.moveTo(0, -13); arcCtx.lineTo(12, 0); arcCtx.lineTo(0, 13); arcCtx.lineTo(-12, 0);
        arcCtx.closePath(); arcCtx.fill();
      } else {
        arcCtx.fillStyle = '#fbbf24';
        arcCtx.beginPath(); arcCtx.arc(0, 0, 11, 0, Math.PI * 2); arcCtx.fill();
        arcCtx.fillStyle = '#160700';
        arcCtx.font = 'bold 12px JetBrains Mono'; arcCtx.textAlign = 'center'; arcCtx.textBaseline = 'middle';
        arcCtx.fillText('✕', 0, 1);
      }
      arcCtx.restore();

      // Collision with tray
      if (it.y >= H - 36 && it.y <= H - 10 && Math.abs(it.x - game.trayX) < game.trayW / 2 + 10) {
        if (it.kind === 'bug') {
          game.score = Math.max(0, game.score - 15);
          sound.playBuzz();
        } else {
          const pts = it.kind === 'spark' ? 25 : it.kind === 'arduino' ? 15 : 10;
          game.score += pts;
          sound.playCoin();
        }
        if (arcScoreEl) arcScoreEl.textContent = String(game.score);
        game.items.splice(i, 1);
        continue;
      }
      if (it.y > H + 20) game.items.splice(i, 1);
    }
  } else {
    arcCtx.fillStyle = 'rgba(236, 253, 245, 0.9)';
    arcCtx.font = '700 18px Space Grotesk';
    arcCtx.textAlign = 'center';
    arcCtx.fillText('Press "Start 30s Round" to play!', W / 2, H / 2 - 8);
    arcCtx.fillStyle = '#8fd3cb';
    arcCtx.font = '12px JetBrains Mono';
    arcCtx.fillText('Catch Sensors · Dodge Smoke-Generating Bugs', W / 2, H / 2 + 18);
  }

  // Draw Rover Tray
  arcCtx.fillStyle = '#2dd4bf';
  arcCtx.beginPath();
  arcCtx.roundRect(game.trayX - game.trayW / 2, H - 24, game.trayW, 12, 6);
  arcCtx.fill();

  requestAnimationFrame(drawArcade);
}
requestAnimationFrame(drawArcade);

arcStartBtn?.addEventListener('click', () => {
  clearInterval(game.timerId);
  game.running = true;
  game.score = 0;
  game.timeLeft = 30;
  game.items = [];
  if (arcScoreEl) arcScoreEl.textContent = '0';
  if (arcTimeEl) arcTimeEl.textContent = '30s';
  sound.playBoot();

  game.timerId = setInterval(() => {
    game.timeLeft--;
    if (arcTimeEl) arcTimeEl.textContent = `${game.timeLeft}s`;
    if (game.timeLeft <= 0) {
      clearInterval(game.timerId);
      game.running = false;
      if (game.score > bestScore) {
        bestScore = game.score;
        localStorage.setItem('ps_arcade_best', String(bestScore));
        if (arcBestEl) arcBestEl.textContent = String(bestScore);
        showToast(`New Record: ${bestScore}! Certified Hardware Ninja 🏆`);
      } else {
        showToast(`Round over! ${game.score} pts — no Arduinos were harmed.`);
      }
      sound.playBoop();
    }
  }, 1000);
});

arcCanvas?.addEventListener('pointermove', (e) => {
  const r = arcCanvas.getBoundingClientRect();
  game.trayX = ((e.clientX - r.left) / r.width) * 640;
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') game.keys.left = true;
  if (e.key === 'ArrowRight') game.keys.right = true;
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft') game.keys.left = false;
  if (e.key === 'ArrowRight') game.keys.right = false;
});

// ── 6. INTERACTIVE SKILL CIRCUIT BOARD ───────────────────────────────────
const CHIPS = [
  { id: 'c1', grp: 'hw', label: 'Arduino', x: 140, y: 110, note: 'Microcontroller automation & smart table control' },
  { id: 'c2', grp: 'hw', label: 'Ultrasonic', x: 290, y: 80, note: 'HC-SR04 time-of-flight height & proximity sensing' },
  { id: 'c3', grp: 'hw', label: 'Load Cell', x: 260, y: 185, note: 'HX711 digital weight sensing' },
  { id: 'c4', grp: 'hw', label: 'LDR & Alert', x: 130, y: 230, note: 'Ambient lamp dimming & theft tamper buzzer' },
  { id: 'c5', grp: 'ai', label: 'Personal AI', x: 470, y: 95, note: 'NST Headstart: Build your Personal AI Assistant' },
  { id: 'c6', grp: 'ai', label: 'Multi-Agent', x: 630, y: 125, note: 'NST Headstart: Coordinated Multi-Agent AI' },
  { id: 'c7', grp: 'creative', label: 'Spark AR', x: 645, y: 260, note: 'Augmented reality interactive lenses & effects' },
  { id: 'c8', grp: 'creative', label: 'Blender 3D', x: 660, y: 380, note: '3D asset modeling & spatial visuals' },
  { id: 'c9', grp: 'creative', label: 'Scratchathon', x: 500, y: 360, note: 'Newton School Games Hackathon 2026' },
  { id: 'c10', grp: 'lead', label: 'NYP & MUN', x: 195, y: 370, note: 'National Youth Parliament & AIESEC MUN Organising' },
  { id: 'c11', grp: 'lead', label: 'Arts & Voice', x: 350, y: 400, note: 'Siyaahi handwriting, singing & drawings' },
];
const WIRES = [
  ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c1'],
  ['c2', 'c5'], ['c5', 'c6'], ['c6', 'c7'], ['c7', 'c8'],
  ['c8', 'c9'], ['c9', 'c3'], ['c10', 'c11'], ['c11', 'c9'], ['c4', 'c10'],
];

const wireSvg = document.querySelector('.wire-svg');
const chipSvg = document.querySelector('.chip-svg');
const circuitTip = document.querySelector('.circuit-tip');
const skillCards = [...document.querySelectorAll('.skill-card')];

function buildCircuitBoard() {
  if (!wireSvg || !chipSvg) return;
  const map = Object.fromEntries(CHIPS.map((c) => [c.id, c]));

  WIRES.forEach(([a, b]) => {
    const p1 = map[a];
    const p2 = map[b];
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const midX = (p1.x + p2.x) / 2;
    path.setAttribute('d', `M${p1.x} ${p1.y} L${midX} ${p1.y} L${midX} ${p2.y} L${p2.x} ${p2.y}`);
    path.setAttribute('class', 'wire-line');
    path.dataset.ga = p1.grp;
    path.dataset.gb = p2.grp;
    wireSvg.appendChild(path);
  });

  CHIPS.forEach((c, idx) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'node-g');
    g.dataset.grp = c.grp;

    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', c.x - 54);
    rect.setAttribute('y', c.y - 17);
    rect.setAttribute('width', 108);
    rect.setAttribute('height', 34);
    rect.setAttribute('rx', 9);

    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', c.x);
    txt.setAttribute('y', c.y + 1);
    txt.textContent = c.label;

    g.append(rect, txt);
    g.addEventListener('pointerenter', () => {
      energizeGroup(c.grp, `${c.label} — ${c.note}`);
      sound.playChime(400 + idx * 35);
    });
    g.addEventListener('click', () => {
      energizeGroup(c.grp, `${c.label} — ${c.note}`);
      sound.playPing(640 + idx * 25);
    });
    chipSvg.appendChild(g);
  });
}

function energizeGroup(grp, msg) {
  document.querySelectorAll('.node-g').forEach((n) => n.classList.toggle('is-hot', n.dataset.grp === grp));
  document.querySelectorAll('.wire-line').forEach((w) => w.classList.toggle('is-hot', w.dataset.ga === grp || w.dataset.gb === grp));
  skillCards.forEach((c) => c.classList.toggle('is-hot', c.dataset.grp === grp));
  if (circuitTip && msg) circuitTip.textContent = msg;
}

skillCards.forEach((card, idx) => {
  card.addEventListener('pointerenter', () => {
    energizeGroup(card.dataset.grp, `${card.querySelector('h3')?.textContent} traces energized!`);
    sound.playChime(440 + idx * 60);
  });
});
buildCircuitBoard();

// ── 7. LIGHTBOX MODAL, COPY, TOAST & CONFETTI FX ─────────────────────────
const modal = document.getElementById('lightbox');
const modalImg = modal?.querySelector('.modal-img');
const modalCap = document.getElementById('modal-cap-txt');

document.querySelectorAll('[data-modal-img]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!modal || !modalImg || !modalCap) return;
    modalImg.src = btn.dataset.modalImg;
    modalImg.alt = btn.dataset.modalCap || 'Preview';
    modalCap.textContent = btn.dataset.modalCap || '';
    modal.hidden = false;
    sound.playTick();
  });
});
const closeModal = () => { if (modal) modal.hidden = true; };
modal?.querySelector('.modal-close')?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) closeModal(); });

const toastEl = document.querySelector('.toast');
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2300);
}

document.querySelectorAll('.copy').forEach((btn) => {
  btn.addEventListener('click', async (e) => {
    const val = btn.dataset.copy;
    try { await navigator.clipboard.writeText(val); } catch {}
    const isMail = val.includes('@');
    const quip = isMail
      ? `📬 Copied ${val} — slide into that inbox politely!`
      : `📱 Copied ${val} — no 3 AM prank calls please!`;
    showToast(quip);
    spawnEmojis(e.clientX, e.clientY, isMail ? ['📬', '💌', '✨'] : ['📱', '🤙', '😄'], 5);
    spawnConfetti(e.clientX, e.clientY, 16);
    sound.playCoin();
  });
});

// FX Confetti Canvas
const fxCanvas = document.querySelector('canvas.fx');
const fxCtx = fxCanvas?.getContext('2d');
const sparks = [];

function resizeFx() {
  if (!fxCanvas || !fxCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = Math.floor(window.innerWidth * dpr);
  fxCanvas.height = Math.floor(window.innerHeight * dpr);
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeFx();
window.addEventListener('resize', resizeFx);

function spawnConfetti(x, y, count = 22) {
  const cols = ['#2dd4bf', '#5eead4', '#14b8a6', '#fbbf24', '#ecfdf5'];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 2 + Math.random() * 5.5;
    sparks.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.5,
      size: 3 + Math.random() * 4,
      color: cols[i % cols.length],
      alpha: 1,
    });
  }
}

function stepFx() {
  if (fxCtx) {
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.14;
      s.alpha *= 0.95;
      fxCtx.fillStyle = s.color;
      fxCtx.globalAlpha = s.alpha;
      fxCtx.fillRect(s.x, s.y, s.size, s.size);
      if (s.alpha < 0.04) sparks.splice(i, 1);
    }
    fxCtx.globalAlpha = 1;
  }
  requestAnimationFrame(stepFx);
}
requestAnimationFrame(stepFx);

window.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.sound-toggle, #gate-audio-pill')) {
    sound.autoUnlock();
  }
  if (e.target.closest('button, a, input, canvas#arcade-canvas, .modal-box')) return;
  pcb.pulse(e.clientX, e.clientY);
  sound.playPing(720);
});

document.getElementById('highfive-btn')?.addEventListener('click', (e) => {
  spawnConfetti(e.clientX, e.clientY, 40);
  spawnEmojis(e.clientX, e.clientY, ['🙌', '🎉', '💚', '🐾', '✨'], 7);
  sound.playBoot();
  showToast('🙌 High-five received! Thanks for visiting!');
});
document.getElementById('dock-confetti')?.addEventListener('click', (e) => {
  spawnConfetti(e.clientX, e.clientY - 20, 32);
  spawnEmojis(e.clientX, e.clientY - 20, ['✨', '💚', '🐾', '⚡'], 5);
  sound.playBoop();
});

document.querySelectorAll('.sticker[data-spark]').forEach((st) => {
  st.addEventListener('click', (e) => {
    const msg = st.dataset.spark;
    spawnConfetti(e.clientX, e.clientY, 22);
    spawnEmojis(e.clientX, e.clientY, ['⚡', '🏆', '🤖', '🎉'], 5);
    pcb.pulse(e.clientX, e.clientY, '#2dd4bf');
    petCat(msg, e.clientX, e.clientY, '🤩');
    showToast(msg);
  });
});

// ── 8. BOOT GATE, CURSOR SPARKLE TRAIL & REPLAY INTRO ────────────────────
const halo = document.getElementById('cursor-halo');
const dot = document.getElementById('cursor-dot');
let hx = -100, hy = -100, mx = -100, my = -100, lastSpark = 0;

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && halo && dot) {
  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = `translate3d(${mx - 3.5}px, ${my - 3.5}px, 0)`;

    const hovered = e.target.closest('a, button, input, [role="button"]');
    halo.classList.toggle('cursor-hover', Boolean(hovered));

    const now = performance.now();
    if (now - lastSpark > 42) {
      lastSpark = now;
      const sp = document.createElement('span');
      sp.className = 'cursor-sparkle';
      const cols = ['#2dd4bf', '#5eead4', '#38bdf8', '#fbbf24'];
      const col = cols[Math.floor(Math.random() * cols.length)];
      const sz = 4 + Math.random() * 4;
      sp.style.width = `${sz}px`;
      sp.style.height = `${sz}px`;
      sp.style.left = `${mx - sz / 2}px`;
      sp.style.top = `${my - sz / 2}px`;
      sp.style.background = col;
      sp.style.boxShadow = `0 0 8px ${col}`;
      sp.style.setProperty('--dx', `${(Math.random() - 0.5) * 26}px`);
      sp.style.setProperty('--dy', `${-10 - Math.random() * 20}px`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
    }
  }, { passive: true });

  const moveHalo = () => {
    hx += (mx - hx) * 0.2;
    hy += (my - hy) * 0.2;
    const off = halo.classList.contains('cursor-hover') ? 25 : 17;
    halo.style.transform = `translate3d(${hx - off}px, ${hy - off}px, 0)`;
    requestAnimationFrame(moveHalo);
  };
  requestAnimationFrame(moveHalo);
}

const gateCtrl = initOpeningGate(() => {
  const hero = document.getElementById('top');
  hero?.classList.remove('is-entered');
  void hero?.offsetWidth;
  hero?.classList.add('is-entered');
  spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.38, 28);
  setTimeout(() => {
    petCat('Meow! Bench powered on in glorious teal! Pet me or ask for a joke!');
  }, 550);
});

document.getElementById('replay-intro-btn')?.addEventListener('click', () => {
  sound.playTick();
  gateCtrl?.replay();
});
