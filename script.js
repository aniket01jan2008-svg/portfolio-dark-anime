const canvas = document.querySelector("#storm-canvas");
const ctx = canvas.getContext("2d");
const cursorAura = document.querySelector(".cursor-aura");
const toast = document.querySelector(".toast");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroImage = document.querySelector(".art-frame img");

let width = 0;
let height = 0;
let particles = [];
let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(150, Math.max(70, Math.floor(width / 9)));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    length: Math.random() * 22 + 8,
    speed: Math.random() * 2.6 + 1.2,
    alpha: Math.random() * 0.38 + 0.12,
    color: index % 9 === 0 ? "255,49,95" : index % 5 === 0 ? "66,255,158" : "255,255,255"
  }));
}

function drawStorm() {
  ctx.clearRect(0, 0, width, height);

  particles.forEach((particle) => {
    const distance = Math.hypot(pointer.x - particle.x, pointer.y - particle.y);
    const boost = Math.max(0, 1 - distance / 230);
    ctx.beginPath();
    ctx.moveTo(particle.x, particle.y);
    ctx.lineTo(particle.x - particle.length * 0.45, particle.y + particle.length);
    ctx.strokeStyle = `rgba(${particle.color}, ${particle.alpha + boost * 0.35})`;
    ctx.lineWidth = 1 + boost;
    ctx.stroke();

    if (!reduceMotion) {
      particle.x += particle.speed * -0.24;
      particle.y += particle.speed;
    }

    if (particle.y > height + 40 || particle.x < -40) {
      particle.x = Math.random() * width + 40;
      particle.y = -40;
    }
  });

  requestAnimationFrame(drawStorm);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY };
  cursorAura.style.transform = `translate3d(${event.clientX - 210}px, ${event.clientY - 210}px, 0)`;
});

document.querySelectorAll(".magnetic").forEach((element) => {
  element.addEventListener("pointermove", (event) => {
    if (reduceMotion) return;
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
  });

  element.addEventListener("pointerleave", () => {
    element.style.transform = "";
  });
});

document.querySelectorAll(".anime-card, .manga-panel").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (reduceMotion) return;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rotateX = ((y / rect.height) - 0.5) * -5;
    const rotateY = ((x / rect.width) - 0.5) * 5;
    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.16 });

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index * 45, 260)}ms`;
  observer.observe(element);
});

document.querySelectorAll("[data-count]").forEach((counter) => {
  const target = Number(counter.dataset.count);
  const duration = target > 1000 ? 1400 : 850;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
});

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      toast.textContent = "Email copied";
    } catch {
      toast.textContent = value;
    }
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 1800);
  });
});

if (heroImage) {
  heroImage.addEventListener("error", () => {
    heroImage.closest(".art-frame")?.classList.add("missing-image");
  });

  if (!heroImage.complete || heroImage.naturalWidth === 0) {
    heroImage.closest(".art-frame")?.classList.add("missing-image");
  }
}

resizeCanvas();
drawStorm();
