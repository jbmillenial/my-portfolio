// ========================================
// THEME TOGGLE (LIGHT / DARK MODE)
// ========================================

(function initTheme() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById("theme-toggle");
    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");

    function getCurrentTheme() {
        return root.getAttribute("data-theme") === "light" ? "light" : "dark";
    }

    function applyTheme(theme, persist) {
        root.setAttribute("data-theme", theme);

        if (persist) {
            try {
                localStorage.setItem("theme", theme);
            } catch (e) {}
        }

        if (toggleBtn) {
            const nextTheme = theme === "dark" ? "light" : "dark";
            toggleBtn.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
            toggleBtn.setAttribute("title", `Switch to ${nextTheme} mode`);
            toggleBtn.setAttribute("aria-pressed", String(theme === "light"));
        }
    }

    // Sync initial button attributes with the theme set in <head>
    applyTheme(getCurrentTheme(), false);

    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
            applyTheme(nextTheme, true);
        });
    }

    // Follow OS theme changes if user hasn't explicitly chosen a theme
    const handleSystemChange = (event) => {
        try {
            if (!localStorage.getItem("theme")) {
                applyTheme(event.matches ? "light" : "dark", false);
            }
        } catch (e) {
            applyTheme(event.matches ? "light" : "dark", false);
        }
    };

    if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener("change", handleSystemChange);
    } else if (mediaQuery.addListener) {
        mediaQuery.addListener(handleSystemChange);
    }
})();


// ========================================
// MOBILE NAVIGATION DRAWER
// ========================================

(function initMobileMenu() {
    const header = document.querySelector(".site-header");
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-nav");
    if (!toggleBtn || !drawer) return;

    function setOpen(isOpen) {
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        toggleBtn.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
        drawer.hidden = !isOpen;
    }

    toggleBtn.addEventListener("click", () => {
        const isCurrentlyOpen = toggleBtn.getAttribute("aria-expanded") === "true";
        setOpen(!isCurrentlyOpen);
    });

    drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("click", (event) => {
        if (!drawer.hidden && header && !header.contains(event.target)) {
            setOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !drawer.hidden) {
            setOpen(false);
            toggleBtn.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && !drawer.hidden) {
            setOpen(false);
        }
    });
})();


// ========================================
// PROJECT DETAIL MODAL
// ========================================

