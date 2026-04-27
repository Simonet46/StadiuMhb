const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = window.matchMedia("(max-width: 900px)").matches;
const heroVideo = document.querySelector("#heroVideo");
const hero = document.querySelector("#hero");
const heroFallback = document.querySelector(".hero-fallback");
const scrollIndicator = document.querySelector(".scroll-indicator");

// Reveals keep the page polished without forcing heavy animation libraries.
const revealElements = document.querySelectorAll(".reveal, .reveal-on-load");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => revealObserver.observe(element));

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setHeroVideoTime(progress) {
  // A tiny cap avoids seeking to the absolute last frame, which can stall on some browsers.
  if (!heroVideo || !heroVideo.duration || Number.isNaN(heroVideo.duration)) return;
  const safeProgress = clamp(progress, 0, 0.985);
  heroVideo.currentTime = heroVideo.duration * safeProgress;
}

function nativeScrollVideo() {
  // Fallback path used if GSAP or ScrollTrigger cannot be loaded from the CDN.
  if (!heroVideo || !hero || prefersReducedMotion || isMobile) return;

  const update = () => {
    const rect = hero.getBoundingClientRect();
    const scrollable = hero.offsetHeight - window.innerHeight;
    const progress = clamp(Math.abs(rect.top) / scrollable, 0, 1);
    setHeroVideoTime(progress);

    if (scrollIndicator) {
      scrollIndicator.style.opacity = String(clamp(1 - progress * 2.2, 0, 1));
    }

    requestAnimationFrame(update);
  };

  requestAnimationFrame(update);
}

function initGsapScrollVideo() {
  // Preferred path: GSAP ScrollTrigger gives smoother scroll scrubbing on desktop.
  if (!window.gsap || !window.ScrollTrigger || !heroVideo || prefersReducedMotion || isMobile) {
    nativeScrollVideo();
    return;
  }

  window.gsap.registerPlugin(window.ScrollTrigger);

  const state = { progress: 0 };
  window.gsap.to(state, {
    progress: 0.985,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.45,
      onUpdate: (self) => {
        setHeroVideoTime(self.progress);
        if (scrollIndicator) {
          scrollIndicator.style.opacity = String(clamp(1 - self.progress * 2.2, 0, 1));
        }
      },
    },
  });
}

function prepareHeroVideo() {
  if (!heroVideo) return;

  if (prefersReducedMotion || isMobile) {
    if (prefersReducedMotion) {
      // Reduced-motion visitors keep the poster image and avoid forced playback.
      if (heroFallback) heroFallback.style.opacity = "1";
      return;
    }

    // Mobile fallback: play the same hero video normally instead of scroll-scrubbing it.
    heroVideo.loop = true;
    heroVideo.autoplay = true;
    heroVideo.play().then(() => {
      if (heroFallback) heroFallback.style.opacity = "0";
    }).catch(() => {
      if (heroFallback) heroFallback.style.opacity = "1";
    });
    return;
  }

  // iOS/Safari behave better once the video has been briefly played and paused.
  heroVideo.addEventListener(
    "loadedmetadata",
    () => {
      heroVideo.pause();
      setHeroVideoTime(0.001);
      initGsapScrollVideo();
    },
    { once: true }
  );

  heroVideo.load();
}

function prepareLazyVideos() {
  // Secondary videos are loaded only when they approach the viewport.
  const lazyVideos = document.querySelectorAll("video.lazy-video");
  if (!lazyVideos.length) return;

  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const video = entry.target;
        video.querySelectorAll("source[data-src]").forEach((source) => {
          source.src = source.dataset.src;
        });
        video.load();
        video.play().catch(() => {});
        videoObserver.unobserve(video);
      });
    },
    { rootMargin: "300px" }
  );

  lazyVideos.forEach((video) => videoObserver.observe(video));
}

// Header becomes more solid after the cinematic entry.
const header = document.querySelector(".site-header");
window.addEventListener(
  "scroll",
  () => {
    const opacity = clamp(window.scrollY / 420, 0, 1);
    header.style.background = `linear-gradient(180deg, rgba(2, 7, 17, ${0.74 + opacity * 0.18}), rgba(2, 7, 17, ${opacity * 0.72}))`;
  },
  { passive: true }
);

window.addEventListener("load", () => {
  prepareHeroVideo();
  prepareLazyVideos();
});
