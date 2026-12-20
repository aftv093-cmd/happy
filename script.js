const countdownScreen = document.getElementById('countdown-screen');
const celebrationScreen = document.getElementById('celebration-screen');
const blowBtn = document.getElementById('blow-btn');
const wishModal = document.getElementById('wish-modal');
const saveWishBtn = document.getElementById('save-wish-btn');
const testBtn = document.getElementById('test-btn');
const boomAudio = document.getElementById('boomAudio');
const bdayAudio = document.getElementById('bdayAudio');

let isCelebrating = false;

// --- 1. نظام العد التنازلي التلقائي ليوم 21 / 12 ---
function updateCountdown() {
  const now = new Date();
  const year = now.getFullYear();

  if (now.getMonth() === 11 && now.getDate() === 21) {
    if (!isCelebrating) startCelebration();
    return;
  }

  let target = new Date(year, 11, 21, 0, 0, 0);
  if (now > target) target = new Date(year + 1, 11, 21, 0, 0, 0);

  const diff = target - now;
  document.getElementById('days').innerText = String(Math.floor(diff / 86400000)).padStart(2, '0');
  document.getElementById('hours').innerText = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
  document.getElementById('minutes').innerText = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
  document.getElementById('seconds').innerText = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
}

setInterval(updateCountdown, 1000);
updateCountdown();

// --- 2. بدء الاحتفال ---
function startCelebration() {
  isCelebrating = true;
  if (countdownScreen) countdownScreen.style.display = 'none';
  if (testBtn) testBtn.style.display = 'none';
  if (celebrationScreen) celebrationScreen.style.display = 'flex';
  launchRandomFirework();
  setInterval(launchRandomFirework, 1400);
}

if (testBtn) {
  testBtn.addEventListener('click', startCelebration);
}

// --- 3. نفخ الشموع (يعمل لعدد لا نهائي من المرات) ---
if (blowBtn) {
  blowBtn.addEventListener('click', () => {
    document.querySelectorAll('.flame').forEach(f => f.classList.add('out'));
    blowBtn.innerText = "اكتب أمنية جديدة 🌠✨";

    if (bdayAudio && bdayAudio.paused) {
      bdayAudio.play().catch(() => {});
    }

    setTimeout(() => {
      if (wishModal) wishModal.style.display = 'flex';
    }, 600);
  });
}

// --- 4. نظام الشهاب وإرسال أمنيات متعددة لإيميلك ---
let shootingStars = [];

class ShootingStar {
  constructor() {
    this.x = canvas.width * 0.2 + Math.random() * (canvas.width * 0.2);
    this.y = canvas.height + 20;
    this.vx = 9;
    this.vy = -13;
    this.trail = [];
    this.exploded = false;
  }

  update() {
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 25) this.trail.shift();

    this.x += this.vx;
    this.y += this.vy;

    if (this.y <= canvas.height * 0.22 && !this.exploded) {
      this.exploded = true;
      createHeartExplosion(this.x, this.y);
      setTimeout(() => createHeartExplosion(this.x - 60, this.y + 40), 200);
      setTimeout(() => createHeartExplosion(this.x + 60, this.y + 40), 400);
    }
  }

  draw() {
    if (this.exploded) return;
    ctx.save();
    for (let i = 0; i < this.trail.length; i++) {
      const point = this.trail[i];
      const ratio = i / this.trail.length;
      ctx.beginPath();
      ctx.arc(point.x, point.y, ratio * 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 215, 0, ${ratio})`;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ffbe0b';
      ctx.fill();
    }
    ctx.restore();
  }
}

if (saveWishBtn) {
  saveWishBtn.addEventListener('click', async () => {
    const wishInput = document.getElementById('wish-input');
    const wishText = wishInput.value.trim();
    if (!wishText) {
      alert("اكتب أمنيتك أولاً! 🔥👻");
      return;
    }

    saveWishBtn.innerText = "جاري إطلاق الأمنية... 🌠";
    saveWishBtn.disabled = true;

    try {
      await fetch("https://formspree.io" + "/f/xpprypdq", {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          "الأمنية_المكتوبة": wishText,
          "وقت_الإرسال": new Date().toLocaleString('ar-EG')
        })
      });
    } catch (e) {}

    // إعادة تجهيز الصندوق وإشعال الشموع من جديد لأمنية أخرى
    wishInput.value = "";
    saveWishBtn.innerText = "أطلق الأمنية للسماء ✨";
    saveWishBtn.disabled = false;
    wishModal.style.display = 'none';

    document.querySelectorAll('.flame').forEach(f => f.classList.remove('out'));
    blowBtn.innerText = "انفخ الشموع مرة أخرى 🌬️🕯️";

    document.querySelector('.bday-title').innerText = "🌠 أُطلقت أمنيتك إلى السماء! ✨";
    shootingStars.push(new ShootingStar());
  });
}

// --- 5. محرك الرسم والمفرقعات ---
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

let particles = [];
const colors = ['#ff0055', '#ff4d6d', '#ffbe0b', '#fb5607', '#ff8fa3'];

class Particle {
  constructor(x, y, vx, vy, color) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.alpha = 1;
    this.size = Math.random() * 2.5 + 1.5;
    this.decay = Math.random() * 0.008 + 0.007;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.96;
    this.vy *= 0.96;
    this.vy += 0.022;
    this.alpha -= this.decay;
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(this.alpha, 0);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.restore();
  }
}

function playBoom() {
  if (!boomAudio) return;
  const s = boomAudio.cloneNode();
  s.play().catch(() => {});
  setTimeout(() => {
    s.pause();
    s.currentTime = 0;
    s.remove();
  }, 2000);
}

function launchRandomFirework() {
  const x = Math.random() * (canvas.width * 0.7) + (canvas.width * 0.15);
  const y = Math.random() * (canvas.height * 0.4) + (canvas.height * 0.1);
  createHeartExplosion(x, y);
}

function createHeartExplosion(x, y) {
  playBoom();
  const color = colors[Math.floor(Math.random() * colors.length)];
  const force = Math.random() * 0.25 + 0.4;
  for (let i = 0; i < 120; i++) {
    const angle = (Math.PI * 2 * i) / 120;
    const hx = 16 * Math.pow(Math.sin(angle), 3);
    const hy = -(13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
    const spread = (Math.random() * 0.15) + 0.92;
    particles.push(new Particle(x, y, hx * force * spread, hy * force * spread, color));
  }
}

window.addEventListener('pointerdown', (e) => {
  if (isCelebrating && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'TEXTAREA') {
    createHeartExplosion(e.clientX, e.clientY);
  }
});

function animate() {
  ctx.fillStyle = 'rgba(5, 5, 5, 0.18)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    shootingStars[i].update();
    shootingStars[i].draw();
    if (shootingStars[i].exploded) shootingStars.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    if (particles[i].alpha <= 0) particles.splice(i, 1);
  }

  requestAnimationFrame(animate);
}
animate();
