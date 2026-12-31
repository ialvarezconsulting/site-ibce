import {
  DEFAULT_LANG,
  LANG_STORAGE_KEY,
  isLang,
  type Lang,
} from "../data/content";

function getStoredLang(): Lang {
  try {
    const value = window.localStorage.getItem(LANG_STORAGE_KEY);
    return isLang(value) ? value : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

function storeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* almacenamiento no disponible o bloqueado */
  }
}

function initSite(): void {
  const langButtons = document.querySelectorAll<HTMLButtonElement>(
    ".lang-btn[data-lang]",
  );
  const translatables = document.querySelectorAll<HTMLElement>(
    "[data-es][data-en]:not(title):not(meta)",
  );
  const titleEl = document.querySelector<HTMLTitleElement>(
    "title[data-es][data-en]",
  );
  const metaDescription = document.querySelector<HTMLMetaElement>(
    'meta[name="description"][data-es][data-en]',
  );
  const altImages = document.querySelectorAll<HTMLImageElement>(
    "img[data-alt-es][data-alt-en]",
  );
  const ariaLabels = document.querySelectorAll<HTMLElement>(
    "[data-aria-es][data-aria-en]",
  );

  function setLang(lang: Lang, persist: boolean): void {
    document.documentElement.lang = lang;

    langButtons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        button.dataset.lang === lang ? "true" : "false",
      );
    });

    translatables.forEach((el) => {
      const value = lang === "en" ? el.dataset.en : el.dataset.es;
      if (typeof value === "string") el.textContent = value;
    });

    if (titleEl) {
      const value = lang === "en" ? titleEl.dataset.en : titleEl.dataset.es;
      if (typeof value === "string") document.title = value;
    }

    if (metaDescription) {
      const value =
        lang === "en"
          ? metaDescription.dataset.en
          : metaDescription.dataset.es;
      if (typeof value === "string") {
        metaDescription.setAttribute("content", value);
      }
    }

    altImages.forEach((img) => {
      const value = lang === "en" ? img.dataset.altEn : img.dataset.altEs;
      if (typeof value === "string") img.alt = value;
    });

    ariaLabels.forEach((el) => {
      const value = lang === "en" ? el.dataset.ariaEn : el.dataset.ariaEs;
      if (typeof value === "string") el.setAttribute("aria-label", value);
    });

    if (persist) storeLang(lang);
  }

  langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const lang = button.dataset.lang;
      if (isLang(lang)) setLang(lang, true);
    });
  });

  setLang(getStoredLang(), false);

  const menuButton =
    document.querySelector<HTMLButtonElement>(".menu-toggle");
  const drawer = document.getElementById("mobile-drawer");

  if (menuButton && drawer) {
    const setMenuOpen = (open: boolean, restoreFocus = false): void => {
      drawer.classList.toggle("is-open", open);
      menuButton.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open && restoreFocus) menuButton.focus();
    };

    menuButton.addEventListener("click", () => {
      setMenuOpen(!drawer.classList.contains("is-open"));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setMenuOpen(false, true);
      }
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite, { once: true });
} else {
  initSite();
}
