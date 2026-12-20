// Smartify Global Configuration
const SMARTIFY_CONFIG = {
    whatsapp: "201275795478",
    phoneDisplay: "+20 127 579 5478",
    phoneTel: "+201275795478",
    email: "mohamednemr000@gmail.com",
    defaultMessageEn: "Hello Smartify, I would like to discuss a smart solutions project for my space.",
    defaultMessageAr: "مرحباً Smartify، أود مناقشة مشروع حلول ذكية لمساحتي."
};
window.SMARTIFY_CONFIG = SMARTIFY_CONFIG;

// Normalize Arabic-Indic digits to ASCII digits
function normalizeDigits(str) {
    return String(str || "")
        .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}

// Strict Name Validation (min 3 chars, letters/spaces/dots/hyphens only)
window.validateSmartifyName = function (raw) {
    const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
    if (!cleaned) {
        return { valid: false, value: "", errorKey: "quote.err_name_required" };
    }
    const nameRegex = /^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF\s.'-]{2,}$/;
    if (!nameRegex.test(cleaned)) {
        return { valid: false, value: cleaned, errorKey: "quote.err_name_invalid" };
    }
    return { valid: true, value: cleaned, errorKey: null };
};

// Strict Phone Validation (Egyptian mobile 010/011/012/015 + 8 digits, or valid E.164 international)
window.validateSmartifyPhone = function (raw) {
    const ascii = normalizeDigits(raw).trim();
    if (!ascii) {
        return { valid: false, normalized: "", errorKey: "quote.err_phone_required" };
    }

    // Remove common visual separators
    const compact = ascii.replace(/[\s\-().]/g, "");

    // Allow only optional leading + followed by digits
    if (!/^\+?\d+$/.test(compact)) {
        return { valid: false, normalized: compact, errorKey: "quote.err_phone_invalid" };
    }

    const digitsOnly = compact.replace(/^\+/, "");

    // Reject all-identical digits or repeated runs >= 7
    if (/^(\d)\1+$/.test(digitsOnly) || /(\d)\1{6,}/.test(digitsOnly)) {
        return { valid: false, normalized: compact, errorKey: "quote.err_phone_invalid" };
    }

    // Reject common sequential dummy numbers
    const blockedSequences = [
        "0123456789", "1234567890", "01234567890", "12345678901",
        "0987654321", "9876543210", "09876543210", "01001234567",
        "01112345678", "01212345678", "01512345678", "201234567890"
    ];
    if (blockedSequences.some((seq) => digitsOnly.includes(seq))) {
        return { valid: false, normalized: compact, errorKey: "quote.err_phone_invalid" };
    }

    // Egyptian mobile number (local or with +20 / 0020)
    const egMatch = compact.match(/^(?:\+?20|0020)?0?(1[0125]\d{8})$/);
    if (egMatch) {
        const localPart = egMatch[1];
        // Also reject subscriber portion of 8 identical digits or obvious ascending/descending
        const sub = localPart.slice(2);
        if (/^(\d)\1{7}$/.test(sub) || sub === "12345678" || sub === "87654321" || sub === "01234567") {
            return { valid: false, normalized: compact, errorKey: "quote.err_phone_invalid" };
        }
        return { valid: true, normalized: `+20${localPart}`, errorKey: null };
    }

    // Reject malformed +20 / 0020 numbers that didn't match Egyptian mobile
    if (compact.startsWith("+20") || compact.startsWith("0020")) {
        return { valid: false, normalized: compact, errorKey: "quote.err_phone_invalid" };
    }

    // Valid international E.164 (must start with + or 00 and have 8-15 total digits)
    if (compact.startsWith("+") && /^\+[1-9]\d{7,14}$/.test(compact)) {
        return { valid: true, normalized: compact, errorKey: null };
    }
    if (compact.startsWith("00") && /^00[1-9]\d{7,14}$/.test(compact)) {
        return { valid: true, normalized: `+${compact.slice(2)}`, errorKey: null };
    }

    return { valid: false, normalized: compact, errorKey: "quote.err_phone_invalid" };
};

// App Initialization (single DOMContentLoaded listener)
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    setupHeaderScroll();
    setupMobileMenu();
    setupWhatsAppCTA();
    setupFAQAccordion();
    setupInteractiveTabs();
    setupContactForm();
    setupBackToTop();
    setupRouter();
    if (typeof window.initQuoteLanding === 'function') {
        window.initQuoteLanding();
    }
}

