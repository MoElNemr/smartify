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

// WhatsApp Config
const WHATSAPP_NUMBER = "201000000000"; // Replace with actual number
const DEFAULT_MESSAGE = "مرحباً، أود الاستفسار عن خدمات Smartify للأنظمة الذكية.";

function setupWhatsAppCTA() {
    const ctaButtons = document.querySelectorAll('.cta-button');
    ctaButtons.forEach(btn => {
        btn.removeEventListener('click', handleCTAClick);
        btn.addEventListener('click', handleCTAClick);
    });
}

function handleCTAClick(e) {
    if(this.tagName !== 'A') e.preventDefault();
    const customMsg = this.getAttribute('data-message') || DEFAULT_MESSAGE;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(customMsg)}`;
    window.open(url, '_blank');
}

// Header Scroll Effect
function setupHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('header-glass');
        } else {
            header.classList.remove('header-glass');
        }
    });
}

// Mobile Menu
function setupMobileMenu() {
    const btn = document.querySelector('.mobile-menu-btn');
    const nav = document.querySelector('.nav-links');
    
    if(btn && nav) {
        btn.addEventListener('click', () => {
            nav.classList.toggle('active');
        });

        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('active');
            });
        });
    }
}

// FAQ Accordion Setup
function setupFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(i => i.classList.remove('active'));
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        }
    });
}

// Minimal SPA Router
function setupRouter() {
    document.body.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (!link) return;

        const href = link.getAttribute('href');
        
        // Ignore external links, anchors, or CTA buttons or lang switch
        if (!href || href.startsWith('http') || href.startsWith('#') || link.classList.contains('cta-button') || link.classList.contains('lang-btn')) {
            return;
        }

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
            updateActiveLink(url);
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
        let linkHref = link.getAttribute('href').replace(/\.html$/, '');
        if (linkHref === '') linkHref = '/';
        
        if (cleanPath.includes(linkHref) && linkHref !== '/') {
             link.classList.add('active');
        } else if (cleanPath === '/' && linkHref === '/') {
             link.classList.add('active');
        }
    });
}
