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

const PROJECTS = {
  chat: {
    index: "01",
    year: "2026",
    title: "Unified Multi-Platform Chat Application",
    tags: ["WhatsApp", "Telegram", "Facebook", "Instagram", "TikTok"],
    description:
      "Multi-account desktop inbox and encrypted permanent local archive connecting WhatsApp, Telegram, Facebook, Instagram, and TikTok — complete with cross-service broadcast groups and an optional AI auto-reply bot.",
    highlights: [
      "Brings WhatsApp, Telegram, Facebook, Instagram, and TikTok conversations into one unified desktop inbox.",
      "Stores messages, media, call records, and sessions in an encrypted local archive.",
      "Cross-service broadcast groups combine chats into one view, one thread, or one-to-many sends.",
      "Optional AI auto-reply bot (Claude, OpenAI, Gemini, or local Ollama) with instant answers, cached prompts, daily token caps, and human handoff alerts.",
    ],
    sourceUrl: null,
  },
  dock: {
    index: "02",
    year: "2026",
    title: "Smart Control Dock",
    tags: ["Flutter", ".NET", "Desktop"],
    description:
      "Turns a spare Android phone into a Wi-Fi desk control screen for Windows PC — controlling volume, monitor brightness, media playback, quick-launch apps, mouse/keyboard, and power from under your monitor.",
    highlights: [
      "Per-app and master volume mixer plus brightness control for laptop and external monitors.",
      "Live music and media controls with album art, playback controls, shuffle, repeat, and scrubbing.",
      "One-tap quick launch for pinned apps with green running-state indicators.",
      "Wireless trackpad, keyboard, power actions (lock, sleep, restart, shut down), OLED-safe standby clock, themes, and PIN lock.",
      "Fast local Wi-Fi pairing by PC discovery, QR code scan, or IP and 6-digit PIN.",
    ],
    sourceUrl: "https://github.com/areeb1562/DeskDock",
  },
  tv: {
    index: "03",
    year: "2026",
    title: "Big TV Mode",
    tags: ["Flutter", "SQLite", "Windows"],
    description:
      "Built a Windows desktop interface for controlling and browsing a PC and opening any file on the system with gamepad navigation, also working as a launcher for Steam, Epic, and emulator games with SQLite storage.",
    highlights: [
      "Fullscreen widescreen carousel interface navigated with a gamepad, keyboard (arrows/WASD), or mouse (F11 fullscreen).",
      "Browse PC directories and open any file on the system, plus launch Steam, Epic, and emulator titles from one place.",
      "Organize items with drag-and-drop reordering, custom backgrounds, covers, cards, logos, and metadata.",
      "Includes a customizable profile card drawer and runs completely offline using local SQLite storage.",
    ],
    sourceUrl: "https://github.com/areeb1562/Nebula-Launcher",
  },
  toxic: {
    index: "04",
    year: "2024",
    title: "Comment Toxicity Finder",
    tags: ["Python", "Bi-LSTM", "Deep Learning", "Gradio"],
    description:
      "Trained a Bi-LSTM deep learning model to flag toxic comments, threats, insults, and hate speech, paired with an interactive web interface built using Gradio.",
    highlights: [
      "Uses a Bidirectional LSTM neural network for multi-label comment classification.",
      "Detects toxicity categories including threats, insults, and hate speech.",
      "Ships with an interactive Gradio web interface for testing live text inputs.",
    ],
    sourceUrl: null,
  },
  laptop: {
    index: "05",
    year: "2024",
    title: "Laptop Price Finder",
    tags: ["Python", "Random Forest", "Django"],
    description:
      "Trained a Random Forest machine learning model to estimate laptop prices from hardware specifications and built a full-stack web application around it using Django.",
    highlights: [
      "Predicts laptop prices from CPU, RAM, storage, GPU, and display specifications.",
      "Uses a trained Random Forest regression pipeline for accurate estimates.",
      "Deployed inside a clean Django web app with form validation and instant results.",
    ],
    sourceUrl: null,
  },
};

