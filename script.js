// script.js
// Uses classes: .icon, .underline, .text
// Progress is 0..100

let targetProgress = 0;   // desired progress (0..100)
let scrollProgress = 0;   // current rendered progress (0..100)
const icons = document.querySelectorAll(".icon");
const texts = document.querySelectorAll(".text");
const sections = icons.length;
const step = 100 / sections; // each section span in percent

let lastTouchY = null;

// -------- Desktop wheel input --------
window.addEventListener("wheel", (e) => {
  // adjust sensitivity here (smaller multiplier = slower)
  targetProgress += e.deltaY * 0.02;
  targetProgress = Math.max(0, Math.min(targetProgress, 100));
  // do NOT auto-snap here; leave targetProgress where user stopped
});

// -------- Mobile touch input --------
window.addEventListener("touchstart", (e) => {
  lastTouchY = e.touches[0].clientY;
});

window.addEventListener("touchmove", (e) => {
  const currentY = e.touches[0].clientY;
  const deltaY = lastTouchY - currentY;
  lastTouchY = currentY;

  // adjust sensitivity here
  targetProgress += deltaY * 0.2;
  targetProgress = Math.max(0, Math.min(targetProgress, 100));

  // prevent default page scroll so this interaction remains fixed
  e.preventDefault();
}, { passive: false });

// -------- Animation loop (lerp/resistance) --------
function animate() {
  const lerpFactor = 0.12; // 0..1 (smaller = more resistance)
  scrollProgress += (targetProgress - scrollProgress) * lerpFactor;

  // keep values stable within small epsilon to avoid micro-jitter
  if (Math.abs(targetProgress - scrollProgress) < 0.001) {
    scrollProgress = targetProgress;
  }

  updateUI();
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// -------- Update UI (underline + texts) --------
function updateUI() {
  icons.forEach((icon, index) => {
    const underline = icon.querySelector(".underline");
    const start = index * step;
    const end = start + step;

    // Underline: reflect exact scrollProgress and keep it where user stops
    if (scrollProgress > end) {
      // fully passed this section
      underline.style.width = "100%";
      icon.classList.add("active");
    } else if (scrollProgress >= start && scrollProgress <= end) {
      // partial progress inside this section
      const progress = ((scrollProgress - start) / step) * 100;
      underline.style.width = `${progress}%`;
      icon.classList.add("active");
    } else {
      // not reached yet
      underline.style.width = "0%";
      icon.classList.remove("active");
    }

    // Text opacity: exclusive -> only the section containing scrollProgress is visible
const text = texts[index];
const sectionProgress = (scrollProgress - start) / step;

// Clamp 0..1
const clamped = Math.max(0, Math.min(sectionProgress, 1));

// 3D transform values
const rotation = -80 + clamped * 70; // from -80deg -> -10deg
const depth = -50 + clamped * 50;    // from -50px -> 0px
const opacity = clamped;             // from 0 -> 1

// Apply to text
text.style.opacity = opacity;
text.style.transform = `perspective(1000px) rotateY(${rotation}deg) translateZ(${depth}px)`;

  });
}

// -------- Click behavior: jump to section instantly --------
icons.forEach((icon, index) => {
  icon.addEventListener("click", () => {
    const target = index * step;

    // Immediately jump both the target and rendered progress to avoid mismatch
    targetProgress = target;
    scrollProgress = target;
    updateUI();

    // Ensure clicked icon is fully underlined and visible
    icons.forEach((ic, i) => {
      const ul = ic.querySelector(".underline");
      if (i === index) {
        ul.style.width = "100%";
        ic.classList.add("active");
        texts[i].style.opacity = "1";
      } else {
        ul.style.width = "0%";
        ic.classList.remove("active");
        texts[i].style.opacity = "0";
      }
    });
  });
});
