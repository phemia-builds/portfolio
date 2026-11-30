/* Euphemia Chikungulu — site behaviour (no dependencies) */
(function () {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme ---------- */
    const themeBtn = document.querySelector('.theme-toggle');
    if (themeBtn) {
        const current = () => root.dataset.theme === 'dark' ? 'dark' : 'light';
        const sync = () => themeBtn.setAttribute('aria-label',
            current() === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
        sync();
        themeBtn.addEventListener('click', () => {
            const next = current() === 'light' ? 'dark' : 'light';
            root.dataset.theme = next;
            try { localStorage.setItem('ec-theme', next); } catch (e) { }
            sync();
        });
    }

    /* ---------- Header + mobile menu ---------- */
    const header = document.querySelector('.site-header');
    const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const menuBtn = document.querySelector('.menu-btn');
    const links = document.querySelector('.nav-links');
    if (menuBtn && links) {
        menuBtn.addEventListener('click', () => {
            const open = links.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(open));
        });
        links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            links.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
        }));
    }

    /* ---------- Footer year ---------- */
    document.querySelectorAll('[data-current-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

    /* ---------- Hero headline rotator ---------- */
    const swap = document.querySelector('.cover-lead h1 .swap, .hero h1 .swap');
    const dots = document.querySelectorAll('.rotator .dot');
    const pauseBtn = document.querySelector('.rotator .pause');
    if (swap && dots.length) {
        const lines = Array.from(dots).map(d => d.dataset.line);
        let i = 0, timer = null, paused = reduceMotion;

        const show = (n) => {
            i = n;
            dots.forEach((d, k) => { d.classList.toggle('on', k === n); d.setAttribute('aria-current', k === n ? 'true' : 'false'); });
            swap.classList.add('out');
            setTimeout(() => { swap.textContent = lines[n]; swap.classList.remove('out'); }, reduceMotion ? 0 : 320);
        };
        const start = () => { stop(); if (!paused) timer = setInterval(() => show((i + 1) % lines.length), 4200); };
        const stop = () => { clearInterval(timer); timer = null; };

        dots.forEach((d, k) => d.addEventListener('click', () => { show(k); start(); }));
        if (pauseBtn) {
            pauseBtn.textContent = paused ? 'Play' : 'Pause';
            pauseBtn.addEventListener('click', () => {
                paused = !paused;
                pauseBtn.textContent = paused ? 'Play' : 'Pause';
                paused ? stop() : start();
            });
        }
        start();
    }

    /* ---------- "Here as" audience switch ---------- */
    const lede = document.querySelector('.hero-lede');
    const audienceBtns = document.querySelectorAll('.audience button');
    if (lede && audienceBtns.length) {
        audienceBtns.forEach(btn => btn.addEventListener('click', () => {
            audienceBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            lede.style.opacity = 0;
            setTimeout(() => { lede.textContent = btn.dataset.copy; lede.style.opacity = 1; }, 180);
            const cta = document.querySelector('[data-audience-cta]');
            if (cta && btn.dataset.cta) cta.textContent = btn.dataset.cta;
        }));
        lede.style.transition = 'opacity .25s ease';
    }

    /* ---------- Journey bars ---------- */
    const bars = document.querySelectorAll('.bar');
    const readout = document.querySelector('.journey-readout');
    if (bars.length && readout) {
        const pick = (bar) => {
            bars.forEach(b => b.setAttribute('aria-pressed', String(b === bar)));
            readout.innerHTML = '';
            const top = document.createElement('div');
            const yr = document.createElement('span'); yr.className = 'yr'; yr.textContent = bar.dataset.year;
            const role = document.createElement('span'); role.className = 'role'; role.textContent = bar.dataset.role;
            top.append(yr, role);
            const p = document.createElement('p'); p.textContent = bar.dataset.note;
            readout.append(top, p);
        };
        bars.forEach(b => b.addEventListener('click', () => pick(b)));
        const initial = document.querySelector('.bar[aria-pressed="true"]') || bars[bars.length - 1];
        pick(initial);
    }

    /* ---------- Project filters ---------- */
    const chips = document.querySelectorAll('.chip[data-filter]');
    if (chips.length) {
        chips.forEach(chip => chip.addEventListener('click', () => {
            chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
            const f = chip.dataset.filter;
            document.querySelectorAll('.project').forEach(p => {
                p.classList.toggle('is-hidden', f !== 'all' && !p.dataset.cat.split(' ').includes(f));
            });
        }));
    }

    /* ---------- Reveal on scroll ---------- */
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('in'));
    }
})();
