/**
 * Smartify i18n Translation Engine
 * Dynamic Language Switcher (Arabic <-> English)
 */

class I18nEngine {
  constructor() {
    this.currentLang = localStorage.getItem('smartify_lang') || 'ar';
    this.translations = {};
    this.init();
  }

  async init() {
    await this.loadTranslations();
    this.applyLanguage(this.currentLang);
    this.setupListeners();
  }

  async loadTranslations() {
    try {
      const response = await fetch('/js/translations.json');
      if (!response.ok) throw new Error('Network error loading translations');
      this.translations = await response.json();
    } catch (err) {
      console.warn('i18n: Fetching translations.json failed, retrying relative path...', err);
      try {
        const relativeRes = await fetch('js/translations.json');
        this.translations = await relativeRes.json();
      } catch (e) {
        console.error('i18n Error loading translation file:', e);
      }
    }
  }

  setLanguage(lang) {
    if (lang !== 'ar' && lang !== 'en') return;
    this.currentLang = lang;
    localStorage.setItem('smartify_lang', lang);
    this.applyLanguage(lang);
  }

  toggleLanguage() {
    const nextLang = this.currentLang === 'ar' ? 'en' : 'ar';
    this.setLanguage(nextLang);
  }

  applyLanguage(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    if (!this.translations[lang]) return;

    // Translate DOM elements with data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = this.getNestedValue(this.translations[lang], key);
      if (val) {
        // If element directly contains an icon and no inner data-i18n, preserve the icon
        const icon = el.querySelector(':scope > i, :scope > [class*="ri-"]');
        if (icon && !el.querySelector('[data-i18n]')) {
          const iconClone = icon.cloneNode(true);
          el.innerHTML = '';
          el.appendChild(iconClone);
          el.appendChild(document.createTextNode(' ' + val));
        } else if (val.includes('<')) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });

    // Translate input placeholders with data-i18n-placeholder
    const inputs = document.querySelectorAll('[data-i18n-placeholder]');
    inputs.forEach((input) => {
      const key = input.getAttribute('data-i18n-placeholder');
      const val = this.getNestedValue(this.translations[lang], key);
      if (val) {
        input.placeholder = val;
      }
    });

    // Update Language Toggle Button Text
    const langBtns = document.querySelectorAll('.lang-btn span');
    langBtns.forEach((span) => {
      span.textContent = lang === 'ar' ? 'English' : 'عربي';
    });

    // Dispatch event for other components if needed
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
  }

  getNestedValue(obj, path) {
    return path.split('.').reduce((prev, curr) => (prev ? prev[curr] : null), obj);
  }

  t(key) {
    if (!this.translations[this.currentLang]) return key;
    return this.getNestedValue(this.translations[this.currentLang], key) || key;
  }

  setupListeners() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-btn');
      if (btn) {
        e.preventDefault();
        this.toggleLanguage();
      }
    });
  }
}

// Global Instance
window.i18n = new I18nEngine();