function getLocalizedMessage(customMsg) {
    if (customMsg) return customMsg;
    const isAr = window.i18n && window.i18n.currentLang === 'ar';
    return isAr ? SMARTIFY_CONFIG.defaultMessageAr : SMARTIFY_CONFIG.defaultMessageEn;
}

function setupWhatsAppCTA() {
    const ctaButtons = document.querySelectorAll('.cta-button, [data-whatsapp-cta]');
    ctaButtons.forEach((btn) => {
        btn.removeEventListener('click', handleCTAClick);
        // Only intercept standalone WhatsApp triggers, not internal page links like quote.html
        const href = btn.getAttribute('href') || '';
        if (href && !href.startsWith('#') && !href.includes('wa.me')) {
            return;
        }
        btn.addEventListener('click', handleCTAClick);
    });
}

function handleCTAClick(e) {
    e.preventDefault();
    const customMsg = this.getAttribute('data-message');
    const msg = getLocalizedMessage(customMsg);
    const url = `https://wa.me/${SMARTIFY_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

// Header Scroll Effect
function setupHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;
    const handleScroll = () => {
        header.classList.toggle('header-glass', window.scrollY > 30);
    };
    window.removeEventListener('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

// Mobile Menu
function setupMobileMenu() {
    const btn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav-links');

    if (btn && nav) {
        btn.onclick = () => {
            const isOpen = nav.classList.toggle('active');
            btn.setAttribute('aria-expanded', String(isOpen));
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'ri-close-line' : 'ri-menu-line';
            }
        };

        nav.querySelectorAll('a').forEach((link) => {
            link.onclick = () => {
                nav.classList.remove('active');
                btn.setAttribute('aria-expanded', 'false');
                const icon = btn.querySelector('i');
                if (icon) icon.className = 'ri-menu-line';
            };
        });
    }
}

// Accessible FAQ Accordion
function setupFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach((item) => {
        const question = item.querySelector('.faq-question');
        if (!question) return;
        question.setAttribute('aria-expanded', String(item.classList.contains('active')));
        question.onclick = () => {
            const isActive = item.classList.contains('active');
            faqItems.forEach((i) => {
                i.classList.remove('active');
                const q = i.querySelector('.faq-question');
                if (q) q.setAttribute('aria-expanded', 'false');
            });
            if (!isActive) {
                item.classList.add('active');
                question.setAttribute('aria-expanded', 'true');
            }
        };
    });
}

// Interactive Filter Tabs (Solutions / Packages)
function setupInteractiveTabs() {
    const filterBtns = document.querySelectorAll('[data-filter-tab]');
    const filterSections = document.querySelectorAll('[data-filter-target]');
    if (!filterBtns.length) return;

    filterBtns.forEach((btn) => {
        btn.onclick = () => {
            const target = btn.getAttribute('data-filter-tab');
            filterBtns.forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');

            filterSections.forEach((sec) => {
                const category = sec.getAttribute('data-filter-target');
                if (target === 'all' || category === target) {
                    sec.style.display = '';
                    sec.style.opacity = '1';
                } else {
                    sec.style.display = 'none';
                    sec.style.opacity = '0';
                }
            });
        };
    });
}

// Contact Form Validation & WhatsApp Handler
function setupContactForm() {
    const form = document.getElementById('contact-simple-form');
    if (!form) return;

    const nameInput = document.getElementById('contact-name');
    const phoneInput = document.getElementById('contact-phone');
    const nameErr = document.getElementById('contact-name-error');
    const phoneErr = document.getElementById('contact-phone-error');

    const getText = (key, fallback) => {
        if (window.i18n) {
            const val = window.i18n.t(key);
            if (val && val !== key) return val;
        }
        return fallback;
    };

    const showFieldState = (input, errEl, res) => {
        if (!input || !errEl) return;
        if (res.valid) {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
            input.setAttribute('aria-invalid', 'false');
            errEl.textContent = '';
            errEl.classList.remove('visible');
        } else {
            input.classList.add('is-invalid');
            input.classList.remove('is-valid');
            input.setAttribute('aria-invalid', 'true');
            errEl.textContent = getText(res.errorKey, 'Please enter a valid value.');
            errEl.classList.add('visible');
        }
    };

    if (nameInput) {
        nameInput.addEventListener('blur', () => showFieldState(nameInput, nameErr, window.validateSmartifyName(nameInput.value)));
    }
    if (phoneInput) {
        phoneInput.addEventListener('blur', () => showFieldState(phoneInput, phoneErr, window.validateSmartifyPhone(phoneInput.value)));
    }

    form.onsubmit = function (e) {
        e.preventDefault();
        const nameRes = window.validateSmartifyName(nameInput?.value);
        const phoneRes = window.validateSmartifyPhone(phoneInput?.value);
        showFieldState(nameInput, nameErr, nameRes);
        showFieldState(phoneInput, phoneErr, phoneRes);

        if (!nameRes.valid) {
            nameInput?.focus();
            return;
        }
        if (!phoneRes.valid) {
            phoneInput?.focus();
            return;
        }

        const email = document.getElementById('contact-email')?.value.trim() || '-';
        const message = document.getElementById('contact-message')?.value.trim() || '-';
        const isAr = window.i18n && window.i18n.currentLang === 'ar';

        const msg = isAr
            ? `SMARTIFY | استفسار جديد\n\nالاسم: ${nameRes.value}\nرقم التواصل: ${phoneRes.normalized}\nالبريد الإلكتروني: ${email}\nالرسالة: ${message}`
            : `SMARTIFY | NEW INQUIRY\n\nName: ${nameRes.value}\nPhone: ${phoneRes.normalized}\nEmail: ${email}\nMessage: ${message}`;

        const url = `https://wa.me/${SMARTIFY_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    };
}

