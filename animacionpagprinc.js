const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const dpr = window.devicePixelRatio || 1;
let W, H;

function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resize();

let resizeRAF = null;
window.addEventListener("resize", () => {
  if (resizeRAF) return;
  resizeRAF = requestAnimationFrame(() => {
    resize();
    resizeRAF = null;
  });
});

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* ---- Particles ---- */

const PARTICLE_COUNT = 70;
const CONNECT_DISTANCE = 140;
const PARTICLE_SPEED = 0.18;
const ACCENT = { r: 0, g: 255, b: 204 };

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * PARTICLE_SPEED * 2;
    this.vy = (Math.random() - 0.5) * PARTICLE_SPEED * 2;
    this.radius = Math.random() * 1.4 + 0.6;
    this.alpha = Math.random() * 0.4 + 0.15;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    if (this.x < -10) this.x = W + 10;
    if (this.x > W + 10) this.x = -10;
    if (this.y < -10) this.y = H + 10;
    if (this.y > H + 10) this.y = -10;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${this.alpha})`;
    ctx.fill();
  }
}

const particles = [];
for (let i = 0; i < PARTICLE_COUNT; i++) {
  particles.push(new Particle());
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < CONNECT_DISTANCE) {
        const alpha = (1 - dist / CONNECT_DISTANCE) * 0.12;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(${ACCENT.r}, ${ACCENT.g}, ${ACCENT.b}, ${alpha})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }
}

let animationRunning = !prefersReducedMotion;

function animate() {
  if (!animationRunning) return;
  ctx.clearRect(0, 0, W, H);
  drawConnections();
  for (const p of particles) {
    p.update();
    p.draw();
  }
  requestAnimationFrame(animate);
}

if (!prefersReducedMotion) {
  animate();
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    animationRunning = false;
  } else if (!prefersReducedMotion) {
    animationRunning = true;
    animate();
  }
});

/* ---- Photo Lightbox ---- */
const photoWrap = document.getElementById("photoWrap");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");

photoWrap.addEventListener("click", () => {
  lightboxImg.src = "foto.png";
  lightboxImg.alt = "Foto de perfil del desarrollador";
  lightbox.classList.add("lightbox--active");
});

function closeLightbox() {
  lightbox.classList.remove("lightbox--active");
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});
