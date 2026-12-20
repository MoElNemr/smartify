/**
 * Smartify Interactive Quote Configurator
 * Accessible native radio/checkbox controls, live summary, progress tracking,
 * strict validation, Template 1 WhatsApp Lead, Template 2 Confirmation Modal.
 */

window.initQuoteLanding = function () {
    const form = document.getElementById("quote-interactive-form");
    if (!form) return;

    const propTypeGroup = document.getElementById("property-type-group");
    const propStateGroup = document.getElementById("property-state-group");
    const areaGroup = document.getElementById("area-group");
    const systemsGroup = document.getElementById("systems-group");
    const budgetGroup = document.getElementById("budget-group");

    const nameInput = document.getElementById("client-name");
    const phoneInput = document.getElementById("client-phone");
    const notesInput = document.getElementById("client-notes");

    const nameErr = document.getElementById("client-name-error");
    const phoneErr = document.getElementById("client-phone-error");
    const systemsErr = document.getElementById("systems-error");

    const progressFill = document.getElementById("progress-fill");
    const progressSteps = document.querySelectorAll(".progress-step");

    const modal = document.getElementById("confirmation-modal");
    const modalMsgBox = document.getElementById("confirmation-message-box");
    const modalCopyBtn = document.getElementById("confirmation-copy-btn");
    const modalWaBtn = document.getElementById("confirmation-wa-btn");
    const modalCloseBtn = document.getElementById("confirmation-close-btn");
    const modalCloseX = document.getElementById("confirmation-close-x");

    let currentActiveStep = 1;
    let lastConfirmationText = "";
    let lastWaUrl = "";

    const getText = (key, fallback) => {
        if (window.i18n) {
            const val = window.i18n.t(key);
            if (val && val !== key) return val;
        }
        return fallback;
    };

    const isEn = () => (window.i18n ? window.i18n.currentLang === "en" : true);

    // Sync visual .selected class on <label> cards with native input .checked state
    function syncSelectionStyles() {
        form.querySelectorAll(".choice-card, .system-card").forEach((label) => {
            const input = label.querySelector("input[type='radio'], input[type='checkbox']");
            if (input) {
                label.classList.toggle("selected", input.checked);
            }
        });
    }

    function getCheckedLabel(container) {
        if (!container) return null;
        const checked = container.querySelector("input:checked");
        return checked ? checked.closest(".choice-card, .system-card") : null;
    }

    function getCheckedSystems() {
        if (!systemsGroup) return [];
        return Array.from(systemsGroup.querySelectorAll("input[type='checkbox']:checked"))
            .map((input) => input.closest(".system-card"))
            .filter(Boolean);
    }

    // Update 5-step progress indicator
    function updateProgress(activeStep) {
        if (typeof activeStep === "number") {
            currentActiveStep = Math.max(currentActiveStep, activeStep);
        }
        const pct = Math.min(100, Math.max(20, (currentActiveStep / 5) * 100));
        if (progressFill) {
            progressFill.style.width = `${pct}%`;
        }
        progressSteps.forEach((btn) => {
            const stepNum = Number(btn.getAttribute("data-step"));
            btn.classList.toggle("active", stepNum === currentActiveStep);
            btn.classList.toggle("completed", stepNum < currentActiveStep);
            if (stepNum === currentActiveStep) {
                btn.setAttribute("aria-current", "step");
            } else {
                btn.removeAttribute("aria-current");
            }
        });
    }

    // Progress step click jumps smoothly to that section
    progressSteps.forEach((btn) => {
        btn.onclick = () => {
            const stepNum = Number(btn.getAttribute("data-step"));
            const target = document.getElementById(`config-step-${stepNum}`);
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            updateProgress(stepNum);
        };
    });

    // Update Live Summary Panel
    function updateLiveSummary() {
        const en = isEn();
        const propCard = getCheckedLabel(propTypeGroup);
        const stateCard = getCheckedLabel(propStateGroup);
        const areaCard = getCheckedLabel(areaGroup);
        const budgetCard = getCheckedLabel(budgetGroup);
        const selectedSystems = getCheckedSystems();

        const propVal = en
            ? (propCard?.getAttribute("data-value-en") || "Residential Apartment")
            : (propCard?.getAttribute("data-value") || "شقة سكنية");

        const stateVal = en
            ? (stateCard?.getAttribute("data-value-en") || "Currently Occupied")
            : (stateCard?.getAttribute("data-value") || "ساكن حالياً");

        const areaVal = en
            ? (areaCard?.getAttribute("data-value-en") || "150 – 300 m²")
            : (areaCard?.getAttribute("data-value") || "150 – 300 م²");

        const budgetVal = en
            ? (budgetCard?.getAttribute("data-value-en") || "Smart Comfort")
            : (budgetCard?.getAttribute("data-value") || "Smart Comfort");

        const summaryProperty = document.getElementById("summary-property");
        const summaryArea = document.getElementById("summary-area");
        const summarySystemsCount = document.getElementById("summary-systems-count");
        const summarySystemsTags = document.getElementById("summary-systems-tags");
        const summaryBudget = document.getElementById("summary-budget");

        if (summaryProperty) summaryProperty.textContent = `${propVal} — ${stateVal}`;
        if (summaryArea) summaryArea.textContent = areaVal;
        if (summarySystemsCount) {
            summarySystemsCount.textContent = en
                ? `${selectedSystems.length} ${selectedSystems.length === 1 ? "solution" : "solutions"}`
                : `${selectedSystems.length} حلول مختارة`;
        }
        if (summaryBudget) summaryBudget.textContent = budgetVal;

        if (summarySystemsTags) {
            summarySystemsTags.innerHTML = "";
            if (!selectedSystems.length) {
                const empty = document.createElement("span");
                empty.className = "summary-tag";
                empty.textContent = getText("quote.summary_none", en ? "No solutions selected yet" : "لم يتم اختيار حلول بعد");
                summarySystemsTags.appendChild(empty);
            } else {
                selectedSystems.forEach((card) => {
                    const tag = document.createElement("span");
                    tag.className = "summary-tag";
                    const labelText = en
                        ? (card.getAttribute("data-system-en") || card.getAttribute("data-system"))
                        : card.getAttribute("data-system");
                    tag.innerHTML = `<i class="ri-check-line" aria-hidden="true"></i> `;
                    tag.appendChild(document.createTextNode(labelText || ""));
                    summarySystemsTags.appendChild(tag);
                });
            }
        }
    }

    // Inline error helper
    function setFieldError(input, errEl, errorKey, fallback) {
        if (!errEl) return;
        if (errorKey) {
            if (input) {
                input.classList.add("is-invalid");
                input.classList.remove("is-valid");
                input.setAttribute("aria-invalid", "true");
            }
            errEl.textContent = getText(errorKey, fallback);
            errEl.classList.add("visible");
        } else {
            if (input) {
                input.classList.remove("is-invalid");
                input.classList.add("is-valid");
                input.setAttribute("aria-invalid", "false");
            }
            errEl.textContent = "";
            errEl.classList.remove("visible");
        }
    }

    // Bind change events on all radio/checkbox inputs
    form.querySelectorAll("input[type='radio'], input[type='checkbox']").forEach((input) => {
        input.addEventListener("change", () => {
            syncSelectionStyles();
            updateLiveSummary();
            if (systemsErr && getCheckedSystems().length > 0) {
                setFieldError(null, systemsErr, null, "");
            }
            const stepEl = input.closest(".config-step");
            if (stepEl && stepEl.id) {
                const n = Number(stepEl.id.replace("config-step-", ""));
                if (!Number.isNaN(n)) updateProgress(n);
            }
        });
    });

    // Live validation for name & phone
    if (nameInput) {
        nameInput.addEventListener("focus", () => updateProgress(5));
        nameInput.addEventListener("blur", () => {
            const res = window.validateSmartifyName(nameInput.value);
            setFieldError(nameInput, nameErr, res.errorKey, "Please enter a valid full name.");
        });
        nameInput.addEventListener("input", () => {
            if (nameInput.classList.contains("is-invalid")) {
                const res = window.validateSmartifyName(nameInput.value);
                setFieldError(nameInput, nameErr, res.errorKey, "Please enter a valid full name.");
            }
        });
    }

    if (phoneInput) {
        phoneInput.addEventListener("focus", () => updateProgress(5));
        phoneInput.addEventListener("blur", () => {
            const res = window.validateSmartifyPhone(phoneInput.value);
            setFieldError(phoneInput, phoneErr, res.errorKey, "Please enter a valid phone number.");
        });
        phoneInput.addEventListener("input", () => {
            if (phoneInput.classList.contains("is-invalid")) {
                const res = window.validateSmartifyPhone(phoneInput.value);
                setFieldError(phoneInput, phoneErr, res.errorKey, "Please enter a valid phone number.");
            }
        });
    }

    // Generate unique request ID: SMF-YYYYMMDD-XXXX
    function generateRequestId() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let rand = "";
        for (let i = 0; i < 4; i++) {
            rand += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return `SMF-${y}${m}${d}-${rand}`;
    }

    function formatSubmissionDate() {
        const now = new Date();
        return now.toLocaleString("en-GB", {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function getQrSource() {
        const params = new URLSearchParams(window.location.search);
        return params.get("source") || params.get("src") || params.get("utm_source") || "Smartify QR Experience";
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }

    if (modalCloseBtn) modalCloseBtn.onclick = closeModal;
    if (modalCloseX) modalCloseX.onclick = closeModal;
    if (modal) {
        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };
    }

    if (modalCopyBtn) {
        modalCopyBtn.onclick = async () => {
            try {
                await navigator.clipboard.writeText(lastConfirmationText);
                const label = modalCopyBtn.querySelector("span") || modalCopyBtn;
                const prev = label.textContent;
                label.textContent = getText("quote.confirm_copied", "Copied");
                setTimeout(() => {
                    label.textContent = getText("quote.confirm_copy", prev);
                }, 1800);
            } catch {
                // Fallback selection copy
                const ta = document.createElement("textarea");
                ta.value = lastConfirmationText;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
        };
    }

    if (modalWaBtn) {
        modalWaBtn.onclick = () => {
            if (lastWaUrl) {
                window.open(lastWaUrl, "_blank", "noopener,noreferrer");
            }
        };
    }

    // Escape closes modal
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && modal.classList.contains("open")) {
            closeModal();
        }
    });

    // Submit Handler -> Template 1 (WhatsApp Lead) + Template 2 (Confirmation Modal)
    form.onsubmit = function (e) {
        e.preventDefault();

        const selectedSystems = getCheckedSystems();
        const nameRes = window.validateSmartifyName(nameInput?.value);
        const phoneRes = window.validateSmartifyPhone(phoneInput?.value);

        setFieldError(null, systemsErr, selectedSystems.length === 0 ? "quote.err_systems_min" : null, "Please select at least one solution.");
        setFieldError(nameInput, nameErr, nameRes.errorKey, "Please enter a valid full name.");
        setFieldError(phoneInput, phoneErr, phoneRes.errorKey, "Please enter a valid phone number.");

        if (selectedSystems.length === 0) {
            document.getElementById("config-step-3")?.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }
        if (!nameRes.valid) {
            nameInput?.focus();
            return;
        }
        if (!phoneRes.valid) {
            phoneInput?.focus();
            return;
        }

        const propCard = getCheckedLabel(propTypeGroup);
        const stateCard = getCheckedLabel(propStateGroup);
        const areaCard = getCheckedLabel(areaGroup);
        const budgetCard = getCheckedLabel(budgetGroup);

        const requestId = generateRequestId();
        const submissionDate = formatSubmissionDate();
        const qrSource = getQrSource();

        const projectType = propCard?.getAttribute("data-value") || propCard?.getAttribute("data-value-en") || "شقة سكنية";
        const projectStage = stateCard?.getAttribute("data-value") || stateCard?.getAttribute("data-value-en") || "ساكن حالياً";
        const projectArea = areaCard?.getAttribute("data-value") || areaCard?.getAttribute("data-value-en") || "150 – 300 م²";
        const selectedPackage = budgetCard?.getAttribute("data-value") || budgetCard?.getAttribute("data-value-en") || "Smart Comfort";
        const solutionsList = selectedSystems
            .map((card) => `• ${card.getAttribute("data-system") || card.getAttribute("data-system-en")}`)
            .join("\n");
        const customerNotes = notesInput?.value.trim() || "لا توجد ملاحظات إضافية";

        // Template 1: Internal New Project Request (sent via WhatsApp)
        const internalLeadMessage = `SMARTIFY
NEW PROJECT REQUEST

طلب مشروع جديد | ${requestId}

استلمنا طلب جديد من خلال Smartify QR Experience.

CUSTOMER
الاسم: ${nameRes.value}
رقم التواصل: ${phoneRes.normalized}

PROJECT
نوع المشروع: ${projectType}
حالة المكان: ${projectStage}
المساحة: ${projectArea}

REQUIREMENTS
${solutionsList}

الباقة: ${selectedPackage}

CUSTOMER NOTES
${customerNotes}

────────────────

SOURCE: ${qrSource}
RECEIVED: ${submissionDate}

STATUS: NEW LEAD

يرجى مراجعة متطلبات المشروع وتعيين مسؤول للمتابعة والتواصل مع العميل.

SMARTIFY
Smart Living, Simplified.`;

        // Template 2: Customer Confirmation Message (shown in modal)
        const customerConfirmationMessage = `SMARTIFY
Smart Living, Simplified.

أهلًا ${nameRes.value}،

شكرًا لاختيارك Smartify.

تم استلام تفاصيل مشروعك بنجاح، وبدأنا مراجعة احتياجاتك لتحديد الحلول الذكية الأنسب لمساحتك.

طلبك المسجل لدينا

${projectType}
${projectArea}
${solutionsList}

رقم الطلب: ${requestId}

────────────────

What's Next?

سيقوم فريق Smartify بمراجعة اختياراتك والتواصل معك لمناقشة التفاصيل وتحديد الخطوة المناسبة لمشروعك.

ولو عندك أي تفاصيل إضافية تحب تشاركها معنا، يمكنك الرد مباشرة على هذه الرسالة.

نسعد بأن تكون Smartify جزءًا من مشروعك.

Your Space. Smarter. Your Life. Simpler.

SMARTIFY
Intelligent Solutions Integrator.`;

        lastConfirmationText = customerConfirmationMessage;
        const targetNumber = window.SMARTIFY_CONFIG?.whatsapp || "201275795478";
        lastWaUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(internalLeadMessage)}`;

        // Open WhatsApp with Template 1
        window.open(lastWaUrl, "_blank", "noopener,noreferrer");

        // Show Confirmation Modal with Template 2
        if (modal && modalMsgBox) {
            modalMsgBox.textContent = customerConfirmationMessage;
            modal.classList.add("open");
            modal.setAttribute("aria-hidden", "false");
            modalCloseBtn?.focus();
        }
    };

    // Re-sync live summary on language toggle (deduplicated across SPA loads)
    if (window._smartifyQuoteLangHandler) {
        window.removeEventListener("languageChanged", window._smartifyQuoteLangHandler);
    }
    window._smartifyQuoteLangHandler = updateLiveSummary;
    window.addEventListener("languageChanged", window._smartifyQuoteLangHandler);

    // Initial render
    syncSelectionStyles();
    updateLiveSummary();
    updateProgress(1);
};