const projectModal = document.getElementById("projectModal");
const projectModalBox = document.getElementById("projectModalBox");
const projectModalMeta = document.getElementById("projectModalMeta");
const projectModalImageBox = document.getElementById("projectModalImageBox");
const projectModalImage = document.getElementById("projectModalImage");
const projectModalBody = document.getElementById("projectModalBody");
const projectModalTitle = document.getElementById("projectModalTitle");
const projectModalTags = document.getElementById("projectModalTags");
const projectModalDesc = document.getElementById("projectModalDesc");
const projectModalHighlights = document.getElementById(
  "projectModalHighlights",
);
const projectModalFooter = document.getElementById("projectModalFooter");
const projectModalSourceBtn = document.getElementById("projectModalSourceBtn");
const closeProjectModalBtn = document.getElementById("closeProjectModalBtn");

let activeProjectSourceBox = null;
let isProjectModalAnimating = false;

function createFlyingImageClone(src, rect) {
  const clone = document.createElement("div");
  clone.className = "retro-grain";
  clone.style.cssText = `position:fixed;top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px;z-index:70;overflow:hidden;background:#111111;pointer-events:none;`;

  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.style.cssText =
    "width:100%;height:100%;object-fit:cover;object-position:center;display:block;transform-origin:center;";

  // Smooth blur + bottom gradient scrim attached directly to the flying image
  const blurLayer = document.createElement("div");
  blurLayer.style.cssText =
    "position:absolute;inset:auto 0 0 0;height:60%;z-index:10;pointer-events:none;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);-webkit-mask-image:linear-gradient(to top, black 25%, transparent 100%);mask-image:linear-gradient(to top, black 25%, transparent 100%);opacity:0;";

  const scrimLayer = document.createElement("div");
  scrimLayer.style.cssText =
    "position:absolute;inset:auto 0 0 0;height:75%;z-index:10;pointer-events:none;background:linear-gradient(to top, rgba(17,17,17,0.9), rgba(17,17,17,0.45), transparent);opacity:0;";

  clone.append(img, blurLayer, scrimLayer);
  document.body.appendChild(clone);
  return { clone, img, blurLayer, scrimLayer };
}