// Back to Top button
function setupBackToTop() {
    let btn = document.querySelector('.back-to-top');
    if (!btn) {
        btn = document.createElement('button');
        btn.className = 'back-to-top';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Back to top');
        btn.innerHTML = '<i class="ri-arrow-up-line" aria-hidden="true"></i>';
        document.body.appendChild(btn);
    }

    const toggleBtn = () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    };

    window.removeEventListener('scroll', toggleBtn);
    window.addEventListener('scroll', toggleBtn, { passive: true });
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Minimal SPA Router
function setupRouter() {
    document.body.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');
        if (
            !href ||
            href.startsWith('http') ||
            href.startsWith('#') ||
            href.startsWith('mailto:') ||
            href.startsWith('tel:') ||
            link.hasAttribute('download') ||
            link.classList.contains('lang-btn') ||
            link.getAttribute('target') === '_blank'
        ) {
            return;
        }

        if (window.location.protocol === 'file:') return;

        e.preventDefault();
        navigateTo(href);
    });

    window.addEventListener('popstate', () => {
        loadPage(location.pathname);
    });

    updateActiveLink(location.pathname);
}

async function navigateTo(url) {
    const cleanUrl = url.replace(/\.html$/, '');
    history.pushState(null, null, cleanUrl);
    await loadPage(url);
}

async function loadPage(url) {
    let fetchUrl = url;
    if (url === '/' || url === '') fetchUrl = '/index.html';
    else if (!url.endsWith('.html')) fetchUrl = url + '.html';

    try {
        const response = await fetch(fetchUrl);
        if (!response.ok) throw new Error('Page not found');

        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');

        const newContent = doc.getElementById('app-content');
        if (newContent) {
            const currentContent = document.getElementById('app-content');
            currentContent.innerHTML = newContent.innerHTML;
            document.title = doc.title;

            if (window.i18n) {
                window.i18n.applyLanguage(window.i18n.currentLang);
            }
            setupWhatsAppCTA();
            setupFAQAccordion();
            setupInteractiveTabs();
            setupContactForm();
            updateActiveLink(url);

            if (typeof window.initQuoteLanding === 'function') {
                window.initQuoteLanding();
            }

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error loading page:', error);
        window.location.href = fetchUrl;
    }
}

function updateActiveLink(path) {
    const cleanPath = path.replace(/\.html$/, '') || '/';
    document.querySelectorAll('.nav-links a').forEach((link) => {
        link.classList.remove('active');
        let linkHref = link.getAttribute('href') ? link.getAttribute('href').replace(/\.html$/, '') : '';
        if (linkHref === '') linkHref = '/';

        if (cleanPath.endsWith(linkHref) && linkHref !== '/') {
            link.classList.add('active');
        } else if ((cleanPath === '/' || cleanPath.endsWith('/index')) && (linkHref === '/' || linkHref === 'index')) {
            link.classList.add('active');
        }
    });
}
