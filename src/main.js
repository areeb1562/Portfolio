import { gsap } from "gsap";
import initScrollAnimations from "./scripts/scrollAnimations";
import { reveals, motion, smoothScroll } from "./data/animationConfig";

// Paste your deployed Google Apps Script Web App URL here (see google-apps-script.gs)
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbz6Pe0rqbg-FBTrTS9GEpCn0CoIjHl2ODzpDKU0DTwo0fLYhgSRkckQdLEHRXEplw04/exec";

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

function updateExpYears() {
  const now = new Date();
  let expYears = now.getFullYear() - 2022;
  if (now.getMonth() < 6) expYears -= 1;
  document.querySelectorAll("[data-exp-years]").forEach((el) => {
    el.textContent = `${Math.max(1, expYears)}+`;
  });
}

function runPreloaderThenReveal() {
  const preloader = document.getElementById("preloader");
  const countEl = document.getElementById("preloaderCount");
  const barEl = document.getElementById("preloaderBar");
  const topEl = document.getElementById("preloaderTop");
  const bottomEl = document.getElementById("preloaderBottom");
  const heroBox = document.getElementById("heroImageBox");
  const heroImg = heroBox?.querySelector("img");

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (!preloader || !heroBox || !heroImg || prefersReduced) {
    preloader?.remove();
    initScrollAnimations(reveals, motion, smoothScroll);
    return;
  }

  document.documentElement.classList.add("is-preloading");

  // Strictly block wheel, touch, and keyboard scrolling until zoom-out & hero reveal finish.
  const scrollKeys = new Set([
    "ArrowUp",
    "ArrowDown",
    "PageUp",
    "PageDown",
    "Home",
    "End",
    " ",
  ]);
  const blockScroll = (e) => {
    if (e.type === "keydown" && !scrollKeys.has(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  window.addEventListener("wheel", blockScroll, {
    capture: true,
    passive: false,
  });
  window.addEventListener("touchmove", blockScroll, {
    capture: true,
    passive: false,
  });
  window.addEventListener("keydown", blockScroll, {
    capture: true,
    passive: false,
  });

  // Keep hero image hidden until the full-screen zoom-out lands on it.
  heroBox.removeAttribute("data-reveal");
  gsap.set(heroBox, { autoAlpha: 0 });

  // Create full-screen image clone inside preloader for the zoom-out transition.
  const zoomStage = document.createElement("div");
  zoomStage.className = "retro-grain";
  zoomStage.style.cssText =
    "position:fixed;top:0;left:0;width:100vw;height:100dvh;z-index:55;overflow:hidden;background:#e3e3de;pointer-events:none;clip-path:inset(100% 0% 0% 0%);";

  const zoomImg = document.createElement("img");
  zoomImg.src = heroImg.currentSrc || heroImg.src;
  zoomImg.alt = "";
  zoomImg.style.cssText =
    "width:100%;height:100%;object-fit:cover;object-position:50% 40%;display:block;";
  zoomStage.appendChild(zoomImg);
  document.body.appendChild(zoomStage);

  const counter = { value: 0 };
  const tl = gsap.timeline();

  // 1. Swiss editorial counter 00 -> 100
  tl.to(counter, {
    value: 100,
    duration: 0.9,
    ease: "power2.inOut",
    onUpdate: () => {
      const n = Math.round(counter.value);
      countEl.textContent = String(n).padStart(2, "0");
      barEl.style.width = `${n}%`;
    },
  })
    // 2. Fade preloader text out & wipe open the full-screen image
    .to([topEl, bottomEl], {
      autoAlpha: 0,
      duration: 0.25,
      ease: "power2.out",
    })
    .to(
      zoomStage,
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.7,
        ease: "expo.inOut",
      },
      "<0.05",
    )
    // 3. Zoom out from full-screen directly into #heroImageBox's exact rect
    .add(() => {
      window.scrollTo(0, 0);
      preloader.style.background = "transparent";
      preloader.style.pointerEvents = "none";
      const rect = heroBox.getBoundingClientRect();

      gsap.to(zoomStage, {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        duration: 0.95,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(heroBox, { autoAlpha: 1 });
          zoomStage.remove();
          preloader.remove();
          window.scrollTo(0, 0);
          document.documentElement.classList.remove("is-preloading");
          window.removeEventListener("wheel", blockScroll, { capture: true });
          window.removeEventListener("touchmove", blockScroll, {
            capture: true,
          });
          window.removeEventListener("keydown", blockScroll, { capture: true });
        },
      });

      // Reveal hero typography while the image settles
      initScrollAnimations(reveals, motion, smoothScroll);
    }, "+=0.12");
}

const contactModal = document.getElementById("contactModal");
const contactModalBox = document.getElementById("contactModalBox");
const closeContactModalBtn = document.getElementById("closeContactModalBtn");
const clearDraftBtn = document.getElementById("clearDraftBtn");
const contactForm = document.getElementById("contactForm");
const msgName = document.getElementById("msgName");
const msgEmail = document.getElementById("msgEmail");
const msgSubject = document.getElementById("msgSubject");
const msgBody = document.getElementById("msgBody");
const msgCharCount = document.getElementById("msgCharCount");
const contactStatus = document.getElementById("contactStatus");
const sendMsgBtn = document.getElementById("sendMsgBtn");

const DRAFT_KEY = "areeb_mail_draft";

function saveDraft() {
  if (!msgName) return;
  localStorage.setItem(
    DRAFT_KEY,
    JSON.stringify({
      name: msgName.value,
      email: msgEmail.value,
      subject: msgSubject.value,
      message: msgBody.value,
    }),
  );
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.name) msgName.value = d.name;
    if (d.email) msgEmail.value = d.email;
    if (d.subject) msgSubject.value = d.subject;
    if (d.message) msgBody.value = d.message;
  } catch {
    // ignore invalid storage
  }
  if (msgCharCount && msgBody) {
    msgCharCount.textContent = `${msgBody.value.length} / 5000`;
  }
}

