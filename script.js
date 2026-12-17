document.addEventListener('DOMContentLoaded', () => {
    const footerYear = document.getElementById('footerYear');
    if (footerYear) footerYear.textContent = new Date().getFullYear();

    const notFoundPath = document.getElementById('notFoundPath');
    if (notFoundPath) {
        const requestedFrom = new URLSearchParams(window.location.search).get('from');
        const requested = requestedFrom || (window.location.pathname + window.location.search);
        try {
            notFoundPath.textContent = decodeURIComponent(requested);
        } catch (error) {
            notFoundPath.textContent = requested;
        }
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion && 'IntersectionObserver' in window) {
        const revealTargets = document.querySelectorAll(
            '.editorial-subtitulo, .editorial-titulo, .editorial-tagline, ' +
            '.editorial-conteudo p, .editorial-conteudo h3, ' +
            '.catalogo-titulo, .catalogo-subtitulo, .card-title, .card-description, ' +
            '.encerramento-citacao blockquote, .encerramento-citacao p, ' +
            '.timeline-heading h2, .timeline-heading p, .timeline-item'
        );

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

        revealTargets.forEach((element, index) => {
            element.classList.add('motion-reveal');
            element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
            revealObserver.observe(element);
        });
    }

    const timeline = document.querySelector('.timeline-list');
    const timelineItems = timeline ? [...timeline.querySelectorAll('.timeline-item')] : [];

    if (timeline && timelineItems.length) {
        let timelineTicking = false;

        const updateTimelineProgress = () => {
            const guide = window.innerHeight * 0.42;
            const listRect = timeline.getBoundingClientRect();

            if (listRect.top > guide) {
                timelineItems.forEach(item => {
                    item.classList.remove('is-current', 'is-past');
                    item.removeAttribute('aria-current');
                });
                timeline.style.setProperty('--timeline-progress', '0px');
                timelineTicking = false;
                return;
            }

            let activeIndex = timelineItems.findIndex(item => item.getBoundingClientRect().bottom >= guide);
            if (activeIndex < 0) activeIndex = timelineItems.length - 1;

            timelineItems.forEach((item, index) => {
                item.classList.toggle('is-current', index === activeIndex);
                item.classList.toggle('is-past', index < activeIndex);
                if (index === activeIndex) item.setAttribute('aria-current', 'step');
                else item.removeAttribute('aria-current');
            });

            const activeItem = timelineItems[activeIndex];
            const activeRect = activeItem.getBoundingClientRect();
            const markerStyle = window.getComputedStyle(activeItem, '::before');
            const markerCenter = activeRect.top + parseFloat(markerStyle.top) + parseFloat(markerStyle.height) / 2;
            const lineStart = parseFloat(window.getComputedStyle(timeline).fontSize) * 0.7;
            const progress = Math.max(0, markerCenter - listRect.top - lineStart);
            timeline.style.setProperty('--timeline-progress', `${progress}px`);
            timelineTicking = false;
        };

        const requestTimelineUpdate = () => {
            if (timelineTicking) return;
            timelineTicking = true;
            window.requestAnimationFrame(updateTimelineProgress);
        };

        window.addEventListener('scroll', requestTimelineUpdate, { passive: true });
        window.addEventListener('resize', requestTimelineUpdate);
        updateTimelineProgress();
    }

    const siteHeader = document.querySelector('.corpus-header');

    if (siteHeader) {
        let scrollTicking = false;
        const updateHeaderOnScroll = () => {
            const currentScrollY = window.scrollY;
            siteHeader.classList.toggle('is-scrolled', currentScrollY > 24);
            scrollTicking = false;
        };

        window.addEventListener('scroll', () => {
            if (scrollTicking) return;
            scrollTicking = true;
            window.requestAnimationFrame(updateHeaderOnScroll);
        }, { passive: true });

        updateHeaderOnScroll();
    }

    const menuToggle = document.getElementById('menuToggle');
    const menuClose = document.getElementById('menuClose');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const drawerBackdrop = document.getElementById('drawerBackdrop');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (!menuToggle || !menuClose || !mobileDrawer || !drawerBackdrop) return;

    function openMenu() {
        mobileDrawer.classList.add('open');
        drawerBackdrop.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileDrawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
        mobileDrawer.classList.remove('open');
        drawerBackdrop.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    if (menuToggle) menuToggle.addEventListener('click', openMenu);
    if (menuClose) menuClose.addEventListener('click', closeMenu);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeMenu);

    drawerLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer?.classList.contains('open')) {
            closeMenu();
        }
    });
});
