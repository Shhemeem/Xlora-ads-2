/* ==========================================================================
   XLORA ADS - UNIFIED NAVIGATION, COMMAND PALETTE, PARTICLES & INTERACTIONS
   ========================================================================== */
(() => {
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isHomePage = /(^|\/)(index\.html)?$/.test(window.location.pathname) || window.location.pathname === '/';

    /* ----------------------------------------------------------------------
       1. PAGE TRANSITION CURTAIN (Smooth inter-page navigation)
       ---------------------------------------------------------------------- */
    const transitionEl = document.createElement('div');
    transitionEl.className = 'page-transition';
    document.body.appendChild(transitionEl);

    window.addEventListener('pageshow', () => {
        transitionEl.classList.remove('active');
    });

    if (!prefersReducedMotion) {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href]');
            if (!link || link.hasAttribute('data-no-transition')) return;

            const href = link.getAttribute('href');
            if (
                !href ||
                href.startsWith('#') ||
                href.startsWith('mailto:') ||
                href.startsWith('tel:') ||
                link.target === '_blank' ||
                e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
            ) {
                return;
            }

            const targetUrl = new URL(link.href, window.location.href);
            if (targetUrl.origin !== window.location.origin) return;
            if (targetUrl.pathname === window.location.pathname && targetUrl.hash && targetUrl.search === window.location.search) return;

            e.preventDefault();
            transitionEl.classList.add('active');
            setTimeout(() => {
                window.location.href = link.href;
            }, 240);
        });
    }

    /* ----------------------------------------------------------------------
       2. SCROLL PROGRESS BAR & BACK-TO-TOP BUTTON
       ---------------------------------------------------------------------- */
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);

    const backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.type = 'button';
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(backToTop);

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    const header = document.querySelector('header.site-header') || document.querySelector('header');
    const navLinks = document.querySelector('.nav-links');

    const updateScrollUI = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

        progressBar.style.transform = `scaleX(${progress})`;
        backToTop.classList.toggle('visible', scrollTop > 400);

        if (header && (!navLinks || !navLinks.classList.contains('active'))) {
            header.classList.toggle('scrolled', scrollTop > 40);
        }
    };

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    /* ----------------------------------------------------------------------
       3. UNIFIED MOBILE MENU, SERVICES DROPDOWN & COMMAND PALETTE TRIGGER
       ---------------------------------------------------------------------- */
    const siteNav = document.querySelector('.site-nav');
    const hamburger = document.querySelector('.hamburger-btn') || document.querySelector('.hamburger');
    const dropdown = document.querySelector('.nav-dropdown');
    const dropdownTrigger = document.querySelector('.nav-dropdown-trigger');

    // Inject Quick Command Palette button into header
    let cmdTrigger = document.querySelector('.cmd-trigger');
    if (siteNav && !cmdTrigger) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'nav-actions';
        cmdTrigger = document.createElement('button');
        cmdTrigger.type = 'button';
        cmdTrigger.className = 'cmd-trigger';
        cmdTrigger.setAttribute('aria-label', 'Open quick navigation search');
        const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || '');
        cmdTrigger.innerHTML = `<i class="fas fa-search"></i><span class="cmd-label">Search</span><kbd>${isMac ? '⌘K' : 'Ctrl K'}</kbd>`;
        actionsWrap.appendChild(cmdTrigger);
        if (hamburger) {
            siteNav.insertBefore(actionsWrap, hamburger);
            actionsWrap.appendChild(hamburger);
        } else {
            siteNav.appendChild(actionsWrap);
        }
    }

    function setMenuOpen(open) {
        if (!navLinks || !hamburger) return;
        navLinks.classList.toggle('active', open);
        hamburger.classList.toggle('is-active', open);
        hamburger.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('menu-open-lock', open);
        if (header) header.classList.toggle('menu-open', open);
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isOpen = navLinks.classList.contains('active');
            setMenuOpen(!isOpen);
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('active')) {
                    setMenuOpen(false);
                }
            });
        });
    }

    if (dropdown && dropdownTrigger) {
        dropdownTrigger.addEventListener('click', (e) => {
            const isMobile = window.innerWidth <= 900;
            const targetHref = dropdownTrigger.getAttribute('data-href');

            if (isMobile || isTouchDevice) {
                e.preventDefault();
                const isOpen = dropdown.classList.toggle('open');
                dropdownTrigger.setAttribute('aria-expanded', String(isOpen));
            } else if (targetHref && !dropdown.classList.contains('open')) {
                if (targetHref.startsWith('#')) {
                    const sec = document.querySelector(targetHref);
                    if (sec) sec.scrollIntoView({ behavior: 'smooth' });
                } else {
                    window.location.href = targetHref;
                }
            } else {
                dropdown.classList.toggle('open');
            }
        });

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove('open');
                dropdownTrigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* ----------------------------------------------------------------------
       4. COMMAND PALETTE (Ctrl+K / Cmd+K / Search Button)
       ---------------------------------------------------------------------- */
    const paletteItems = [
        { group: 'Pages', title: 'Home', sub: 'Digital Evolution overview', icon: 'fa-home', href: isHomePage ? '#hero' : 'index.html', hint: 'Page' },
        { group: 'Pages', title: 'Selected Works', sub: 'Filterable portfolio showcase', icon: 'fa-layer-group', href: 'works.html', hint: 'Portfolio' },
        { group: 'Services', title: 'Brand Identity', sub: 'Logos, guidelines & strategy', icon: 'fa-fingerprint', href: 'services-branding.html', hint: 'Service 01' },
        { group: 'Services', title: 'Strategic Advertising', sub: 'Print, outdoor & digital campaigns', icon: 'fa-bullhorn', href: 'services-advertising.html', hint: 'Service 02' },
        { group: 'Services', title: 'Video Production', sub: 'Corporate films, reels & shoots', icon: 'fa-video', href: 'services-video-production.html', hint: 'Service 03' },
        { group: 'Services', title: 'Digital Marketing', sub: 'Social media, SEO & growth', icon: 'fa-chart-line', href: 'services-digital-marketing.html', hint: 'Service 04' },
        { group: 'Services', title: 'Printing & Gifting', sub: 'Large format & corporate mementos', icon: 'fa-gift', href: 'services-printing-gifting.html', hint: 'Service 05' },
        { group: 'Sections & Actions', title: 'About Agency', sub: 'Mission, vision & Kerala studio', icon: 'fa-building', href: isHomePage ? '#about' : 'index.html#about', hint: 'Section' },
        { group: 'Sections & Actions', title: 'Start a Project / Contact', sub: 'Send an inquiry to Xlora Ads', icon: 'fa-paper-plane', href: isHomePage ? '#contact' : 'index.html#contact', hint: 'Action' },
        { group: 'Sections & Actions', title: 'Chat on WhatsApp', sub: 'Direct message with our team', icon: 'fab fa-whatsapp', href: 'https://wa.link/032yev', external: true, hint: 'External' },
        { group: 'Sections & Actions', title: 'Email Xlora Ads', sub: 'xloraads@gmail.com', icon: 'fa-envelope', href: 'mailto:xloraads@gmail.com', external: true, hint: 'Mail' }
    ];

    const cmdOverlay = document.createElement('div');
    cmdOverlay.className = 'cmd-overlay';
    cmdOverlay.setAttribute('role', 'dialog');
    cmdOverlay.setAttribute('aria-modal', 'true');
    cmdOverlay.setAttribute('aria-label', 'Quick Navigation');
    cmdOverlay.innerHTML = `
        <div class="cmd-modal">
            <div class="cmd-input-wrap">
                <i class="fas fa-search"></i>
                <input type="text" class="cmd-input" placeholder="Search pages, services, or actions..." aria-label="Search navigation">
                <button type="button" class="cmd-esc">ESC</button>
            </div>
            <div class="cmd-list"></div>
        </div>
    `;
    document.body.appendChild(cmdOverlay);

    const cmdInput = cmdOverlay.querySelector('.cmd-input');
    const cmdList = cmdOverlay.querySelector('.cmd-list');
    const cmdEsc = cmdOverlay.querySelector('.cmd-esc');
    let cmdSelectedIndex = 0;
    let currentFiltered = paletteItems;

    function renderPalette(query = '') {
        const q = query.trim().toLowerCase();
        currentFiltered = q
            ? paletteItems.filter(item =>
                item.title.toLowerCase().includes(q) ||
                item.sub.toLowerCase().includes(q) ||
                item.group.toLowerCase().includes(q)
            )
            : paletteItems;

        cmdSelectedIndex = 0;

        if (currentFiltered.length === 0) {
            cmdList.innerHTML = '<div class="cmd-empty">No matching pages or services found.</div>';
            return;
        }

        let html = '';
        let lastGroup = '';
        currentFiltered.forEach((item, idx) => {
            if (item.group !== lastGroup) {
                html += `<div class="cmd-group-label">${item.group}</div>`;
                lastGroup = item.group;
            }
            const iconClass = item.icon.startsWith('fab ') ? item.icon : `fas ${item.icon}`;
            html += `
                <button type="button" class="cmd-item${idx === 0 ? ' selected' : ''}" data-cmd-idx="${idx}">
                    <span class="cmd-item-left">
                        <span class="cmd-item-icon"><i class="${iconClass}"></i></span>
                        <span>
                            <span class="cmd-item-title">${item.title}</span>
                            <span class="cmd-item-sub">${item.sub}</span>
                        </span>
                    </span>
                    <span class="cmd-item-hint">${item.hint}</span>
                </button>
            `;
        });
        cmdList.innerHTML = html;
    }

    function executePaletteItem(item) {
        if (!item) return;
        closePalette();
        if (item.external) {
            window.open(item.href, '_blank', 'noopener,noreferrer');
        } else if (item.href.startsWith('#')) {
            const target = document.querySelector(item.href);
            if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        } else {
            window.location.href = item.href;
        }
    }

    function openPalette() {
        setMenuOpen(false);
        renderPalette('');
        cmdOverlay.classList.add('open');
        document.body.classList.add('menu-open-lock');
        setTimeout(() => cmdInput.focus(), 40);
    }

    function closePalette() {
        cmdOverlay.classList.remove('open');
        document.body.classList.remove('menu-open-lock');
        cmdInput.value = '';
    }

    if (cmdTrigger) cmdTrigger.addEventListener('click', openPalette);
    cmdEsc.addEventListener('click', closePalette);
    cmdOverlay.addEventListener('click', (e) => {
        if (e.target === cmdOverlay) closePalette();
    });

    cmdInput.addEventListener('input', (e) => renderPalette(e.target.value));

    cmdList.addEventListener('click', (e) => {
        const btn = e.target.closest('.cmd-item');
        if (!btn) return;
        const idx = parseInt(btn.getAttribute('data-cmd-idx'), 10);
        executePaletteItem(currentFiltered[idx]);
    });

    cmdInput.addEventListener('keydown', (e) => {
        const items = cmdList.querySelectorAll('.cmd-item');
        if (!items.length) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex + 1) % items.length;
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex - 1 + items.length) % items.length;
        } else if (e.key === 'Enter') {
            e.preventDefault();
            executePaletteItem(currentFiltered[cmdSelectedIndex]);
            return;
        } else {
            return;
        }

        items.forEach((el, i) => el.classList.toggle('selected', i === cmdSelectedIndex));
        items[cmdSelectedIndex].scrollIntoView({ block: 'nearest' });
    });

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (cmdOverlay.classList.contains('open')) closePalette();
            else openPalette();
        } else if (e.key === 'Escape') {
            if (cmdOverlay.classList.contains('open')) closePalette();
            setMenuOpen(false);
            if (dropdown && dropdownTrigger) {
                dropdown.classList.remove('open');
                dropdownTrigger.setAttribute('aria-expanded', 'false');
            }
        }
    });

    /* ----------------------------------------------------------------------
       5. PROJECT / CAPABILITY LIGHTBOX MODAL CONTROLLER
       ---------------------------------------------------------------------- */
    const modalBackdrop = document.createElement('div');
    modalBackdrop.className = 'xlora-modal-backdrop';
    modalBackdrop.setAttribute('role', 'dialog');
    modalBackdrop.setAttribute('aria-modal', 'true');
    modalBackdrop.innerHTML = `
        <div class="xlora-modal">
            <button type="button" class="xlora-modal-close" aria-label="Close modal"><i class="fas fa-times"></i></button>
            <div class="xlora-modal-media"><img src="" alt=""></div>
            <div class="xlora-modal-body">
                <div>
                    <div class="xlora-modal-cat"></div>
                    <h2 class="xlora-modal-title"></h2>
                    <p class="xlora-modal-desc"></p>
                    <div class="xlora-modal-tags"></div>
                </div>
                <div class="xlora-modal-actions">
                    <a href="index.html#contact" class="btn btn-primary" style="padding: 12px 24px; font-size: 0.78rem;">Start Similar Project</a>
                    <div class="xlora-modal-nav">
                        <button type="button" class="modal-prev" aria-label="Previous project"><i class="fas fa-arrow-left"></i></button>
                        <button type="button" class="modal-next" aria-label="Next project"><i class="fas fa-arrow-right"></i></button>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modalBackdrop);

    const modalItems = Array.from(document.querySelectorAll('[data-modal-item]'));
    let activeModalIdx = 0;

    function populateModal(item) {
        if (!item) return;
        const img = modalBackdrop.querySelector('.xlora-modal-media img');
        const cat = modalBackdrop.querySelector('.xlora-modal-cat');
        const title = modalBackdrop.querySelector('.xlora-modal-title');
        const desc = modalBackdrop.querySelector('.xlora-modal-desc');
        const tagsWrap = modalBackdrop.querySelector('.xlora-modal-tags');
        const cta = modalBackdrop.querySelector('.xlora-modal-actions .btn-primary');

        img.src = item.getAttribute('data-img') || item.querySelector('img')?.src || '';
        img.alt = item.getAttribute('data-title') || 'Project Preview';
        cat.textContent = item.getAttribute('data-cat') || 'Project';
        title.textContent = item.getAttribute('data-title') || '';
        desc.textContent = item.getAttribute('data-desc') || '';

        const tags = (item.getAttribute('data-tags') || '').split(',').map(t => t.trim()).filter(Boolean);
        tagsWrap.innerHTML = tags.map(t => `<span class="xlora-modal-tag">${t}</span>`).join('');

        const serviceParam = item.getAttribute('data-service') || '';
        cta.href = serviceParam
            ? `${isHomePage ? '' : 'index.html'}?service=${encodeURIComponent(serviceParam)}#contact`
            : `${isHomePage ? '' : 'index.html'}#contact`;

        const navWrap = modalBackdrop.querySelector('.xlora-modal-nav');
        navWrap.style.display = modalItems.length > 1 ? 'flex' : 'none';
    }

    function openModalAt(idx) {
        if (!modalItems.length) return;
        activeModalIdx = (idx + modalItems.length) % modalItems.length;
        populateModal(modalItems[activeModalIdx]);
        modalBackdrop.classList.add('open');
        document.body.classList.add('menu-open-lock');
    }

    function closeModal() {
        modalBackdrop.classList.remove('open');
        document.body.classList.remove('menu-open-lock');
    }

    if (modalItems.length > 0) {
        modalItems.forEach((item, idx) => {
            item.style.cursor = 'pointer';
            item.setAttribute('tabindex', '0');
            item.addEventListener('click', (e) => {
                if (e.target.closest('a')) return;
                openModalAt(idx);
            });
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModalAt(idx);
                }
            });
        });

        modalBackdrop.querySelector('.xlora-modal-close').addEventListener('click', closeModal);
        modalBackdrop.addEventListener('click', (e) => {
            if (e.target === modalBackdrop) closeModal();
        });
        modalBackdrop.querySelector('.modal-prev').addEventListener('click', () => openModalAt(activeModalIdx - 1));
        modalBackdrop.querySelector('.modal-next').addEventListener('click', () => openModalAt(activeModalIdx + 1));

        document.addEventListener('keydown', (e) => {
            if (!modalBackdrop.classList.contains('open')) return;
            if (e.key === 'Escape') closeModal();
            if (e.key === 'ArrowLeft') openModalAt(activeModalIdx - 1);
            if (e.key === 'ArrowRight') openModalAt(activeModalIdx + 1);
        });
    }

    /* ----------------------------------------------------------------------
       6. ACTIVE SECTION HIGHLIGHTING & SECTION RAIL ON HOME PAGE
       ---------------------------------------------------------------------- */
    const sectionLinks = document.querySelectorAll('.site-header .nav-link[data-section]');
    const railDots = document.querySelectorAll('.section-rail .rail-dot[data-section]');
    const sectionIds = Array.from(new Set([
        ...Array.from(sectionLinks).map(l => l.getAttribute('data-section')),
        ...Array.from(railDots).map(r => r.getAttribute('data-section'))
    ]));

    if (sectionIds.length > 0) {
        const observedSections = sectionIds
            .map(id => ({ id, sec: document.getElementById(id) }))
            .filter(item => item.sec);

        const setActiveSection = (activeId) => {
            document.querySelectorAll('.site-header .nav-link, .site-header .nav-dropdown-trigger')
                .forEach(el => el.classList.toggle('active', el.getAttribute('data-section') === activeId));
            railDots.forEach(dot => dot.classList.toggle('active', dot.getAttribute('data-section') === activeId));
        };

        if (observedSections.length > 0) {
            const sectionObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) setActiveSection(entry.target.id);
                });
            }, { rootMargin: '-40% 0px -45% 0px' });

            observedSections.forEach(item => sectionObserver.observe(item.sec));

            window.addEventListener('scroll', () => {
                if (window.scrollY < 180) setActiveSection('hero');
            }, { passive: true });
        }
    }

    /* ----------------------------------------------------------------------
       7. ENHANCED CUSTOM CURSOR & CONTEXT LABELS (Desktop Fine Pointer Only)
       ---------------------------------------------------------------------- */
    const cursorDot = document.querySelector('[data-cursor-dot]');
    const cursorOutline = document.querySelector('[data-cursor-outline]');

    if (isFinePointer && !isTouchDevice && cursorDot && cursorOutline) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let outlineX = mouseX;
        let outlineY = mouseY;
        let cursorVisible = false;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!cursorVisible) {
                cursorVisible = true;
                document.body.classList.add('cursor-ready');
            }

            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
            document.body.style.setProperty('--x', `${mouseX}px`);
            document.body.style.setProperty('--y', `${mouseY}px`);
        }, { passive: true });

        const animateCursor = () => {
            outlineX += (mouseX - outlineX) * 0.18;
            outlineY += (mouseY - outlineY) * 0.18;
            cursorOutline.style.left = `${outlineX}px`;
            cursorOutline.style.top = `${outlineY}px`;
            requestAnimationFrame(animateCursor);
        };
        requestAnimationFrame(animateCursor);

        document.addEventListener('mousedown', () => cursorOutline.classList.add('cursor-pressed'));
        document.addEventListener('mouseup', () => cursorOutline.classList.remove('cursor-pressed'));

        const interactiveSelector = 'a, button, .tilt-card, .gallery-item, .video-card, .offer-item, .feature-card, .product-card, .switcher-card, input, textarea';
        document.addEventListener('mouseover', (e) => {
            const labelEl = e.target.closest('[data-cursor-text]');
            if (labelEl) {
                cursorOutline.setAttribute('data-label', labelEl.getAttribute('data-cursor-text'));
                cursorOutline.classList.add('cursor-label');
                cursorDot.style.opacity = '0';
                return;
            }
            if (e.target.closest(interactiveSelector)) {
                cursorOutline.classList.add('cursor-hover');
                cursorDot.classList.add('cursor-hover');
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.closest('[data-cursor-text]')) {
                cursorOutline.classList.remove('cursor-label');
                cursorOutline.removeAttribute('data-label');
                cursorDot.style.opacity = '';
            }
            if (e.target.closest(interactiveSelector)) {
                cursorOutline.classList.remove('cursor-hover');
                cursorDot.classList.remove('cursor-hover');
            }
        });
    }

    /* ----------------------------------------------------------------------
       8. AMBIENT PARTICLE CONSTELLATION CANVAS
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion) {
        const canvas = document.createElement('canvas');
        canvas.className = 'ambient-canvas';
        document.body.prepend(canvas);
        const ctx = canvas.getContext('2d');

        if (ctx) {
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#ff1f1f';
            let width = canvas.width = window.innerWidth;
            let height = canvas.height = window.innerHeight;
            let particles = [];
            let pointer = { x: -9999, y: -9999 };
            let rafId = null;

            const createParticles = () => {
                const count = width < 768 ? 18 : 38;
                particles = Array.from({ length: count }, () => ({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.38,
                    vy: (Math.random() - 0.5) * 0.38,
                    r: Math.random() * 1.6 + 0.7
                }));
            };

            const resize = () => {
                width = canvas.width = window.innerWidth;
                height = canvas.height = window.innerHeight;
                createParticles();
            };
            window.addEventListener('resize', resize, { passive: true });
            createParticles();

            if (!isTouchDevice) {
                window.addEventListener('mousemove', (e) => {
                    pointer.x = e.clientX;
                    pointer.y = e.clientY;
                }, { passive: true });
            }

            const tick = () => {
                ctx.clearRect(0, 0, width, height);
                for (let i = 0; i < particles.length; i++) {
                    const p = particles[i];
                    p.x += p.vx;
                    p.y += p.vy;

                    if (p.x < 0 || p.x > width) p.vx *= -1;
                    if (p.y < 0 || p.y > height) p.vy *= -1;

                    // Subtle attraction toward cursor
                    const dxp = pointer.x - p.x;
                    const dyp = pointer.y - p.y;
                    const distP = Math.hypot(dxp, dyp);
                    if (distP < 160 && distP > 1) {
                        p.x += (dxp / distP) * 0.25;
                        p.y += (dyp / distP) * 0.25;
                    }

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = i % 4 === 0 ? primaryColor : 'rgba(255, 255, 255, 0.38)';
                    ctx.fill();

                    for (let j = i + 1; j < particles.length; j++) {
                        const q = particles[j];
                        const dist = Math.hypot(p.x - q.x, p.y - q.y);
                        if (dist < 130) {
                            ctx.beginPath();
                            ctx.moveTo(p.x, p.y);
                            ctx.lineTo(q.x, q.y);
                            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 130) * 0.08})`;
                            ctx.lineWidth = 0.7;
                            ctx.stroke();
                        }
                    }
                }
                rafId = requestAnimationFrame(tick);
            };

            document.addEventListener('visibilitychange', () => {
                if (document.hidden && rafId) {
                    cancelAnimationFrame(rafId);
                    rafId = null;
                } else if (!document.hidden && !rafId) {
                    rafId = requestAnimationFrame(tick);
                }
            });

            rafId = requestAnimationFrame(tick);
        }
    }

    /* ----------------------------------------------------------------------
       9. SCROLL REVEAL OBSERVER (Up, Left, Right, Scale)
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale');
    if (revealEls.length > 0) {
        if ('IntersectionObserver' in window && !prefersReducedMotion) {
            const revealObserver = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

            revealEls.forEach(el => revealObserver.observe(el));
        } else {
            revealEls.forEach(el => el.classList.add('active'));
        }
    }

    /* ----------------------------------------------------------------------
       10. CARD SPOTLIGHT GLOW, 3D TILT, MAGNETIC BUTTONS & PARALLAX
       ---------------------------------------------------------------------- */
    if (!isTouchDevice && !prefersReducedMotion) {
        const glowCards = document.querySelectorAll('.card-glow, .tilt-card, .offer-item, .feature-card, .product-card, .switcher-card');
        glowCards.forEach(card => {
            card.classList.add('card-glow');
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--card-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--card-y', `${e.clientY - rect.top}px`);
            }, { passive: true });
        });

        const tiltCards = document.querySelectorAll('.tilt-card, .offer-item, .product-card');
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -7;
                const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 7;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });

        const magneticEls = document.querySelectorAll('.btn, .social-row a, .nav-cta');
        magneticEls.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
                el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = '';
            });
        });

        const parallaxItems = document.querySelectorAll('[data-parallax]');
        if (parallaxItems.length > 0) {
            window.addEventListener('mousemove', (e) => {
                const nx = (e.clientX / window.innerWidth - 0.5) * 22;
                const ny = (e.clientY / window.innerHeight - 0.5) * 22;
                parallaxItems.forEach(item => {
                    const depth = parseFloat(item.getAttribute('data-parallax')) || 1;
                    item.style.transform = `translate3d(${nx * depth}px, ${ny * depth}px, 0)`;
                });
            }, { passive: true });
        }
    }

    /* ----------------------------------------------------------------------
       11. ANIMATED STAT COUNTERS
       ---------------------------------------------------------------------- */
    const counterEls = document.querySelectorAll('[data-count]');
    if (counterEls.length > 0 && !prefersReducedMotion) {
        const animateCounter = (el) => {
            const target = parseInt(el.getAttribute('data-count'), 10);
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 1400;
            const start = performance.now();

            const step = (now) => {
                const elapsed = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - elapsed, 3);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (elapsed < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };

        const countObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });

        counterEls.forEach(el => countObserver.observe(el));
    }
})();
