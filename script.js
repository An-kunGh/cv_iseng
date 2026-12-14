// =========================================================
// 0. REAL-TIME GREEN SCREEN (CHROMA KEY) VIDEO ENTRANCE
// =========================================================
const entranceOverlay = document.getElementById('entranceOverlay');
const entranceVideo = document.getElementById('entranceVideo');
const chromaCanvas = document.getElementById('chromaCanvas');
const ctx = chromaCanvas.getContext('2d', { willReadFrequently: true });
let animFrameId = null;
let canvasTainted = false;

function enableFallbackVideoMode() {
  // Fallback when opened via file:// (where browser blocks getImageData due to origin policy)
  canvasTainted = true;
  chromaCanvas.classList.add('hidden');
  entranceVideo.classList.remove('hidden');
  entranceVideo.style.width = '100vw';
  entranceVideo.style.height = '100vh';
  entranceVideo.style.objectFit = 'cover';
}

function processChromaKeyFrame() {
  if (entranceVideo.paused || entranceVideo.ended || canvasTainted) return;

  const w = entranceVideo.videoWidth || 1280;
  const h = entranceVideo.videoHeight || 720;
  if (chromaCanvas.width !== w || chromaCanvas.height !== h) {
    chromaCanvas.width = w;
    chromaCanvas.height = h;
  }

  try {
    ctx.drawImage(entranceVideo, 0, 0, w, h);
    const frame = ctx.getImageData(0, 0, w, h);
    const data = frame.data;

    // Replace green screen (#00FF00) directly with Persona 5 solid black (#0A0A0A)
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      const greenDominance = g - Math.max(r, b);
      if (g > 110 && greenDominance > 45) {
        if (greenDominance > 95) {
          data[i] = 10;
          data[i + 1] = 10;
          data[i + 2] = 10;
          data[i + 3] = 255;
        } else {
          // Smooth blend into #0A0A0A on edges while despilling green fringe
          const factor = Math.min(1, (greenDominance - 45) / 50);
          const cleanG = Math.min(g, Math.max(r, b));
          data[i] = Math.round(r * (1 - factor) + 10 * factor);
          data[i + 1] = Math.round(cleanG * (1 - factor) + 10 * factor);
          data[i + 2] = Math.round(b * (1 - factor) + 10 * factor);
          data[i + 3] = 255;
        }
      }
    }

    ctx.putImageData(frame, 0, 0);
    animFrameId = requestAnimationFrame(processChromaKeyFrame);
  } catch (err) {
    console.warn('Chroma-key canvas fallback active:', err.message);
    enableFallbackVideoMode();
  }
}

const jokerProfileVideo = document.getElementById('jokerProfileVideo');

function playProfileVideoFromStart() {
  if (!jokerProfileVideo) return;
  jokerProfileVideo.currentTime = 0;
  jokerProfileVideo.play().catch(() => {});
}

function replayProfileVideo() {
  playProfileVideoFromStart();
}

function toggleProfileVideoSound() {
  if (!jokerProfileVideo) return;
  const btn = document.getElementById('profileSoundBtn');
  jokerProfileVideo.muted = !jokerProfileVideo.muted;
  btn.textContent = jokerProfileVideo.muted ? '🔇' : '🔊';
  if (jokerProfileVideo.paused || jokerProfileVideo.ended) {
    playProfileVideoFromStart();
  }
}

function finishEntrance() {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  entranceVideo.pause();
  // Instant hard cut (no fade-out) directly into the portfolio background
  entranceOverlay.style.display = 'none';
  // Start Joker's All-Out Attack video in the main profile frame right after the Hold Up cut!
  playProfileVideoFromStart();
}

function replayEntrance() {
  entranceOverlay.style.display = 'flex';
  if (!canvasTainted) {
    chromaCanvas.classList.remove('hidden');
    entranceVideo.classList.add('hidden');
  }
  entranceVideo.currentTime = 0;
  entranceVideo.play().then(() => {
    if (!canvasTainted) processChromaKeyFrame();
  }).catch(() => {
    finishEntrance();
  });
}