function openContactModal() {
  if (!contactModal || !contactModalBox) return;
  loadDraft();
  gsap.killTweensOf([contactModal, contactModalBox]);
  contactModal.classList.remove("hidden");
  contactModal.classList.add("flex");
  document.documentElement.style.overflow = "hidden";

  gsap.fromTo(
    contactModal,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.3, ease: "power2.out" },
  );
  gsap.fromTo(
    contactModalBox,
    { autoAlpha: 0, y: 28, clipPath: "inset(8% 0% 0% 0%)" },
    {
      autoAlpha: 1,
      y: 0,
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 0.55,
      ease: "expo.out",
      clearProps: "clipPath,transform",
      onComplete: () => msgName?.focus(),
    },
  );
}

function closeContactModal() {
  if (
    !contactModal ||
    !contactModalBox ||
    contactModal.classList.contains("hidden")
  ) {
    return;
  }
  gsap.killTweensOf([contactModal, contactModalBox]);
  gsap.to(contactModalBox, {
    autoAlpha: 0,
    y: 16,
    duration: 0.24,
    ease: "power2.in",
  });
  gsap.to(contactModal, {
    autoAlpha: 0,
    duration: 0.26,
    ease: "power2.in",
    onComplete: () => {
      contactModal.classList.add("hidden");
      contactModal.classList.remove("flex");
      document.documentElement.style.overflow = "";
    },
  });
}

document.querySelectorAll("[data-gmail-btn]").forEach((btn) => {
  btn.addEventListener("click", openContactModal);
});

document.querySelectorAll("[data-open-url]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const url = btn.getAttribute("data-open-url");
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  });
});

document.querySelectorAll("[data-scroll-top]").forEach((btn) => {
  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

closeContactModalBtn?.addEventListener("click", closeContactModal);

contactModal?.addEventListener("click", (e) => {
  if (e.target === contactModal) closeContactModal();
});

window.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    contactModal &&
    !contactModal.classList.contains("hidden")
  ) {
    closeContactModal();
  }
});

[msgName, msgEmail, msgSubject, msgBody].forEach((field) => {
  field?.addEventListener("input", () => {
    saveDraft();
    if (field === msgBody && msgCharCount) {
      msgCharCount.textContent = `${msgBody.value.length} / 5000`;
    }
  });
});

clearDraftBtn?.addEventListener("click", () => {
  contactForm?.reset();
  localStorage.removeItem(DRAFT_KEY);
  if (msgCharCount) msgCharCount.textContent = "0 / 5000";
  if (contactStatus) contactStatus.textContent = "Draft cleared.";
});

contactForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!sendMsgBtn || !contactStatus) return;

  sendMsgBtn.disabled = true;
  sendMsgBtn.textContent = "Sending...";
  contactStatus.textContent = "Delivering message to Areeb...";

  try {
    const appsScriptConfigured =
      APPS_SCRIPT_URL && !APPS_SCRIPT_URL.startsWith("YOUR_");

    if (appsScriptConfigured) {
      // text/plain avoids CORS preflight OPTIONS with Google Apps Script Web Apps
      const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: msgName.value.trim(),
          email: msgEmail.value.trim(),
          subject: msgSubject.value.trim(),
          message: msgBody.value.trim(),
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Send failed");
    } else {
      const res = await fetch(
        "https://formsubmit.co/ajax/areeb1562@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: msgName.value.trim(),
            email: msgEmail.value.trim(),
            _replyto: msgEmail.value.trim(),
            _subject: `Portfolio Message: ${msgSubject.value.trim()}`,
            _template: "table",
            message: msgBody.value.trim(),
          }),
        },
      );

      if (!res.ok) throw new Error("Request failed");
    }

    contactForm.reset();
    localStorage.removeItem(DRAFT_KEY);
    if (msgCharCount) msgCharCount.textContent = "0 / 5000";
    contactStatus.textContent =
      "Message sent! Areeb will get back to you soon.";
  } catch {
    contactStatus.textContent =
      "Could not send right now — you can email areeb1562@gmail.com directly.";
  } finally {
    sendMsgBtn.disabled = false;
    sendMsgBtn.textContent = "Send message";
  }
});

updateExpYears();
window.addEventListener("load", () => window.scrollTo(0, 0));
document.fonts.ready.then(() => {
  window.scrollTo(0, 0);
  runPreloaderThenReveal();
});