function openProjectModal(projectId, triggerBtn) {
  const data = PROJECTS[projectId];
  const article = triggerBtn.closest("article");
  const sourceBox = article?.querySelector('[data-reveal="project-image"]');
  const sourceImg = sourceBox?.querySelector("img");
  if (!data || !projectModal || !projectModalBox || isProjectModalAnimating) {
    return;
  }

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const imgSrc = sourceImg?.currentSrc || sourceImg?.src || "";
  activeProjectSourceBox = sourceBox || null;

  // Populate modal content
  projectModalMeta.textContent = `(${data.index}) — ${data.year}`;
  projectModalTitle.textContent = data.title;
  projectModalDesc.textContent = data.description;
  projectModalImage.src = imgSrc;
  projectModalImage.alt = `${data.title} screenshot`;
  if (projectModalFooter) {
    if (data.sourceUrl) {
      projectModalSourceBtn.setAttribute("data-open-url", data.sourceUrl);
      projectModalFooter.classList.remove("hidden");
      projectModalFooter.classList.add("flex");
    } else {
      projectModalSourceBtn.removeAttribute("data-open-url");
      projectModalFooter.classList.add("hidden");
      projectModalFooter.classList.remove("flex");
    }
  }

  projectModalTags.innerHTML = "";
  data.tags.forEach((tag) => {
    const li = document.createElement("li");
    li.textContent = tag;
    projectModalTags.appendChild(li);
  });

  projectModalHighlights.innerHTML = "";
  data.highlights.forEach((point) => {
    const li = document.createElement("li");
    li.className = "flex items-start gap-3";
    const dash = document.createElement("span");
    dash.className = "mt-[0.65em] h-px w-3 shrink-0 bg-ink/50";
    dash.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.textContent = point;
    li.append(dash, text);
    projectModalHighlights.appendChild(li);
  });

  const bodyItems = projectModalBody
    ? Array.from(projectModalBody.children).filter(
        (el) => !el.classList.contains("hidden"),
      )
    : [];

  // Lock page scroll & mount modal in its final layout first so targetRect is exact
  projectModalBox.scrollTop = 0;
  document.documentElement.style.overflow = "hidden";
  projectModal.classList.remove("hidden");
  projectModal.classList.add("flex");

  if (prefersReduced || !sourceBox || !imgSrc) {
    gsap.set(
      [projectModal, projectModalBox, projectModalImageBox, ...bodyItems],
      {
        autoAlpha: 1,
        clearProps: "transform,clipPath",
      },
    );
    closeProjectModalBtn?.focus();
    return;
  }

  isProjectModalAnimating = true;
  const sourceRect = sourceBox.getBoundingClientRect();

  // Measure target rect at resting state (no transform applied yet)
  gsap.set(projectModal, { autoAlpha: 0 });
  gsap.set(projectModalBox, {
    autoAlpha: 0,
    y: 0,
    scale: 1,
    clearProps: "transform,clipPath",
  });
  gsap.set(projectModalImageBox, { autoAlpha: 0 });
  gsap.set(bodyItems, { autoAlpha: 0, y: 18 });

  const targetRect = projectModalImageBox.getBoundingClientRect();
  const {
    clone: flyingClone,
    img: flyingImg,
    blurLayer,
    scrimLayer,
  } = createFlyingImageClone(imgSrc, sourceRect);
  const imageTextOverlay = document.getElementById("projectModalImageText");
  let flyingText = null;
  if (imageTextOverlay) {
    gsap.set(imageTextOverlay, { autoAlpha: 0 });
    flyingText = imageTextOverlay.cloneNode(true);
    flyingText.removeAttribute("id");
    flyingText.style.visibility = "visible";
    flyingText.style.opacity = "0";
    flyingText.style.transform = "translateY(14px)";
    flyingClone.appendChild(flyingText);
  }
  gsap.set(sourceBox, { autoAlpha: 0 });

  // Unified entrance: card rises, image glides, blur, gradient & ALL text enter together
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(projectModalImageBox, { autoAlpha: 1 });
      if (imageTextOverlay) {
        gsap.set(imageTextOverlay, {
          autoAlpha: 1,
          clearProps: "transform",
        });
      }
      flyingClone.remove();
      isProjectModalAnimating = false;
      closeProjectModalBtn?.focus();
    },
  });

  tl.to(projectModal, {
    autoAlpha: 1,
    duration: 0.45,
    ease: "power2.out",
  })
    .fromTo(
      projectModalBox,
      {
        autoAlpha: 0,
        y: 36,
        scale: 0.96,
        clipPath: "inset(6% 0% 0% 0%)",
      },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.72,
        ease: "expo.out",
        clearProps: "clipPath,transform",
      },
      "<",
    )
    .to(
      flyingClone,
      {
        top: targetRect.top,
        left: targetRect.left,
        width: targetRect.width,
        height: targetRect.height,
        duration: 0.72,
        ease: "expo.out",
      },
      "<",
    )
    .fromTo(
      flyingImg,
      { scale: 1.05 },
      { scale: 1, duration: 0.72, ease: "expo.out" },
      "<",
    )
    .to(
      [blurLayer, scrimLayer],
      {
        opacity: 1,
        duration: 0.58,
        ease: "power2.out",
      },
      "<0.12",
    )
    .to(
      flyingText ? [flyingText, ...bodyItems] : bodyItems,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: "expo.out",
        clearProps: "transform",
      },
      "-=0.42",
    );
}