function toggleEntranceSound() {
  const btn = document.getElementById('unmuteBtn');
  entranceVideo.muted = !entranceVideo.muted;
  btn.textContent = entranceVideo.muted ? '🔊 ENABLE AUDIO' : '🔇 MUTE AUDIO';
}

// Auto-start entrance video on page load
window.addEventListener('DOMContentLoaded', () => {
  entranceVideo.addEventListener('play', () => {
    processChromaKeyFrame();
  });

  entranceVideo.addEventListener('ended', () => {
    finishEntrance();
  });

  entranceVideo.addEventListener('error', () => {
    // Gracefully dismiss overlay if browser cannot decode video
    finishEntrance();
  });

  // Fallback safety timer in case autoplay is blocked by browser policy
  const safetyTimer = setTimeout(() => {
    if (entranceVideo.paused) {
      finishEntrance();
    }
  }, 4200);

  entranceVideo.play().then(() => {
    clearTimeout(safetyTimer);
  }).catch(() => {
    finishEntrance();
  });
});

// =========================================================
// 1. RANSOM-NOTE LETTER GENERATOR
// =========================================================
function renderRansomText(elementId, text) {
  const container = document.getElementById(elementId);
  if (!container) return;
  container.innerHTML = '';
  container.classList.add('ransom-word');
  const fonts = ["'Archivo Black', sans-serif", "'Anton', sans-serif", "'Playfair Display', serif"];
  const rotations = [-5, -3, 2, 4, -2, 3, -4];
  [...text].forEach((char, idx) => {
    if (char === ' ') {
      const spacer = document.createElement('span');
      spacer.style.width = '14px';
      container.appendChild(spacer);
      return;
    }
    const span = document.createElement('span');
    span.textContent = char;
    span.className = 'ransom-char';
    const isInverted = idx % 3 === 1;
    const isRed = idx % 5 === 0;
    span.style.backgroundColor = isRed ? '#E60012' : (isInverted ? '#FFFFFF' : '#0A0A0A');
    span.style.color = isRed ? '#FFFFFF' : (isInverted ? '#0A0A0A' : '#FFFFFF');
    span.style.border = '2px solid #FFFFFF';
    span.style.fontFamily = fonts[idx % fonts.length];
    span.style.fontSize = 'clamp(1.6rem, 3.5vw, 2.7rem)';
    span.style.transform = `rotate(${rotations[idx % rotations.length]}deg)`;
    container.appendChild(span);
  });
}

renderRansomText('ransom-hero-sub', 'PROTAGONIST');
renderRansomText('ransom-persona-title', 'ARSENE & STATS');
renderRansomText('ransom-skills-title', 'SKILL CARDS');
renderRansomText('ransom-missions-title', 'MISSION LOGS');

