const countdownScreen = document.getElementById('countdown-screen');
const celebrationScreen = document.getElementById('celebration-screen');
const blowBtn = document.getElementById('blow-btn');
const wishModal = document.getElementById('wish-modal');
const saveWishBtn = document.getElementById('save-wish-btn');
const testBtn = document.getElementById('test-btn');
const boomAudio = document.getElementById('boomAudio');
const bdayAudio = document.getElementById('bdayAudio');

let isCelebrating = false;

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

function startCelebration() {
  isCelebrating = true;
  countdownScreen.style.display = 'none';
  testBtn.style.display = 'none';
  celebrationScreen.style.display = 'flex';
  launchRandomFirework();
  setInterval(launchRandomFirework, 1400);
}

testBtn.addEventListener('click', startCelebration);

blowBtn.addEventListener('click', () => {
  document.querySelectorAll('.flame').forEach(f => f.classList.add('out'));
  blowBtn.style.display = 'none';
  bdayAudio.play().catch(() => {});
  setTimeout(() => { wishModal.style.display = 'flex'; }, 1000);
});

saveWishBtn.addEventListener('click', () => {
  if (!document.getElementById('wish-input').value.trim()) {
    alert("اكتب أمنيتك أولاً! 👻");
    return;
  }
  wishModal.style.display = 'none';
  document.querySelector('.bday-title').innerText = "✨ تحققت أمنيتك بإذن الله! ✨";
  for (let i = 0; i < 5; i++) setTimeout(launchRandomFirework, i * 300);
});

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
window.addEventListener('resize', () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; });

let particles = [];
const colors = ['#ff0055', '#ff4d6d', '#ffbe0b', '#fb5607', '#ff8fa3'];

class Particle {
  constructor(x, y, vx, vy, color) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.color = color; this.alpha = 1; this.size = Math.random() * 2.5 + 1.5;
    this.decay = Math.random() * 0.008 + 0.007;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.vx *= 0.96; this.vy *= 0.96; this.vy += 0.022;
    this.alpha -= this.decay;
  }
  draw() {
    ctx.save(); ctx.globalAlpha = Math.max(this.alpha, 0);
    ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color; ctx.shadowBlur = 12; ctx.shadowColor = this.color;
    ctx.fill(); ctx.restore();
  }
}

function playBoom() {
  const s = boomAudio.cloneNode();
  s.play().catch(() => {});
  setTimeout(() => { s.pause(); s.currentTime = 0; s.remove(); }, 2000);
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
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update(); particles[i].draw();
    if (particles[i].alpha <= 0) particles.splice(i, 1);
  }
  requestAnimationFrame(animate);
}
animate();