function closeProjectModal() {
  if (
    !projectModal ||
    !projectModalBox ||
    projectModal.classList.contains("hidden") ||
    isProjectModalAnimating
  ) {
    return;
  }

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const sourceBox = activeProjectSourceBox;
  const imgSrc = projectModalImage?.currentSrc || projectModalImage?.src || "";
  const bodyItems = projectModalBody
    ? Array.from(projectModalBody.children).filter(
        (el) => !el.classList.contains("hidden"),
      )
    : [];

  if (prefersReduced || !sourceBox || !imgSrc) {
    if (sourceBox) gsap.set(sourceBox, { autoAlpha: 1 });
    projectModal.classList.add("hidden");
    projectModal.classList.remove("flex");
    document.documentElement.style.overflow = "";
    activeProjectSourceBox = null;
    return;
  }

  isProjectModalAnimating = true;
  const startRect = projectModalImageBox.getBoundingClientRect();
  const endRect = sourceBox.getBoundingClientRect();

  // If the user scrolled the modal image completely off-screen, do a clean fade close
  const imageOffscreen =
    startRect.bottom <= 0 || startRect.top >= window.innerHeight;
  if (imageOffscreen) {
    gsap.set(sourceBox, { autoAlpha: 1 });
    gsap.to([projectModalBox, projectModal], {
      autoAlpha: 0,
      y: 16,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        projectModal.classList.add("hidden");
        projectModal.classList.remove("flex");
        gsap.set([projectModalBox, projectModalImageBox, ...bodyItems], {
          clearProps: "opacity,visibility,transform,clipPath",
        });
        document.documentElement.style.overflow = "";
        activeProjectSourceBox = null;
        isProjectModalAnimating = false;
      },
    });
    return;
  }

  const {
    clone: flyingClone,
    blurLayer,
    scrimLayer,
  } = createFlyingImageClone(imgSrc, startRect);
  gsap.set([blurLayer, scrimLayer], { opacity: 1 });
  gsap.set(projectModalImageBox, { autoAlpha: 0 });

  // Unified exit: blur & gradient dissolve smoothly as the image returns home
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(sourceBox, { autoAlpha: 1 });
      flyingClone.remove();
      projectModal.classList.add("hidden");
      projectModal.classList.remove("flex");
      gsap.set([projectModalBox, projectModalImageBox, ...bodyItems], {
        clearProps: "opacity,visibility,transform,clipPath",
      });
      document.documentElement.style.overflow = "";
      activeProjectSourceBox = null;
      isProjectModalAnimating = false;
    },
  });

  tl.to(bodyItems, {
    autoAlpha: 0,
    y: 10,
    duration: 0.18,
    stagger: 0.02,
    ease: "power2.in",
  })
    .to(
      [blurLayer, scrimLayer],
      {
        opacity: 0,
        duration: 0.4,
        ease: "power2.inOut",
      },
      "<",
    )
    .to(
      projectModalBox,
      {
        autoAlpha: 0,
        y: 22,
        scale: 0.97,
        duration: 0.42,
        ease: "expo.inOut",
      },
      "<0.04",
    )
    .to(
      projectModal,
      {
        autoAlpha: 0,
        duration: 0.42,
        ease: "expo.inOut",
      },
      "<",
    )
    .to(
      flyingClone,
      {
        top: endRect.top,
        left: endRect.left,
        width: endRect.width,
        height: endRect.height,
        duration: 0.54,
        ease: "expo.inOut",
      },
      "<",
    );
}

document.querySelectorAll("[data-project-trigger]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-project-trigger");
    if (id) openProjectModal(id, btn);
  });
});

closeProjectModalBtn?.addEventListener("click", closeProjectModal);

projectModal?.addEventListener("click", (e) => {
  if (e.target === projectModal) closeProjectModal();
});

document.querySelectorAll("[data-gmail-btn]").forEach((btn) => {
  btn.addEventListener("click", openContactModal);
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest?.("[data-open-url]");
  if (!btn) return;
  const url = btn.getAttribute("data-open-url");
  if (url) window.open(url, "_blank", "noopener,noreferrer");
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
  if (e.key !== "Escape") return;
  if (projectModal && !projectModal.classList.contains("hidden")) {
    closeProjectModal();
  } else if (contactModal && !contactModal.classList.contains("hidden")) {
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