// =========================================================
// 2. IDENTITY FORM SWITCHER (JOKER <-> REN AMAMIYA)
// =========================================================
let isPhantomMode = true;
function toggleIdentityMode() {
  isPhantomMode = !isPhantomMode;
  const nameTitle = document.getElementById('hero-name-title');
  const aliasBadge = document.getElementById('hero-alias-badge');
  const formIndicator = document.getElementById('formIndicator');
  const bioText = document.getElementById('hero-bio-text');
  const weaponText = document.getElementById('hero-weapon');
  const captionText = document.getElementById('imageCaptionText');

  if (isPhantomMode) {
    nameTitle.textContent = 'JOKER';
    aliasBadge.textContent = 'CODENAME: JOKER // LEADER OF PHANTOM THIEVES';
    formIndicator.textContent = 'ACTIVE: METAVERSE ATTIRE';
    formIndicator.style.backgroundColor = '#E60012';
    weaponText.textContent = 'DAGGER & GUN';
    captionText.textContent = 'PHANTOM THIEF LEADER';
    bioText.innerHTML = 'Pemimpin dari <strong class="text-[#FFE600]">Phantom Thieves of Hearts</strong> sekaligus arsitek solusi digital berdaya dobrak tinggi. Tampak tenang dan penuh perhitungan di dunia nyata, namun berubah menjadi ahli strategi tak terhentikan begitu memasuki Metaverse untuk merombak sistem yang korup dan membangun pengalaman pengguna yang ikonik.';
  } else {
    nameTitle.textContent = 'REN AMAMIYA';
    aliasBadge.textContent = 'SHUJIN ACADEMY // 2ND YEAR TRANSFER STUDENT';
    formIndicator.textContent = 'ACTIVE: SHUJIN UNIFORM';
    formIndicator.style.backgroundColor = '#1C1C1C';
    weaponText.textContent = 'COFFEE & NOTEBOOK';
    captionText.textContent = 'SHUJIN TRANSFER STUDENT';
    bioText.innerHTML = 'Siswa pindahan tahun kedua di <strong class="text-[#FFE600]">Shujin Academy</strong> yang tinggal di loteng Café Leblanc, Yongen-Jaya. Di balik pembawaannya yang pendiam dan berkacamata, ia merancang strategi, meracik kopi spesial, dan mengasah keahlian teknis untuk menghadapi tantangan berikutnya.';
  }

  [nameTitle, aliasBadge, bioText].forEach((el) => {
    el.classList.remove('p5-form-flash');
    void el.offsetWidth;
    el.classList.add('p5-form-flash');
  });
}

// =========================================================
// 3. SKILL CARDS DATA & FILTER
// =========================================================
const skillsData = [
  { name: 'MEGIDOLAON UI', tech: 'React / Next.js / Tailwind', type: 'ALMIGHTY', power: 'SEVERE', desc: 'Membangun antarmuka web modern berkecepatan tinggi dengan animasi presisi dan responsivitas penuh.' },
  { name: 'EIGAON ENGINE', tech: 'Node.js / Go / GraphQL', type: 'CURSE', power: 'HEAVY', desc: 'Arsitektur backend tangguh, skalabel, dan aman untuk memproses jutaan permintaan API.' },
  { name: 'SINFUL SHELL AI', tech: 'Python / PyTorch / GNN', type: 'CURSE', power: 'COLOSSAL', desc: 'Pemodelan machine learning, sistem rekomendasi hybrid, dan analitik prediktif berbasis data.' },
  { name: 'MATARUKAJIUX', tech: 'UI/UX Design / Figma', type: 'SUPPORT', power: 'PARTY BUFF', desc: 'Merancang sistem desain ikonik beridentitas kuat yang meningkatkan keterlibatan pengguna.' },
  { name: 'REBEL VANGUARD', tech: 'TypeScript / State Mgmt', type: 'ALMIGHTY', power: 'HEAVY', desc: 'Kode terstruktur dengan type-safety ketat untuk meminimalkan bug pada skala produksi.' },
  { name: 'HEAT RISER OPS', tech: 'Docker / CI-CD / Cloud', type: 'SUPPORT', power: 'ALL STATS ↑', desc: 'Otomatisasi deployment dan pemantauan infrastruktur cloud dengan keandalan tinggi.' }
];

