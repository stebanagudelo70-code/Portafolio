/* ---- 3D Card Slider (multi-instance) ---- */

function initSlider3D(section) {
  const cards = section.querySelectorAll(".slider-3d__card");
  const total = cards.length;
  const dotsContainer = section.querySelector(".slider-3d__dots");
  const counter = section.querySelector(".slider-3d__counter");
  const progress = section.querySelector(".slider-3d__progress");
  const prevBtn = section.querySelector(".slider-3d__btn--prev");
  const nextBtn = section.querySelector(".slider-3d__btn--next");
  const INTERVAL = 5000;

  let index = 0;
  let autoTimer = null;
  let isPaused = false;

  function layoutCards() {
    cards.forEach((card, i) => {
      card.classList.remove("slider-3d__card--active", "slider-3d__card--prev", "slider-3d__card--next", "slider-3d__card--hidden");
      const diff = i - index;
      if (diff === 0) {
        card.classList.add("slider-3d__card--active");
      } else if (diff === -1 || (index === 0 && i === total - 1)) {
        card.classList.add("slider-3d__card--prev");
      } else if (diff === 1 || (index === total - 1 && i === 0)) {
        card.classList.add("slider-3d__card--next");
      } else {
        card.classList.add("slider-3d__card--hidden");
      }
    });
  }

  function buildDots() {
    if (!dotsContainer || total === 0) return;
    dotsContainer.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("button");
      dot.className = "slider-3d__dot" + (i === 0 ? " slider-3d__dot--active" : "");
      dot.setAttribute("aria-label", `Ir a slide ${i + 1}`);
      dot.addEventListener("click", () => { goTo(i); resetAuto(); });
      dotsContainer.appendChild(dot);
    }
  }

  function updateUI() {
    if (counter) counter.textContent = `${index + 1} / ${total}`;
    if (!dotsContainer) return;
    const dots = dotsContainer.querySelectorAll(".slider-3d__dot");
    dots.forEach((dot, i) => {
      dot.classList.toggle("slider-3d__dot--active", i === index);
    });
  }

  function goTo(i) {
    index = (i + total) % total;
    layoutCards();
    updateUI();
    startProgress();
  }

  function moveSlide(step) {
    goTo(index + step);
  }

  function startProgress() {
    if (!progress) return;
    progress.classList.remove("slider-3d__progress--animate");
    void progress.offsetWidth;
    progress.classList.add("slider-3d__progress--animate");
  }

  function startAuto() {
    stopAuto();
    startProgress();
    autoTimer = setInterval(() => {
      if (!isPaused) moveSlide(1);
    }, INTERVAL);
  }

  function stopAuto() {
    clearInterval(autoTimer);
    if (progress) {
      progress.classList.remove("slider-3d__progress--animate");
      progress.style.width = getComputedStyle(progress).width;
    }
  }

  function resetAuto() {
    stopAuto();
    startAuto();
  }

  if (total === 0) return;

  layoutCards();
  buildDots();
  updateUI();
  startAuto();

  section.addEventListener("mouseenter", () => { isPaused = true; stopAuto(); });
  section.addEventListener("mouseleave", () => { isPaused = false; startAuto(); });

  let startX = 0;

  section.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });

  section.addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 40) {
      moveSlide(diff > 0 ? -1 : 1);
      resetAuto();
    }
  });

  section.addEventListener("mousedown", (e) => {
    startX = e.clientX;
    e.preventDefault();
  });

  section.addEventListener("mouseup", (e) => {
    const diff = e.clientX - startX;
    if (Math.abs(diff) > 40) {
      moveSlide(diff > 0 ? -1 : 1);
      resetAuto();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft")  { moveSlide(-1); resetAuto(); }
    if (e.key === "ArrowRight") { moveSlide(1);  resetAuto(); }
  });

  if (prevBtn) prevBtn.addEventListener("click", () => { moveSlide(-1); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { moveSlide(1);  resetAuto(); });

  /* Lightbox */
  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".slider-3d__btn")) return;
      const img = card.querySelector("img");
      if (img) openLightbox(img.src, img.alt);
    });
  });
}

/* Init all sliders */
document.querySelectorAll(".slider-3d").forEach(initSlider3D);

/* ---- Lightbox ---- */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(src, alt) {
  lightboxImg.src = src;
  lightboxImg.alt = alt;
  lightbox.classList.add("lightbox--open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("lightbox--open");
  document.body.style.overflow = "";
}

if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});