(function initProjectModal() {
    const PROJECT_DATA = {
        azure: {
            index: "01",
            category: "AZURE CLOUD INFRASTRUCTURE",
            title: "Azure Infrastructure Lab",
            summary:
                "Designed and deployed a segmented, enterprise-style Microsoft Azure environment to validate core cloud administration, hybrid networking, and least-privilege identity workflows aligned with AZ-104 standards.",
            highlights: [
                "Provisioned hub-and-spoke Virtual Networks (VNets) with subnet segmentation, Network Security Groups (NSGs), and controlled inbound/outbound rules.",
                "Deployed Windows Server and Linux Virtual Machines with managed disks, availability configurations, and automated backup policies.",
                "Configured Azure Storage accounts with role-based access control (RBAC), private access patterns, and lifecycle retention rules.",
                "Implemented Microsoft Entra ID (Azure AD) groups, custom RBAC assignments, and basic monitoring alerts for resource health."
            ],
            outcome:
                "Established a repeatable cloud lab blueprint demonstrating secure network isolation, identity governance, and operational resilience in Azure.",
            stack: [
                "Microsoft Azure",
                "Virtual Networks & NSGs",
                "Entra ID & RBAC",
                "Azure VMs",
                "Azure Storage",
                "Backup & Monitoring"
            ],
            url: "https://github.com/jbmillenial"
        },
        networking: {
            index: "02",
            category: "ENTERPRISE NETWORKING",
            title: "Enterprise Network Design",
            summary:
                "Built a multi-segment enterprise network lab integrating routing, core directory/network services, VPN remote access, perimeter firewall enforcement, and packet-level traffic verification.",
            highlights: [
                "Architected segmented subnets separating user workstations, servers, and management interfaces with inter-VLAN routing and firewall rules.",
                "Configured authoritative internal DNS and DHCP scopes alongside Active Directory services for automated endpoint provisioning.",
                "Implemented pfSense / firewall policies and encrypted VPN tunnels for secure remote administrative access.",
                "Captured and inspected network flows in Wireshark to validate DNS resolution, routing paths, and firewall drops."
            ],
            outcome:
                "Verified end-to-end connectivity, cleaner broadcast isolation, and faster root-cause diagnostics across realistic enterprise failure scenarios.",
            stack: [
                "TCP/IP & Routing",
                "DNS / DHCP",
                "pfSense & Firewalls",
                "VPN",
                "Wireshark",
                "Virtualization Lab"
            ],
            url: "https://github.com/jbmillenial"
        },
        security: {
            index: "03",
            category: "SECURITY OPERATIONS",
            title: "SOC Monitoring Lab",
            summary:
                "Constructed a hands-on Security Operations Center (SOC) home lab centered on centralized SIEM ingestion, endpoint hardening, anomaly detection, and structured incident triage.",
            highlights: [
                "Configured Splunk SIEM with Universal Forwarders collecting Windows Event Logs, Sysmon telemetry, and Linux authentication logs.",
                "Created search queries and detection alerts targeting brute-force attempts, privilege escalation events, and suspicious PowerShell activity.",
                "Applied baseline endpoint hardening controls across Windows and Linux hosts, restricting unnecessary services and administrative privileges.",
                "Documented repeatable alert triage and incident response playbooks from initial detection through containment and reporting."
            ],
            outcome:
                "Improved visibility across simulated attack telemetry and built practical detection engineering and SOC investigation muscle memory.",
            stack: [
                "Splunk (SIEM)",
                "Windows Event & Sysmon Logs",
                "Linux Hardening",
                "Endpoint Protection",
                "Log Analysis",
                "Incident Response"
            ],
            url: "https://github.com/jbmillenial"
        }
    };

    const backdrop = document.getElementById("project-modal");
    const closeBtn = document.getElementById("modal-close");
    const triggers = document.querySelectorAll(".project-trigger[data-project]");
    if (!backdrop || !closeBtn || !triggers.length) return;

    const indexEl = document.getElementById("modal-index");
    const categoryEl = document.getElementById("modal-category");
    const titleEl = document.getElementById("modal-title");
    const summaryEl = document.getElementById("modal-summary");
    const highlightsEl = document.getElementById("modal-highlights");
    const outcomeEl = document.getElementById("modal-outcome");
    const stackEl = document.getElementById("modal-stack");
    const primaryLinkEl = document.getElementById("modal-primary-link");

    let lastFocusedEl = null;

    function openModal(projectKey) {
        const data = PROJECT_DATA[projectKey];
        if (!data) return;

        lastFocusedEl = document.activeElement;

        indexEl.textContent = data.index;
        categoryEl.textContent = data.category;
        titleEl.textContent = data.title;
        summaryEl.textContent = data.summary;
        outcomeEl.textContent = data.outcome;
        primaryLinkEl.href = data.url;

        highlightsEl.textContent = "";
        data.highlights.forEach((text) => {
            const li = document.createElement("li");
            li.textContent = text;
            highlightsEl.appendChild(li);
        });

        stackEl.textContent = "";
        data.stack.forEach((tag) => {
            const span = document.createElement("span");
            span.textContent = tag;
            stackEl.appendChild(span);
        });

        backdrop.hidden = false;
        document.body.classList.add("modal-open");
        closeBtn.focus();
    }

    function closeModal() {
        if (backdrop.hidden) return;
        backdrop.hidden = true;
        document.body.classList.remove("modal-open");
        if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
            lastFocusedEl.focus();
        }
    }

    triggers.forEach((btn) => {
        btn.addEventListener("click", () => openModal(btn.dataset.project));
    });

    closeBtn.addEventListener("click", closeModal);

    backdrop.addEventListener("click", (event) => {
        if (event.target === backdrop) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !backdrop.hidden) {
            closeModal();
        }
    });
})();


