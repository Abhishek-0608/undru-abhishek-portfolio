const track = document.getElementById("horizontal-track");
const viewport = document.getElementById("horizontal-viewport");
const panels = [...document.querySelectorAll(".panel")];
const navLinks = [...document.querySelectorAll(".nav-links a")];
const currentPanel = document.getElementById("current-panel");
const progressFill = document.getElementById("progress-fill");
const progressText = document.getElementById("progress-text");
const prevButton = document.getElementById("prev-panel");
const nextButton = document.getElementById("next-panel");
let activeIndex = 0;
let wheelLocked = false;

function goToPanel(index) {
  const target = Math.max(0, Math.min(panels.length - 1, index));
  panels[target].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
}

function updateActivePanel() {
  const center = viewport.scrollLeft + viewport.clientWidth / 2;
  let closest = 0;
  let closestDistance = Infinity;
  panels.forEach((panel, index) => {
    const panelCenter = panel.offsetLeft + panel.offsetWidth / 2;
    const distance = Math.abs(center - panelCenter);
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = index;
    }
  });
  activeIndex = closest;
  const number = String(activeIndex + 1).padStart(2, "0");
  currentPanel.textContent = number;
  progressText.textContent = `${number} — ${String(panels.length).padStart(2, "0")}`;
  progressFill.style.width = `${((activeIndex + 1) / panels.length) * 100}%`;
  prevButton.disabled = activeIndex === 0;
  nextButton.disabled = activeIndex === panels.length - 1;
  navLinks.forEach(link => {
    const isActive = link.getAttribute("href") === `#${panels[activeIndex].id}`;
    link.classList.toggle("active", isActive);
  });
}

viewport.addEventListener("scroll", () => requestAnimationFrame(updateActivePanel), { passive: true });

// Convert a vertical mouse wheel into horizontal movement on desktop.
// Trackpad horizontal gestures and touch swipes remain native.
viewport.addEventListener("wheel", event => {
  if (window.innerWidth <= 700) return;
  const dominantVertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
  if (!dominantVertical || Math.abs(event.deltaY) < 2) return;
  event.preventDefault();
  if (wheelLocked) return;
  wheelLocked = true;
  const direction = event.deltaY > 0 ? 1 : -1;
  goToPanel(activeIndex + direction);
  window.setTimeout(() => { wheelLocked = false; }, 650);
}, { passive: false });

prevButton.addEventListener("click", () => goToPanel(activeIndex - 1));
nextButton.addEventListener("click", () => goToPanel(activeIndex + 1));

document.addEventListener("keydown", event => {
  const tag = document.activeElement?.tagName;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
  if (["ArrowRight", "PageDown"].includes(event.key)) {
    event.preventDefault();
    goToPanel(activeIndex + 1);
  } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
    event.preventDefault();
    goToPanel(activeIndex - 1);
  } else if (event.key === "Home") {
    event.preventDefault();
    goToPanel(0);
  } else if (event.key === "End") {
    event.preventDefault();
    goToPanel(panels.length - 1);
  }
});

navLinks.forEach(link => {
  link.addEventListener("click", event => {
    const id = link.getAttribute("href")?.slice(1);
    const index = panels.findIndex(panel => panel.id === id);
    if (index >= 0) {
      event.preventDefault();
      goToPanel(index);
    }
  });
});

// Hero and panel buttons that link to another horizontal section.
document.querySelectorAll('a[href^="#"]').forEach(link => {
  if (navLinks.includes(link)) return;
  link.addEventListener("click", event => {
    const id = link.getAttribute("href").slice(1);
    const index = panels.findIndex(panel => panel.id === id);
    if (index >= 0) {
      event.preventDefault();
      goToPanel(index);
    }
  });
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Contact form: mailto fallback. Replace the placeholder before publishing.
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) return;
    const recipient = "YOUR_EMAIL@example.com";
    if (recipient === "YOUR_EMAIL@example.com") {
      document.getElementById("form-note").textContent =
        "Replace YOUR_EMAIL@example.com in index.html and js/main.js with your real email before publishing.";
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry: ${service}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nInterested in: ${service}\n\n${message}`);
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  });
}

updateActivePanel();
