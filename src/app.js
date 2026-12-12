import { initAmbientScientificBackground } from "./ambient-scientific-background.js";

const dialog = document.querySelector(".app-dialog");
const dialogContent = dialog.querySelector(".dialog-content");
const dialogClose = dialog.querySelector(".dialog-close");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
document.body.classList.toggle("solutions-page", Boolean(document.querySelector(".solutions-atlas-hero")));
let lastInvoker = null;
let dialogState = null;

const icon = (name, className = "icon") => `<svg class="${className}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;

function setTheme(theme, persist = false) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "فعال کردن حالت روشن" : "فعال کردن حالت تاریک");
  themeToggle.innerHTML = `${icon(isDark ? "sun" : "moon")}<span class="sr-only">تغییر پوسته رنگی</span>`;
  themeColor.content = isDark ? "#12121d" : "#f8f7ff";
  if (persist) {
    try { localStorage.setItem("arvica-theme", isDark ? "dark" : "light"); } catch {}
  }
}

setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
initAmbientScientificBackground();
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true);
});

const agents = [
  {
    key: "patient",
    title: "دستیار بیمار",
    role: "پرسش‌های عمومی و راهنمایی اطلاعاتی",
    image: "/assets/characters/patient.webp",
    description: "پاسخ نمونه بر پایه اطلاعات عمومی؛ اگر پاسخ روشن نباشد، مسیر مراجعه به کارشناس آزمایشگاه را پیشنهاد می‌کند.",
  },
  {
    key: "reception",
    title: "دستیار پذیرش",
    role: "مرور تیکت و چک‌لیست پذیرش",
    image: "/assets/characters/reception.webp",
    description: "پیشنهادها و بررسی‌ها فقط نمایشی‌اند؛ هر تغییر یا پاسخ نیازمند بازبینی و تأیید نیروی انسانی است.",
  },
  {
    key: "manager",
    title: "دستیار مدیر",
    role: "مرور گزارش و شاخص‌های نمونه",
    image: "/assets/characters/manager.webp",
    description: "داشبورد نمایشی با داده کاملاً ساختگی برای نشان‌دادن یک مسیر گزارش‌خوانی؛ به داده واقعی متصل نیست.",
  },
];

const patientQuestions = [
  "برای دریافت اطلاعات معتبر از کجا شروع کنم؟",
  "اگر پاسخ پرسشم روشن نبود چه کنم؟",
  "چطور با آزمایشگاه تماس بگیرم؟",
];

const sampleTickets = [
  { id: "A-014", title: "پرسش عمومی نمونه", detail: "در صف بازبینی · داده ساختگی" },
  { id: "A-015", title: "پیگیری پذیرش نمونه", detail: "نیازمند بررسی · داده ساختگی" },
];

function openDialog(content, trigger) {
  const isAlreadyOpen = dialog.open;
  if (!isAlreadyOpen) lastInvoker = trigger instanceof HTMLElement ? trigger : document.activeElement;
  dialogContent.innerHTML = content;
  if (!isAlreadyOpen) dialog.showModal();
  window.requestAnimationFrame(() => {
    const firstField = dialog.querySelector("input, button:not(.dialog-close)");
    (firstField || dialogClose).focus();
  });
}

function closeDialog() {
  if (dialog.open) dialog.close();
}

function requestDialog(topic, trigger) {
  const topicLabel = topic === "consultation" ? "درخواست مشاوره" : "درخواست دمو";
  openDialog(`
    <span class="dialog-eyebrow">${topicLabel} · پیش‌نمایش فرم</span>
    <h2 class="dialog-title" id="dialog-title">برای گفت‌وگو درباره راهکارها</h2>
    <p class="dialog-description" id="dialog-description">این فرم به سامانه‌ای متصل نیست. اطلاعات واردشده ذخیره یا ارسال نمی‌شود؛ لطفاً اطلاعات پزشکی وارد نکنید.</p>
    <form class="request-form" id="request-form" novalidate>
      <label>نام<input name="name" autocomplete="name" required maxlength="80" aria-describedby="request-note"></label>
      <label>نام سازمان<input name="organization" autocomplete="organization" required maxlength="120"></label>
      <label class="form-wide">شماره تماس<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required minlength="8" maxlength="20"></label>
      <p class="form-note form-wide" id="request-note">پیش‌نمایش محلی است؛ هیچ پیامی برای ARVICA ارسال نمی‌شود.</p>
      <div class="form-feedback" id="form-feedback" role="status" aria-live="polite" hidden></div>
      <button class="button button-dark form-wide" type="submit">آزمایش فرم <span>${icon("arrow")}</span></button>
    </form>
  `, trigger);
  dialogState = { type: "request" };
}

function productDialog(product, trigger) {
  if (product === "assistants") {
    openDialog(`
      <span class="dialog-eyebrow">محصول ۰۲ · سه نقش مفهومی</span>
      <h2 class="dialog-title" id="dialog-title">دستیارهای هوشمند آزمایشگاه</h2>
      <p class="dialog-description" id="dialog-description">سه تجربه نمایشی برای نقش‌های متفاوت. این نمونه‌ها به سامانه‌های واقعی متصل نیستند و قابلیت‌های نهایی نیازمند تأیید هستند.</p>
      <div class="detail-agents">
        ${agents.map((agent) => `
          <article class="detail-agent">
            <img src="${agent.image}" width="92" height="92" loading="lazy" alt="کاراکتر ${agent.title}">
            <h3>${agent.title}</h3>
            <p>${agent.role}</p>
          </article>`).join("")}
      </div>
      <p class="detail-note">نقش‌های حساس با بازبینی انسانی طراحی شده‌اند. نمونه بیمار مشاوره پزشکی ارائه نمی‌کند؛ گزارش مدیر و تیکت‌های پذیرش از داده ساختگی استفاده می‌کنند.</p>
      <button class="button button-dark" type="button" data-open-demo>دیدن نمونه‌های تعاملی ${icon("arrow")}</button>
    `, trigger);
  } else {
    openDialog(`
      <span class="dialog-eyebrow">محصول ۰۱ · معرفی عمومی</span>
      <h2 class="dialog-title" id="dialog-title">پلتفرم دیجیتال آزمایشگاه</h2>
      <p class="dialog-description" id="dialog-description">بستری برای ارائه دیجیتال اطلاعات و مسیرهای خدمات آزمایشگاه. نام تجاری، قابلیت‌های نهایی و هرگونه اتصال به سامانه‌ها باید پیش از انتشار تأیید شوند.</p>
      <div class="demo-surface">
        <span class="demo-surface-note">پیش‌نمایش مفهومی · داده و نام سازمان ساختگی</span>
        <div class="demo-website">
          <div>
            <h3>اطلاعات آزمایشگاه، در یک مسیر روشن</h3>
            <p>نمونه‌ای از صفحه خدمات، پرسش‌های عمومی و راه‌های ارتباطی؛ بدون نمایش اطلاعات فردی یا نتیجه آزمایش.</p>
            <div class="demo-website-actions"><span>خدمات</span><span>راهنما</span><span>ارتباط</span></div>
          </div>
          <div class="demo-site-mark"><div><svg class="brand-mark" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 9.5 9 25m9-15.5L27 25M11 27h14"/><circle cx="18" cy="7" r="4.2"/><circle cx="7.5" cy="27" r="4.2"/><circle cx="28.5" cy="27" r="4.2"/></svg><b>آزمایشگاه نمونه</b><small>وب‌سایت مفهومی</small></div></div>
        </div>
      </div>
      <p class="detail-note">این صفحه، بازسازی تصویری یک رابط مفهومی است؛ اسکرین‌شات زنده یا تأیید یک محصول عملیاتی نیست.</p>
      <button class="button button-dark" type="button" data-open-demo data-demo-start="platform">مشاهده پیش‌نمایش ${icon("arrow")}</button>
    `, trigger);
  }
  dialogState = { type: "product", product };
}

function demoDialog(trigger, startMode = "platform") {
  dialogState = {
    type: "demo",
    mode: startMode,
    role: "patient",
    question: 0,
    ticket: 0,
    ticketStatus: "منتظر بازبینی نیروی انسانی",
    period: "ماه",
  };
  openDialog(`<span class="dialog-eyebrow">نمایش تعاملی · بدون اتصال زنده</span>
    <h2 class="dialog-title" id="dialog-title">پیش‌نمایش راهکارها</h2>
    <p class="dialog-description" id="dialog-description">همه داده‌ها ساختگی‌اند. هیچ پرسش، پاسخ یا تغییری به سامانه‌ای ارسال نمی‌شود.</p>
    <div class="demo-tabs" role="group" aria-label="انتخاب پیش‌نمایش">
      <button class="demo-tab" type="button" data-demo-mode="platform" aria-pressed="${startMode === "platform"}">${icon("flask")} پلتفرم دیجیتال</button>
      <button class="demo-tab" type="button" data-demo-mode="assistants" aria-pressed="${startMode === "assistants"}">${icon("chat")} دستیارها</button>
    </div>
    <div class="demo-content"></div>`, trigger);
  renderDemo();
}

function renderPatientDemo() {
  const answer = dialogState.question === 1
    ? "اگر پاسخ در این راهنمای نمونه روشن نباشد، مسیر مناسب مراجعه به کارشناس آزمایشگاه است. این تجربه مشاوره پزشکی ارائه نمی‌کند."
    : dialogState.question === 2
      ? "در این نمونه، راهنمای تماس فقط یک بخش مفهومی است. اطلاعات تماس واقعی باید از منبع رسمی آزمایشگاه تأیید شود."
      : "برای اطلاعات دقیق، راهنمای رسمی آزمایشگاه را بررسی کنید. اگر موضوع نامشخص بود، با کارشناس آزمایشگاه گفتگو کنید.";
  return `
    <div class="role-panel">
      <div class="role-panel-top"><img src="${agents[0].image}" width="58" height="58" alt=""><div><h3>دستیار بیمار</h3><small>پرسش عمومی · پاسخ اطلاعاتی</small></div></div>
      <div class="sample-questions" role="group" aria-label="پرسش‌های نمونه">
        ${patientQuestions.map((question, index) => `<button class="sample-question" type="button" data-question="${index}" aria-pressed="${dialogState.question === index}">${question}</button>`).join("")}
      </div>
      <p class="demo-response" aria-live="polite">${answer}</p>
      <p class="sample-notice">نمونه ساختگی؛ بدون توصیه پزشکی یا دستور آماده‌سازی آزمایش.</p>
    </div>`;
}

function renderReceptionDemo() {
  const ticket = sampleTickets[dialogState.ticket];
  return `
    <div class="role-panel">
      <div class="role-panel-top"><img src="${agents[1].image}" width="58" height="58" alt=""><div><h3>دستیار پذیرش</h3><small>تیکت نمونه · تأیید با نیروی انسانی</small></div></div>
      <div class="sample-tickets">
        <div class="ticket-list" role="group" aria-label="انتخاب تیکت نمونه">
          ${sampleTickets.map((item, index) => `<button class="ticket-button" type="button" data-ticket="${index}" aria-pressed="${dialogState.ticket === index}"><b>${item.title}</b><small>#${item.id} · ${item.detail}</small></button>`).join("")}
        </div>
        <div class="ticket-detail">
          <b>پیشنهاد دستیار برای ${ticket.title}</b>
          <p>این پیشنهاد فقط برای نمایش جریان بررسی است. پیش از هر اقدام، اطلاعات باید توسط نیروی انسانی بازبینی شود.</p>
          <div class="ticket-actions"><button class="small-action" type="button" data-ticket-action="review">بازبینی</button><button class="small-action" type="button" data-ticket-action="approve">تأیید نمونه</button><button class="small-action" type="button" data-ticket-action="reject">رد پیشنهاد</button></div>
          <p class="inline-status" role="status" aria-live="polite">${dialogState.ticketStatus}</p>
        </div>
      </div>
      <p class="sample-notice">فقط وضعیت محلیِ نمایشی تغییر می‌کند؛ چیزی ذخیره یا ارسال نمی‌شود.</p>
    </div>`;
}

function renderManagerDemo() {
  const stats = dialogState.period === "هفته" ? ["۱۸", "۶", "۳"] : dialogState.period === "سه ماه" ? ["۲۴۶", "۳۸", "۱۱"] : ["۸۴", "۱۶", "۵"];
  const labels = ["پذیرش نمونه", "تیکت نمونه", "نیازمند بازبینی"];
  return `
    <div class="role-panel">
      <div class="role-panel-top"><img src="${agents[2].image}" width="58" height="58" alt=""><div><h3>دستیار مدیر</h3><small>نمایش گزارش · داده ساختگی</small></div></div>
      <div class="manager-tools"><b>نمای کلی عملیات نمونه</b><div class="period-tabs" role="group" aria-label="بازه زمانی گزارش">${["هفته", "ماه", "سه ماه"].map((period) => `<button class="period-button" type="button" data-period="${period}" aria-pressed="${dialogState.period === period}">${period}</button>`).join("")}</div></div>
      <div class="sample-kpis">${labels.map((label, index) => `<div class="sample-kpi"><small>${label}</small><b>${stats[index]}</b><span>داده نمایشی</span></div>`).join("")}</div>
      <p class="sample-notice">این اعداد صرفاً ساختگی‌اند و نماینده عملکرد یک سازمان نیستند.</p>
    </div>`;
}

function renderDemo() {
  const content = dialog.querySelector(".demo-content");
  if (!content || dialogState?.type !== "demo") return;
  const isPlatform = dialogState.mode === "platform";
  dialog.querySelectorAll("[data-demo-mode]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.demoMode === dialogState.mode));
  });
  if (isPlatform) {
    content.innerHTML = `
      <div class="demo-surface">
        <span class="demo-surface-note">وب‌سایت مفهومی آزمایشگاه · نام و داده ساختگی</span>
        <div class="demo-website">
          <div>
            <h3>خدمات آزمایشگاه، روشن و در دسترس</h3>
            <p>نمونه‌ای از ساختار اطلاعاتی برای معرفی خدمات، پاسخ به پرسش‌های عمومی و دسترسی به راه‌های ارتباطی.</p>
            <div class="demo-website-actions"><span>خدمات آزمایشگاه</span><span>راهنمای مراجعه</span><span>پرسش‌های عمومی</span></div>
          </div>
          <div class="demo-site-mark"><div><svg class="brand-mark" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 9.5 9 25m9-15.5L27 25M11 27h14"/><circle cx="18" cy="7" r="4.2"/><circle cx="7.5" cy="27" r="4.2"/><circle cx="28.5" cy="27" r="4.2"/></svg><b>آزمایشگاه نمونه</b><small>پیش‌نمایش دیجیتال</small></div></div>
        </div>
      </div>`;
    return;
  }
  const roleMarkup = dialogState.role === "patient" ? renderPatientDemo() : dialogState.role === "reception" ? renderReceptionDemo() : renderManagerDemo();
  content.innerHTML = `
    <div class="role-tabs" role="group" aria-label="انتخاب نقش دستیار">
      ${agents.map((agent) => `<button class="role-tab" type="button" data-role="${agent.key}" aria-pressed="${dialogState.role === agent.key}"><img src="${agent.image}" width="28" height="28" alt="">${agent.title}</button>`).join("")}
    </div>
    ${roleMarkup}`;
}

function setMenuOpen(open) {
  mainNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "بستن فهرست" : "باز کردن فهرست");
  menuToggle.innerHTML = icon(open ? "close" : "menu");
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") setMenuOpen(false);
});

window.matchMedia("(min-width: 761px)").addEventListener("change", () => setMenuOpen(false));

document.addEventListener("click", (event) => {
  const contextChoice = event.target.closest("[data-solution-context]");
  if (contextChoice) {
    const section = contextChoice.closest(".solutions-context-map");
    if (section) {
      const contextDetails = {
        visitor: { title: "مراجعه‌کننده", copy: "چه اطلاعاتی برای مراجعه‌کنندگان روشن و قابل‌دسترس باشد؟ با این پرسش می‌توان نیازهای اطلاعاتی را بهتر شناخت.", index: "۰۱" },
        team: { title: "تیم و پذیرش", copy: "کدام پرسش‌ها و نیازها در کار روزانه تیم و پذیرش تکرار می‌شوند؟ این موضوع می‌تواند نقطه شروع بررسی باشد.", index: "۰۲" },
        management: { title: "مدیریت", copy: "چه نیازهایی برای مرور و اولویت‌بندی در گفت‌وگو مطرح‌اند؟ پاسخ به این پرسش به شناخت زمینه هر مجموعه کمک می‌کند.", index: "۰۳" },
        organizations: { title: "همکاری بین مجموعه‌ای", copy: "کدام زمینه‌های سازمانی و ارتباط‌های کاری باید در گفت‌وگو بررسی شوند؟ تناسب هر مسیر نیازمند بررسی جداگانه است.", index: "۰۴" },
      };
      const detail = contextDetails[contextChoice.dataset.solutionContext];
      if (detail) {
        section.querySelectorAll("[data-solution-context]").forEach((choice) => {
          const active = choice === contextChoice;
          choice.setAttribute("aria-pressed", String(active));
          choice.classList.toggle("is-active", active);
        });
        section.querySelector("[data-solution-title]").textContent = detail.title;
        section.querySelector("[data-solution-copy]").textContent = detail.copy;
        section.querySelector(".solutions-detail-index").textContent = detail.index;
      }
    }
    return;
  }
  const requestButton = event.target.closest("[data-open-request]");
  if (requestButton) {
    requestDialog(requestButton.dataset.openRequest, requestButton);
    return;
  }
  const detailButton = event.target.closest("[data-product-details]");
  if (detailButton) {
    productDialog(detailButton.dataset.productDetails, detailButton);
    return;
  }
  const demoButton = event.target.closest("[data-open-demo]");
  if (demoButton) {
    demoDialog(demoButton, demoButton.dataset.demoStart || "platform");
  }
});

dialogClose.addEventListener("click", closeDialog);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});
dialog.addEventListener("close", () => {
  dialogContent.innerHTML = "";
  dialogState = null;
  if (lastInvoker instanceof HTMLElement && lastInvoker.isConnected) lastInvoker.focus();
  lastInvoker = null;
});

dialogContent.addEventListener("submit", (event) => {
  if (event.target.id !== "request-form") return;
  event.preventDefault();
  const form = event.target;
  if (!form.reportValidity()) return;
  form.innerHTML = `
    <div class="form-success form-wide" role="status" aria-live="polite" tabindex="-1">
      ${icon("check")}
      <h3>پیش‌نمایش فرم کامل شد</h3>
      <p>اطلاعاتی ذخیره یا ارسال نشد. برای گفت‌وگوی واقعی، راه ارتباطی رسمی باید اضافه شود.</p>
      <button class="button button-outline" type="button" data-close-dialog>بستن</button>
    </div>`;
  form.querySelector(".form-success").focus();
});

dialogContent.addEventListener("click", (event) => {
  if (event.target.closest("[data-close-dialog]")) {
    closeDialog();
    return;
  }
  const modeButton = event.target.closest("[data-demo-mode]");
  if (modeButton && dialogState?.type === "demo") {
    dialogState.mode = modeButton.dataset.demoMode;
    renderDemo();
    return;
  }
  const roleButton = event.target.closest("[data-role]");
  if (roleButton && dialogState?.type === "demo") {
    dialogState.role = roleButton.dataset.role;
    renderDemo();
    return;
  }
  const questionButton = event.target.closest("[data-question]");
  if (questionButton && dialogState?.type === "demo") {
    dialogState.question = Number(questionButton.dataset.question);
    renderDemo();
    return;
  }
  const ticketButton = event.target.closest("[data-ticket]");
  if (ticketButton && dialogState?.type === "demo") {
    dialogState.ticket = Number(ticketButton.dataset.ticket);
    dialogState.ticketStatus = "منتظر بازبینی نیروی انسانی";
    renderDemo();
    return;
  }
  const ticketAction = event.target.closest("[data-ticket-action]");
  if (ticketAction && dialogState?.type === "demo") {
    const states = { review: "بازبینی نمونه شد · هنوز ارسال نشده", approve: "تأیید نمونه ثبت شد · فقط در همین صفحه", reject: "پیشنهاد نمونه رد شد · فقط در همین صفحه" };
    dialogState.ticketStatus = states[ticketAction.dataset.ticketAction];
    renderDemo();
    return;
  }
  const periodButton = event.target.closest("[data-period]");
  if (periodButton && dialogState?.type === "demo") {
    dialogState.period = periodButton.dataset.period;
    renderDemo();
  }
});

const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
if (motionPreference.matches && "IntersectionObserver" in window) {
  const motionTargets = [
    ".topbar",
    ".hero-copy",
    "#products .section-heading", "#products .product-card", "#products .product-art img",
    "#products-preview .section-heading", "#products-preview .product-card", "#products-preview .product-art img",
    "#solutions .section-heading", "#solutions .solution-tile",
    "#solutions-preview .section-heading", "#solutions-preview .solution-tile",
    "#home-how .section-heading", "#home-how .workflow-art", "#home-how .home-role-step",
    "#home-principles .home-principle",
    "#contact-preview",
    "#home-faq .home-faq-item",
    "#how .workflow-art", "#how .workflow-copy", "#how .workflow-mobile",
    "#why .section-heading", "#why .reason-tile",
    "#contact", "#contact .conversion-art img", "#contact .conversion-copy",
    "#footer .footer-brand", "#footer .footer-column", "#footer .footer-note",
  ].flatMap((selector) => [...document.querySelectorAll(selector)]);
  const motionObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const className = entry.target.matches(".product-art img, .conversion-art img")
        ? "motion-awake"
        : "motion-entered";
      entry.target.classList.add(className);
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });

  motionTargets.forEach((target) => motionObserver.observe(target));
}
