// ---- Light / dark mode toggle ----
        function syncThemeIcons() {
            const isLight = document.documentElement.classList.contains('light');
            document.querySelectorAll('.theme-icon-dark').forEach(el => el.classList.toggle('hidden', isLight));
            document.querySelectorAll('.theme-icon-light').forEach(el => el.classList.toggle('hidden', !isLight));
        }

        function toggleTheme() {
            const html = document.documentElement;
            const isLight = html.classList.toggle('light');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');
            syncThemeIcons();
        }

        // Initialize Lucide icons
        lucide.createIcons();
        syncThemeIcons();

        // ---- Circuit-board loader progress ----
        (function () {
            const loader = document.getElementById('loader');
            const bar = document.getElementById('loader-bar');
            const percentEl = document.getElementById('loader-percent');
            if (!loader) return;
            document.body.style.overflow = 'hidden';
            let progress = 0;
            const timer = setInterval(() => {
                progress += Math.random() * 12 + 4;
                if (progress >= 100) progress = 100;
                bar.style.width = progress + '%';
                percentEl.textContent = Math.floor(progress) + '%';
                if (progress >= 100) {
                    clearInterval(timer);
                    setTimeout(() => {
                        loader.classList.add('loader-hidden');
                        document.body.style.overflow = '';
                        setTimeout(() => loader.remove(), 700);
                    }, 350);
                }
            }, 180);
            // Safety net so a visitor is never stuck behind the loader
            setTimeout(() => {
                loader.classList.add('loader-hidden');
                document.body.style.overflow = '';
            }, 5000);
        })();

        // ---- Hero role rotator ----
        (function () {
            const roles = ['ECE Student', 'Web Developer', 'IoT Enthusiast'];
            const el = document.getElementById('role-rotator');
            if (!el) return;
            let i = 0;
            setInterval(() => {
                el.classList.add('role-swap');
                setTimeout(() => {
                    i = (i + 1) % roles.length;
                    el.textContent = roles[i];
                    el.classList.remove('role-swap');
                }, 400);
            }, 2600);
        })();
        
        // Mobile menu toggle
        function toggleMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            menu.classList.toggle('translate-x-full');
        }
        
        // Scroll reveal animation
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.scroll-reveal').forEach((el) => {
            observer.observe(el);
        });
        
        // Smooth scroll for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Add active class to nav links on scroll
        window.addEventListener('scroll', () => {
            let current = '';
            const sections = document.querySelectorAll('section');
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                if (scrollY >= sectionTop - 200) {
                    current = section.getAttribute('id');
                }
            });
            
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('text-primary');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('text-primary');
                }
            });
        });

        // ---- Ambient background: animated circuit/constellation network ----
        (function () {
            const canvas = document.getElementById('bg-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            let w, h, dpr, nodes = [];
            const LINK_DIST = 150;
            const SPEED = 0.35; // px/frame — a brisk, lively drift

            function getThemeColor(varName, fallback) {
                const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
                return raw ? raw.split(' ').join(', ') : fallback;
            }

            function resize() {
                dpr = Math.min(window.devicePixelRatio || 1, 1.5);
                w = window.innerWidth;
                h = window.innerHeight;
                canvas.width = w * dpr;
                canvas.height = h * dpr;
                canvas.style.width = w + 'px';
                canvas.style.height = h + 'px';
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                const count = Math.min(90, Math.max(35, Math.floor((w * h) / 18000)));
                nodes = Array.from({ length: count }, () => ({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    vx: (Math.random() - 0.5) * SPEED,
                    vy: (Math.random() - 0.5) * SPEED,
                    r: Math.random() * 1.4 + 0.6
                }));
            }

            function step() {
                const primary = getThemeColor('--color-primary', '20, 129, 118');
                const accent = getThemeColor('--color-accent', '196, 154, 62');

                ctx.clearRect(0, 0, w, h);

                for (const n of nodes) {
                    n.x += n.vx;
                    n.y += n.vy;
                    if (n.x < 0 || n.x > w) n.vx *= -1;
                    if (n.y < 0 || n.y > h) n.vy *= -1;
                }

                for (let i = 0; i < nodes.length; i++) {
                    for (let j = i + 1; j < nodes.length; j++) {
                        const a = nodes[i], b = nodes[j];
                        const dx = a.x - b.x, dy = a.y - b.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < LINK_DIST) {
                            const alpha = (1 - dist / LINK_DIST) * 0.35;
                            ctx.strokeStyle = `rgba(${primary}, ${alpha})`;
                            ctx.lineWidth = 0.6;
                            ctx.beginPath();
                            ctx.moveTo(a.x, a.y);
                            ctx.lineTo(b.x, b.y);
                            ctx.stroke();
                        }
                    }
                }

                for (const n of nodes) {
                    ctx.fillStyle = `rgba(${accent}, 0.55)`;
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                    ctx.fill();
                }

                if (!reduceMotion) requestAnimationFrame(step);
            }

            resize();
            step();
            window.addEventListener('resize', resize);
        })();
