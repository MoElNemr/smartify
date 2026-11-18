document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

// App Initialization
function initApp() {
    setupHeaderScroll();
    setupMobileMenu();
    setupWhatsAppCTA();
    setupFAQAccordion();
    setupRouter();
}

// Smartify Global Configuration
const SMARTIFY_CONFIG = {
    whatsapp: "201275795478",
    phoneDisplay: "+20 127 579 5478",
    phoneTel: "+201275795478",
    email: "mohamednemr000@gmail.com",
    defaultMessage: "مرحباً Smartify، أود الاستفسار عن حلول الأنظمة والمنازل الذكية."
};
window.SMARTIFY_CONFIG = SMARTIFY_CONFIG;

document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

// App Initialization
function initApp() {
    setupHeaderScroll();
    setupMobileMenu();
    setupWhatsAppCTA();
    setupFAQAccordion();
    setupRouter();
    setupInteractiveTabs();
    setupBackToTop();
}

const WHATSAPP_NUMBER = SMARTIFY_CONFIG.whatsapp;
const DEFAULT_MESSAGE = SMARTIFY_CONFIG.defaultMessage;

function setupWhatsAppCTA() {
    const ctaButtons = document.querySelectorAll('.cta-button, [data-whatsapp-cta]');
    ctaButtons.forEach(btn => {
        btn.removeEventListener('click', handleCTAClick);
        btn.addEventListener('click', handleCTAClick);
    });
}

function handleCTAClick(e) {
    if(this.tagName !== 'A' || !this.getAttribute('href') || this.getAttribute('href') === '#') {
        e.preventDefault();
    }
    const customMsg = this.getAttribute('data-message') || DEFAULT_MESSAGE;
    const url = `https://wa.me/${SMARTIFY_CONFIG.whatsapp}?text=${encodeURIComponent(customMsg)}`;
    window.open(url, '_blank');
}

// Header Scroll Effect
function setupHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;
    const handleScroll = () => {
        if (window.scrollY > 30) {
            header.classList.add('header-glass');
        } else {
            header.classList.remove('header-glass');
        }
    };
    window.removeEventListener('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

// Mobile Menu
function setupMobileMenu() {
    const btn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav-links');
    
    if(btn && nav) {
        btn.onclick = () => {
            const isOpen = nav.classList.toggle('active');
            btn.setAttribute('aria-expanded', isOpen);
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = isOpen ? 'ri-close-line' : 'ri-menu-line';
            }
        };

        nav.querySelectorAll('a').forEach(link => {
            link.onclick = () => {
                nav.classList.remove('active');
                const icon = btn.querySelector('i');
                if (icon) icon.className = 'ri-menu-line';
            };
        });
    }
}

// FAQ Accordion Setup
function setupFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.onclick = () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(i => i.classList.remove('active'));
                if (!isActive) {
                    item.classList.add('active');
                }
            };
        }
    });
}

// Interactive Filter Tabs (Services / Packages)
function setupInteractiveTabs() {
    const filterBtns = document.querySelectorAll('[data-filter-tab]');
    const filterSections = document.querySelectorAll('[data-filter-target]');
    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
        btn.onclick = () => {
            const target = btn.getAttribute('data-filter-tab');
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            filterSections.forEach(sec => {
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

// Back to Top button
function setupBackToTop() {
    let btn = document.querySelector('.back-to-top');
    if (!btn) {
        btn = document.createElement('button');
        btn.className = 'back-to-top';
        btn.setAttribute('aria-label', 'Back to top');
        btn.innerHTML = '<i class="ri-arrow-up-line"></i>';
        document.body.appendChild(btn);
    }

    const toggleBtn = () => {
        if (window.scrollY > 400) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    };

    window.removeEventListener('scroll', toggleBtn);
    window.addEventListener('scroll', toggleBtn, { passive: true });
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Minimal SPA Router
function setupRouter() {
    document.body.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');
        
        // Ignore external links, anchors, mailto, tel, wa.me, or CTA buttons or lang switch
        if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || link.classList.contains('cta-button') || link.classList.contains('lang-btn') || link.getAttribute('target') === '_blank') {
            return;
        }

        // Allow normal navigation if requested or on file:// protocol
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
            
            // Re-apply translations & listeners
            if (window.i18n) {
                window.i18n.applyLanguage(window.i18n.currentLang);
            }
            setupWhatsAppCTA();
            setupFAQAccordion();
            setupInteractiveTabs();
            updateActiveLink(url);
            
            // Re-init quote configurator if on quote page
            if (typeof initQuoteLanding === 'function') {
                initQuoteLanding();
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
    document.querySelectorAll('.nav-links a').forEach(link => {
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