function renderSkills(filter = 'ALL') {
  const grid = document.getElementById('skillsGrid');
  grid.innerHTML = '';
  const filtered = filter === 'ALL' ? skillsData : skillsData.filter(s => s.type === filter);
  filtered.forEach((skill, idx) => {
    const badgeColor = skill.type === 'ALMIGHTY' ? 'bg-[#FFE600] text-black' : (skill.type === 'CURSE' ? 'bg-[#E60012] text-white' : 'bg-white text-black');
    const card = document.createElement('div');
    card.className = 'bg-[#141414] border-3 border-white p-5 relative hover:border-[#FFE600] hover:-translate-y-1 transition-all shadow-[6px_6px_0px_#E60012] p5-card-in';
    card.style.animationDelay = `${idx * 55}ms`;
    card.addEventListener('animationend', () => {
      card.classList.remove('p5-card-in');
      card.style.animationDelay = '';
    }, { once: true });
    card.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <span class="${badgeColor} font-['Archivo_Black'] text-[11px] px-2.5 py-0.5 uppercase">${skill.type}</span>
        <span class="text-xs font-bold text-[#FFE600]">${skill.power}</span>
      </div>
      <h4 class="font-['Archivo_Black'] text-xl text-white uppercase">${skill.name}</h4>
      <div class="text-xs font-bold text-[#E60012] uppercase mt-0.5 mb-3">${skill.tech}</div>
      <p class="text-sm text-gray-300 leading-relaxed">${skill.desc}</p>
    `;
    grid.appendChild(card);
  });
}

function filterSkills(category, btnEl) {
  document.querySelectorAll('.skill-filter-btn').forEach(b => {
    b.classList.remove('bg-[#E60012]', 'border-white');
    b.classList.add('bg-[#1C1C1C]', 'border-white/40');
  });
  btnEl.classList.remove('bg-[#1C1C1C]', 'border-white/40');
  btnEl.classList.add('bg-[#E60012]', 'border-white');
  renderSkills(category);
}

renderSkills('ALL');

// =========================================================
// 4. MISSION MODAL DETAILS
// =========================================================
const missionsDetail = [
  {
    title: 'METAVERSE NAVIGATOR OS',
    desc: 'Dashboard pemantauan dan eksplorasi topologi data real-time yang terinspirasi dari sistem navigasi Metaverse.',
    points: ['Latensi pembaruan graf di bawah 50ms', 'Visualisasi node interaktif dengan filter multi-dimensi', 'Desain kontras tinggi untuk pembacaan cepat']
  },
  {
    title: 'PHANTOM AFICIONADO NETWORK',
    desc: 'Platform interaksi publik real-time dengan kalkulasi persentase dukungan secara langsung.',
    points: ['Arsitektur WebSocket untuk sinkronisasi suara instan', 'Perlindungan anti-spam dan rate-limiting otomatis', 'Optimasi performa mobile-first']
  },
  {
    title: 'VELVET COMPENDIUM AI',
    desc: 'Sistem rekomendasi cerdas berbasis Graph Neural Networks & Matrix Factorization untuk mengatasi cold-start dan data sparsity.',
    points: ['Peningkatan akurasi NDCG@10 sebesar 18.4%', 'Pipeline inferensi cepat menggunakan FastAPI', 'Evaluasi komprehensif berbasis metrik empiris']
  }
];

function openMissionModal(idx) {
  const m = missionsDetail[idx];
  document.getElementById('modalMissionTitle').textContent = m.title;
  document.getElementById('modalMissionDesc').textContent = m.desc;
  const ul = document.getElementById('modalMissionPoints');
  ul.innerHTML = m.points.map(p => `<li>${p}</li>`).join('');
  const modal = document.getElementById('missionModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeMissionModal() {
  const modal = document.getElementById('missionModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// =========================================================
// 5. CALLING CARD MODAL
// =========================================================
function triggerCallingCard() {
  const overlay = document.getElementById('holdUpOverlay');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');
  setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
    const modal = document.getElementById('callingCardModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }, 850);
}

function closeCallingCard() {
  const modal = document.getElementById('callingCardModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.getElementById('callingCardSentMsg').classList.add('hidden');
}

function submitCallingCard(e) {
  e.preventDefault();
  document.getElementById('callingCardSentMsg').classList.remove('hidden');
  setTimeout(() => { closeCallingCard(); }, 1800);
}

function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('hidden');
}
document.getElementById('mobileMenuBtn').addEventListener('click', toggleMobileMenu);

// =========================================================
// 6. SCROLL REVEAL FOR KEY CARDS
// =========================================================
const revealEls = document.querySelectorAll('.p5-reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  revealEls.forEach((el) => el.classList.add('p5-reveal-pending'));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.remove('p5-reveal-pending');
      el.classList.add('p5-reveal-active');
      el.addEventListener('animationend', () => {
        el.classList.remove('p5-reveal-active');
      }, { once: true });
      observer.unobserve(el);
    });
  }, { threshold: 0.14 });
  revealEls.forEach((el) => revealObserver.observe(el));
}
