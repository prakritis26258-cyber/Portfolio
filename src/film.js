import { sound } from './audio.js';

const BOOT_LINES = [
  { tag: 'OK', text: 'Untangling 47 suspiciously identical jumper wires…' },
  { tag: 'OK', text: 'Convincing Arduino it is NOT a toaster…' },
  { tag: 'OK', text: 'Bribing Multi-Agent AI to agree with each other…' },
  { tag: 'GO', text: '100% Teal Vibes & Fun Mode Overclocked!' },
];

const WHISPERS = [
  'Nice try 👀 My kitty knocked your click off the table!',
  'Button.exe ran away like a cat at bath time 🐾',
  'Stop chasing me, I am literally just a shy div 🥺',
  'Plot twist: the skip button took a catnap. Click Power On! ⚡',
];

export function initOpeningGate(onComplete) {
  const gate = document.querySelector('.gate');
  if (!gate) {
    onComplete?.();
    return { replay() {} };
  }

  const card = gate.querySelector('.gate-card');
  const bootBox = gate.querySelector('.boot-seq');
  const bootList = gate.querySelector('.boot-list');
  const bootFill = gate.querySelector('.boot-fill');
  const skipBtn = gate.querySelector('.film-skip');
  const waveCanvas = gate.querySelector('canvas.gate-wave');
  const wCtx = waveCanvas?.getContext('2d');
  const enterBtn = document.getElementById('gate-enter-btn');
  const noBtn = document.getElementById('gate-runaway-btn');
  const whisperEl = document.getElementById('gate-whisper');
  const audioPill = document.getElementById('gate-audio-pill');
  const audioLbl = document.getElementById('gate-audio-lbl');
  const miniCat = gate.querySelector('.gate-mini-cat');
  const miniPupils = [...gate.querySelectorAll('.mini-pupil')];

  let finished = false;
  let rafId = 0;
  let mouseY = 0.5;
  let mouseX = 0.5;
  let dodgeCount = 0;

  function resizeWave() {
    if (!waveCanvas || !wCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    waveCanvas.width = Math.floor(window.innerWidth * dpr);
    waveCanvas.height = Math.floor(window.innerHeight * dpr);
    wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeWave();
  window.addEventListener('resize', resizeWave);

  function onGateMove(e) {
    mouseX = e.clientX / Math.max(1, window.innerWidth);
    mouseY = e.clientY / Math.max(1, window.innerHeight);

    if (!finished && miniPupils.length) {
      const dx = (mouseX - 0.5) * 3.8;
      const dy = (mouseY - 0.38) * 3.8;
      miniPupils.forEach((p, idx) => {
        const baseX = idx === 0 ? 38 : 60;
        p.setAttribute('cx', (baseX + dx).toFixed(2));
        p.setAttribute('cy', (43 + dy).toFixed(2));
      });
      if (miniCat) {
        miniCat.style.transform = `translate(${(mouseX - 0.5) * 16}px, ${(mouseY - 0.5) * 10}px) rotate(${((mouseX - 0.5) * 10).toFixed(1)}deg)`;
      }
    }
  }
  window.addEventListener('pointermove', onGateMove, { passive: true });

  function drawWaves(t) {
    if (finished || !wCtx) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    wCtx.clearRect(0, 0, W, H);

    const ampBoost = 24 + Math.abs(mouseY - 0.5) * 70;
    const freqShift = 0.008 + mouseX * 0.009;
    const waves = [
      { color: 'rgba(45, 212, 191, 0.34)', speed: 0.003, amp: ampBoost, phase: 0 },
      { color: 'rgba(94, 234, 212, 0.24)', speed: 0.0022, amp: ampBoost * 0.72, phase: 1.9 },
      { color: 'rgba(251, 191, 36, 0.20)', speed: 0.0035, amp: ampBoost * 0.5, phase: 3.7 },
    ];

    for (const wv of waves) {
      wCtx.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const y =
          H * 0.5 +
          Math.sin(x * freqShift + t * wv.speed + wv.phase) * wv.amp +
          Math.cos(x * 0.004 - t * 0.0016) * 20;
        if (x === 0) wCtx.moveTo(x, y);
        else wCtx.lineTo(x, y);
      }
      wCtx.strokeStyle = wv.color;
      wCtx.lineWidth = 2;
      wCtx.stroke();
    }
    rafId = requestAnimationFrame(drawWaves);
  }
  rafId = requestAnimationFrame(drawWaves);

  function popGateEmoji(x, y, emoji) {
    const el = document.createElement('span');
    el.className = 'cat-heart';
    el.textContent = emoji;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--ex', `${(Math.random() - 0.5) * 40}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }

  function dodgeButton(e) {
    if (!noBtn || finished) return;
    e?.preventDefault?.();
    const oldRect = noBtn.getBoundingClientRect();
    popGateEmoji(oldRect.left + oldRect.width / 2, oldRect.top + 8, ['💨', '🙀', '🐾', '😜'][dodgeCount % 4]);

    if (dodgeCount >= 4) {
      noBtn.classList.add('vanished');
      if (whisperEl) {
        whisperEl.textContent = WHISPERS[3];
        whisperEl.classList.add('is-on');
      }
      enterBtn?.classList.add('btn-pulse-strong');
      sound.playBoop();
      return;
    }

    if (!noBtn.classList.contains('dancing-mode')) {
      const rect = noBtn.getBoundingClientRect();
      noBtn.classList.add('dancing-mode');
      noBtn.style.left = `${rect.left}px`;
      noBtn.style.top = `${rect.top}px`;
    }

    const pad = 28;
    const bw = noBtn.offsetWidth || 160;
    const bh = noBtn.offsetHeight || 46;
    const maxX = Math.max(pad, window.innerWidth - bw - pad);
    const maxY = Math.max(pad, window.innerHeight - bh - pad);

    let nextX = pad + Math.random() * (maxX - pad);
    let nextY = pad + Math.random() * (maxY - pad);
    if (e?.clientX != null && Math.hypot(nextX - e.clientX, nextY - e.clientY) < 180) {
      nextX = e.clientX > window.innerWidth / 2 ? pad + 20 : maxX - 20;
      nextY = e.clientY > window.innerHeight / 2 ? pad + 20 : maxY - 20;
    }

    requestAnimationFrame(() => {
      noBtn.style.left = `${Math.round(nextX)}px`;
      noBtn.style.top = `${Math.round(nextY)}px`;
      noBtn.style.transform = `rotate(${(Math.random() * 12 - 6).toFixed(1)}deg)`;
    });

    if (whisperEl) {
      whisperEl.textContent = WHISPERS[Math.min(dodgeCount, WHISPERS.length - 1)];
      whisperEl.classList.add('is-on');
    }
    sound.autoUnlock();
    sound.playPing(620 + dodgeCount * 140);
    dodgeCount++;
  }

  noBtn?.addEventListener('pointerenter', dodgeButton);
  noBtn?.addEventListener('click', dodgeButton);

  audioPill?.addEventListener('click', () => {
    const on = sound.toggle();
    audioPill.classList.toggle('is-playing', on);
    if (audioLbl) audioLbl.textContent = on ? 'Teal Synth Vibes ON ♪' : 'Tap for Synth Sparkle ♪';
    const soundBtn = document.querySelector('.sound-toggle');
    if (soundBtn) soundBtn.setAttribute('aria-pressed', String(on));
    if (on) sound.playBoop();
  });

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(rafId);
    gate.classList.add('is-leaving');
    setTimeout(() => {
      gate.hidden = true;
      onComplete?.();
    }, 480);
  }

  function runBoot(withSound) {
    if (withSound && !sound.enabled) {
      sound.setEnabled(true);
    }
    const soundBtn = document.querySelector('.sound-toggle');
    if (soundBtn) soundBtn.setAttribute('aria-pressed', String(sound.enabled));

    card.hidden = true;
    if (noBtn) noBtn.style.display = 'none';
    bootBox.hidden = false;
    skipBtn.hidden = false;
    bootList.innerHTML = '';
    if (bootFill) bootFill.style.width = '0%';
    sound.playBoot();

    BOOT_LINES.forEach((line, idx) => {
      setTimeout(() => {
        if (finished) return;
        const li = document.createElement('li');
        li.innerHTML = `<span class="b-tag mono">[${line.tag}]</span> <span>${line.text}</span>`;
        bootList.appendChild(li);
        if (bootFill) {
          bootFill.style.width = `${((idx + 1) / BOOT_LINES.length) * 100}%`;
        }
        sound.playTick();
        if (idx === BOOT_LINES.length - 1) {
          setTimeout(() => {
            sound.playBoop();
            finish();
          }, 450);
        }
      }, idx * 340);
    });
  }

  function onKey(e) {
    if (gate.hidden) return;
    if (e.key === 'Enter' && !card.hidden) {
      e.preventDefault();
      runBoot(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finish();
    }
  }

  enterBtn?.addEventListener('click', () => runBoot(true));
  skipBtn?.addEventListener('click', finish);
  window.addEventListener('keydown', onKey);

  return {
    replay() {
      finished = false;
      dodgeCount = 0;
      gate.hidden = false;
      gate.classList.remove('is-leaving');
      card.hidden = false;
      bootBox.hidden = true;
      skipBtn.hidden = true;
      if (noBtn) {
        noBtn.style.display = '';
        noBtn.classList.remove('dancing-mode', 'vanished');
        noBtn.style.left = '';
        noBtn.style.top = '';
        noBtn.style.transform = '';
      }
      if (whisperEl) whisperEl.classList.remove('is-on');
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawWaves);
    },
  };
}