// ========================================
// COPY EMAIL ACTION
// ========================================

(function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email-btn");
    const copyLabel = document.getElementById("copy-email-label");
    const copyFeedback = document.getElementById("copy-feedback");
    if (!copyBtn || !copyLabel) return;

    const email = copyBtn.dataset.email || "mathdominion@gmail.com";
    let resetTimer = null;

    function showCopied() {
        copyBtn.classList.add("is-copied");
        copyLabel.textContent = "Email copied ✓";
        if (copyFeedback) {
            copyFeedback.textContent = `${email} — copied to clipboard`;
        }

        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
            copyBtn.classList.remove("is-copied");
            copyLabel.textContent = "Copy email";
            if (copyFeedback) {
                copyFeedback.textContent = email;
            }
        }, 2500);
    }

    function fallbackCopy(text) {
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
            if (document.execCommand("copy")) {
                showCopied();
            }
        } catch (e) {}
        document.body.removeChild(tempInput);
    }

    copyBtn.addEventListener("click", () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard
                .writeText(email)
                .then(showCopied)
                .catch(() => fallbackCopy(email));
        } else {
            fallbackCopy(email);
        }
    });
})();


// ========================================
// ACTIVE NAVIGATION SCROLL SPY
// ========================================

(function initActiveNav() {
    const navLinks = Array.from(
        document.querySelectorAll('.nav-links a[href^="#"], #mobile-nav a[href^="#"]')
    );
    if (!navLinks.length) return;

    const sectionIds = Array.from(
        new Set(navLinks.map((link) => link.getAttribute("href").slice(1)))
    );
    const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    function setActive(activeId) {
        navLinks.forEach((link) => {
            const isMatch = Boolean(activeId) && link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("is-active", isMatch);
            if (isMatch) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    let ticking = false;

    function updateActiveSection() {
        ticking = false;
        const triggerOffset = Math.min(window.innerHeight * 0.35, 280);
        const atBottom =
            window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

        if (atBottom && sections.length) {
            setActive(sections[sections.length - 1].id);
            return;
        }

        let currentId = null;
        sections.forEach((section) => {
            if (section.getBoundingClientRect().top <= triggerOffset) {
                currentId = section.id;
            }
        });

        setActive(currentId);
    }

    function onScroll() {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateActiveSection);
        }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateActiveSection();
})();


// ========================================
// LIVE HASHNODE BLOG FEED (VIA PUBLIC RSS)
// ========================================

(function initHashnodeFeed() {
    const container = document.getElementById("hashnode-posts");
    if (!container) return;

    const RSS_URL = "https://mathewjoseph.hashnode.dev/rss.xml";
    const API_URL = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}`;

    const FALLBACK_POSTS = [
        {
            title: "Cloud Computing Explained Without the Buzzwords",
            brief: "Understanding cloud infrastructure, service models and why businesses are adopting the cloud.",
            url: "https://mathewjoseph.hashnode.dev/cloud-computing-explained-without-the-buzzwords",
            publishedAt: "2026-12-03T11:17:19Z"
        },
        {
            title: "From Studying Security to Building Secure Systems",
            brief: "For the past year, most of my learning has been centered on cybersecurity; understanding threats, defensive strategies, and how systems fail.",
            url: "https://mathewjoseph.hashnode.dev/from-studying-security-to-building-secure-systems",
            publishedAt: "2026-01-16T10:13:18Z"
        },
        {
            title: "What I Learned in My First Year in Cybersecurity",
            brief: "Finding focus, tuning out the noise, and actually making progress during my first year learning and working in cybersecurity.",
            url: "https://mathewjoseph.hashnode.dev/what-i-learned-in-my-first-year-in-cybersecurity",
            publishedAt: "2025-07-24T15:23:38Z"
        }
    ];

    function refreshTriggers() {
        if (typeof ScrollTrigger !== "undefined") {
            ScrollTrigger.refresh();
        }
    }

    function stripHtml(htmlString) {
        if (!htmlString) return "";
        const doc = new DOMParser().parseFromString(htmlString, "text/html");
        return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
    }

    function formatDate(dateString) {
        try {
            const normalized = dateString.includes("T")
                ? dateString
                : dateString.replace(" ", "T") + "Z";
            return new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            })
                .format(new Date(normalized))
                .toUpperCase();
        } catch (e) {
            return "";
        }
    }

    function renderPosts(posts) {
        container.textContent = "";

        posts.slice(0, 3).forEach((post, index) => {
            const card = document.createElement("a");
            card.className = "post-card";
            card.href = post.url || "https://mathewjoseph.hashnode.dev";
            card.target = "_blank";
            card.rel = "noopener noreferrer";

            const meta = document.createElement("div");
            meta.className = "post-meta";

            const indexSpan = document.createElement("span");
            indexSpan.textContent = String(index + 1).padStart(2, "0");

            const dateSpan = document.createElement("span");
            dateSpan.textContent = formatDate(post.publishedAt);

            meta.appendChild(indexSpan);
            meta.appendChild(dateSpan);

            const title = document.createElement("h3");
            title.textContent = post.title;

            const brief = document.createElement("p");
            brief.className = "post-brief";
            brief.textContent = post.brief || "";

            const readMore = document.createElement("span");
            readMore.className = "post-read";
            readMore.textContent = "Read article ↗";

            card.appendChild(meta);
            card.appendChild(title);
            card.appendChild(brief);
            card.appendChild(readMore);
            container.appendChild(card);
        });

        refreshTriggers();
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 8000) : null;

    fetch(API_URL, { signal: controller ? controller.signal : undefined })
        .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then((payload) => {
            const items = Array.isArray(payload?.items) ? payload.items : [];
            if (!items.length) {
                renderPosts(FALLBACK_POSTS);
                return;
            }

            const posts = items.slice(0, 3).map((item) => ({
                title: item.title || "",
                brief: stripHtml(item.description || item.content || ""),
                url: item.link || "https://mathewjoseph.hashnode.dev",
                publishedAt: item.pubDate || ""
            }));

            renderPosts(posts);
        })
        .catch(() => {
            renderPosts(FALLBACK_POSTS);
        })
        .finally(() => {
            if (timeoutId) clearTimeout(timeoutId);
        });
})();


// ========================================
// INTERACTIVE SKILL FILTERING
// ========================================

(function initSkillFilter() {
    const chips = Array.from(document.querySelectorAll(".skill-chip[data-skill]"));
    const expItems = Array.from(document.querySelectorAll(".exp-item[data-skills]"));
    const projectCards = Array.from(document.querySelectorAll(".project-card[data-skills]"));
    const filterBar = document.getElementById("skill-filter-bar");
    const filterStatus = document.getElementById("skill-filter-status");
    const clearBtn = document.getElementById("skill-filter-clear");
    const jumpExp = document.getElementById("filter-jump-exp");
    const jumpProj = document.getElementById("filter-jump-proj");

    if (!chips.length) return;

    let activeSkill = null;

    function applyFilter(skill, label) {
        activeSkill = skill;

        chips.forEach((chip) => {
            const isMatch = Boolean(skill) && chip.dataset.skill === skill;
            chip.classList.toggle("is-active", isMatch);
            chip.setAttribute("aria-pressed", String(isMatch));
        });

        let matchingRoles = 0;
        expItems.forEach((item) => {
            const skills = (item.dataset.skills || "").split(",");
            const matches = !skill || skills.includes(skill);
            item.classList.toggle("is-dimmed", Boolean(skill) && !matches);
            item.classList.toggle("is-highlighted", Boolean(skill) && matches);
            if (skill && matches) matchingRoles++;
        });

        let matchingProjects = 0;
        projectCards.forEach((card) => {
            const skills = (card.dataset.skills || "").split(",");
            const matches = !skill || skills.includes(skill);
            card.classList.toggle("is-dimmed", Boolean(skill) && !matches);
            card.classList.toggle("is-highlighted", Boolean(skill) && matches);
            if (skill && matches) matchingProjects++;
        });

        if (filterBar && filterStatus) {
            if (!skill) {
                filterBar.hidden = true;
                filterStatus.textContent = "";
            } else {
                const roleWord = matchingRoles === 1 ? "role" : "roles";
                const projectWord = matchingProjects === 1 ? "project" : "projects";
                filterStatus.textContent = `${label.toUpperCase()} — ${matchingRoles} ${roleWord}, ${matchingProjects} ${projectWord}`;
                if (jumpExp) jumpExp.hidden = matchingRoles === 0;
                if (jumpProj) jumpProj.hidden = matchingProjects === 0;
                filterBar.hidden = false;
            }
        }
    }

    chips.forEach((chip) => {
        chip.setAttribute("aria-pressed", "false");
        chip.addEventListener("click", () => {
            const skill = chip.dataset.skill;
            if (activeSkill === skill) {
                applyFilter(null, "");
            } else {
                applyFilter(skill, chip.textContent.trim());
            }
        });
    });

    if (clearBtn) {
        clearBtn.addEventListener("click", () => applyFilter(null, ""));
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && activeSkill) {
            applyFilter(null, "");
        }
    });
})();


// ========================================
// GSAP MOTION ANIMATIONS (CDN-GUARDED)
// ========================================

(function initAnimations() {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {

    // HERO ANIMATION
    const heroTimeline = gsap.timeline({
        defaults: {
            ease: "power4.out"
        }
    });

    heroTimeline
        .from(".hero-label", {
            opacity: 0,
            y: 30,
            duration: 1
        })
        .from(".hero h1", {
            opacity: 0,
            y: 100,
            duration: 1.2
        }, "-=0.6")
        .from(".hero-description", {
            opacity: 0,
            y: 30,
            duration: 0.8
        }, "-=0.7")
        .from(".hero-actions", {
            opacity: 0,
            y: 25,
            duration: 0.7
        }, "-=0.5")
        .from(".hero-scroll", {
            opacity: 0,
            x: 30,
            duration: 0.8
        }, "-=0.4");


    // NAVIGATION
    gsap.from(".site-header", {
        y: -100,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    });


    // SECTION LABELS
    gsap.utils.toArray(".section-label").forEach((label) => {
        gsap.from(label, {
            scrollTrigger: {
                trigger: label,
                start: "top 85%",
                toggleActions: "play none none none"
            },
            opacity: 0,
            x: -40,
            duration: 0.8,
            ease: "power3.out"
        });
    });


    // ABOUT ANIMATION
    gsap.from(".about-content h2", {
        scrollTrigger: {
            trigger: ".about-content",
            start: "top 75%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 60,
        duration: 1,
        ease: "power3.out"
    });

    gsap.from(".about-text", {
        scrollTrigger: {
            trigger: ".about-text",
            start: "top 75%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 40,
        duration: 1,
        delay: 0.15,
        ease: "power3.out"
    });


    // EXPERIENCE ANIMATION
    gsap.from(".exp-item", {
        scrollTrigger: {
            trigger: ".experience-list",
            start: "top 80%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 45,
        duration: 0.85,
        stagger: 0.18,
        ease: "power3.out",
        clearProps: "opacity,transform"
    });


    // CERTIFICATIONS ANIMATION
    gsap.from(".cert-card", {
        scrollTrigger: {
            trigger: ".certs-grid",
            start: "top 80%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 50,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform"
    });


    // STACK ANIMATION
    gsap.from(".stack-category", {
        scrollTrigger: {
            trigger: ".stack-grid",
            start: "top 80%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 50,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out"
    });


    // PROJECT ANIMATION
    gsap.from(".project-card", {
        scrollTrigger: {
            trigger: ".projects-grid",
            start: "top 80%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 70,
        duration: 0.9,
        stagger: 0.15,
        ease: "power3.out",
        clearProps: "opacity,transform"
    });


    // CONTACT ANIMATION
    gsap.from(".contact-content", {
        scrollTrigger: {
            trigger: ".contact-content",
            start: "top 80%",
            toggleActions: "play none none none"
        },
        opacity: 0,
        y: 60,
        duration: 1,
        ease: "power3.out"
    });

    });
})();
