document.addEventListener('DOMContentLoaded', () => {
    // Ambient Audio Background (Local File or Fallback)
    const ambientAudio = new Audio('Hintergrundmusik/background-music.mp3.mp3'); // Add custom local track
    ambientAudio.loop = true;
    ambientAudio.volume = 0.05; // Extremely safe background volume (5%) 
    let audioStarted = false;

    // Magnetic Custom Cursor
    const cursor = document.querySelector('.cursor');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = window.innerWidth / 2;
    let cursorY = window.innerHeight / 2;
    let isHovering = false;
    let hoveredElement = null;

    // Smooth trailing (Linear Interpolation)
    const renderCursor = () => {
        // Speed of lagging behind (lower is smoother/slower)
        cursorX += (mouseX - cursorX) * 0.15;
        cursorY += (mouseY - cursorY) * 0.15;

        // If hovering an interactive element, lock to its center
        if (isHovering && hoveredElement) {
            const rect = hoveredElement.getBoundingClientRect();

            // Check if mouse actually scrolled outside the bounds
            if (mouseX < rect.left || mouseX > rect.right || mouseY < rect.top || mouseY > rect.bottom) {
                hoveredElement.dispatchEvent(new Event('mouseleave'));
                cursor.style.transform = `translate(-50%, -50%) translate(${cursorX}px, ${cursorY}px)`;
            } else {
                // Update position during scroll
                const elCenterX = rect.left + rect.width / 2;
                const elCenterY = rect.top + rect.height / 2;
                cursor.style.width = `${rect.width + 20}px`;
                cursor.style.height = `${rect.height + 20}px`;
                cursor.style.transform = `translate(-50%, -50%) translate(${elCenterX}px, ${elCenterY}px)`;
            }
        } else {
            cursor.style.transform = `translate(-50%, -50%) translate(${cursorX}px, ${cursorY}px)`;
        }

        requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    // Track real mouse position & Trail effect
    let lastParticleTime = 0;
    // Theme colors: Gold (Dark), Olive Green (Light), Strava orange
    const colors = ['#D4AF37', '#B8860B', '#6B8E23', '#556b2f', '#fc4c02'];
    let particlesEnabled = true;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        const now = Date.now();
        // Erhöhtes Intervall (40ms statt 15ms) und Entfernung des doppelten Aufrufs, 
        // um das DOM bei schnellen Bewegungen nicht zu überlasten.
        if (now - lastParticleTime > 40 && particlesEnabled) {
            createTrailParticle(mouseX, mouseY);
            lastParticleTime = now;
        }
    });

    const particlesToggle = document.getElementById('toggle-particles');
    if (particlesToggle) {
        particlesEnabled = particlesToggle.checked;
        particlesToggle.addEventListener('change', (e) => {
            particlesEnabled = e.target.checked;
        });
    }

    const audioToggle = document.getElementById('toggle-audio');
    if (audioToggle) {
        // Sync initial state
        if (audioToggle.checked) {
            audioStarted = true;
            // Need user interaction to play, so we just wait for a click anywhere if checked initially
            document.addEventListener('click', () => {
                if (audioStarted && ambientAudio.paused) {
                    ambientAudio.play().catch(e => console.log("Audio play failed on initial click"));
                }
            }, { once: true });
        }

        audioToggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                ambientAudio.play().catch(err => console.log("Audio play failed"));
                audioStarted = true;
            } else {
                ambientAudio.pause();
                audioStarted = false;
            }
        });
    }

    // Settings Panel Logic
    const settingsPanel = document.getElementById('settings-panel');
    const settingsOverlay = document.getElementById('settings-overlay');
    const settingsCloseBtn = document.getElementById('settings-close');

    function closeSettings() {
        if (settingsPanel) settingsPanel.classList.remove('active');
        if (settingsOverlay) settingsOverlay.classList.remove('active');
    }

    if (settingsCloseBtn) settingsCloseBtn.addEventListener('click', closeSettings);
    if (settingsOverlay) settingsOverlay.addEventListener('click', closeSettings);

    const colorBtns = document.querySelectorAll('.color-btn');
    colorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            colorBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const theme = btn.getAttribute('data-color');
            if (theme === 'default') {
                document.documentElement.removeAttribute('data-theme');
            } else {
                document.documentElement.setAttribute('data-theme', theme);
            }
        });
    });

    function createTrailParticle(x, y) {
        const particle = document.createElement('div');
        document.body.appendChild(particle);

        const size = Math.random() * 12 + 4; // Larger particles
        const color = colors[Math.floor(Math.random() * colors.length)];

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = color;
        particle.style.position = 'fixed';
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9998';
        particle.style.boxShadow = `0 0 15px ${color}`;

        const tx = (Math.random() - 0.5) * 60;
        const ty = (Math.random() - 0.5) * 60 + 20;

        particle.animate([
            { transform: `translate(-50%, -50%) translate(0, 0) scale(1)`, opacity: 0.6 },
            { transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
        ], {
            duration: 400 + Math.random() * 300, // Kürzere Dauer, damit die Partikel schneller vom DOM entfernt werden
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
        }).onfinish = () => particle.remove();
    }

    // Click effect (Scale down ring)
    document.addEventListener('mousedown', () => {
        if (!isHovering) {
            cursor.style.transform = `translate(-50%, -50%) translate(${cursorX}px, ${cursorY}px) scale(0.7)`;
            cursor.style.backgroundColor = 'var(--accent-blue-glow)';
        }
    });

    document.addEventListener('mouseup', () => {
        if (!isHovering) {
            cursor.style.transform = `translate(-50%, -50%) translate(${cursorX}px, ${cursorY}px) scale(1)`;
            cursor.style.backgroundColor = 'transparent';
        }
    });

    // Magnetic Interactive Elements
    const interactiveElements = document.querySelectorAll('a, button, .ride-card, .bag-panel, .timeline-content, .sport-card, .about-card');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', (e) => {
            isHovering = true;
            hoveredElement = el;

            cursor.style.borderRadius = getComputedStyle(el).borderRadius || '10px';
            cursor.style.borderColor = 'transparent';
            cursor.style.backgroundColor = 'var(--accent-blue-glow)';
            cursor.style.mixBlendMode = 'normal';
        });

        el.addEventListener('mouseleave', () => {
            if (hoveredElement === el) {
                isHovering = false;
                hoveredElement = null;

                // Revert to normal ring cursor
                cursor.style.width = '20px';
                cursor.style.height = '20px';
                cursor.style.borderRadius = '50%';
                cursor.style.borderColor = 'var(--accent-blue)';
                cursor.style.backgroundColor = 'transparent';
                cursor.style.mixBlendMode = 'normal';
            }
        });
    });

    // Theme Toggle (Dark/Light Mode) with Morphing Icon
    const themeToggleBtn = document.getElementById('theme-toggle');
    let isLightMode = false;

    themeToggleBtn.addEventListener('click', () => {
        isLightMode = !isLightMode;
        if (isLightMode) {
            document.body.classList.add('light-mode');
        } else {
            document.body.classList.remove('light-mode');
        }
    });

    // Navbar Scroll Effect & Scroll Progress Bar
    const navbar = document.querySelector('.navbar');
    const scrollProgressBar = document.getElementById('scroll-progress');

    window.addEventListener('scroll', () => {
        // Navbar Scrolled State
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update Scroll Progress Bar
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.scrollY / windowHeight) * 100;
        if (scrollProgressBar) {
            scrollProgressBar.style.width = scrolled + '%';
        }

        // Parallax effect for Hero Image
        const heroImage = document.querySelector('.hero-image');
        if (heroImage && window.scrollY < window.innerHeight) {
            // Move the image down slightly half the speed of the scroll
            heroImage.style.transform = `translateY(${window.scrollY * 0.3}px)`;
        }

        // Update Active State for Sticky Side Navigation
        const sections = document.querySelectorAll('section, header, footer');
        const sideNavDots = document.querySelectorAll('.side-nav-dot');

        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - sectionHeight / 3)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        sideNavDots.forEach(dot => {
            dot.classList.remove('active');
            if (dot.getAttribute('href') === `#${currentSectionId}`) {
                dot.classList.add('active');
            }
        });
    });

    // Scroll Reveal Animation with Intersection Observer
    const tlItems = document.querySelectorAll('.timeline-item');
    const fadeElements = document.querySelectorAll('.anim-slide-up, .anim-fade-in-blur');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    tlItems.forEach(item => {
        observer.observe(item);
    });

    fadeElements.forEach(item => {
        observer.observe(item);
    });

    const fullScreenLoader = document.getElementById('strava-loader');
    const loaderBike = document.querySelector('.loader-bike');
    const loaderTitle = document.querySelector('.loader-title');

    function triggerLoader(text, callback, delay) {
        if (!fullScreenLoader) {
            callback();
            return;
        }
        loaderTitle.innerText = text;
        fullScreenLoader.classList.remove('hidden');

        setTimeout(() => {
            loaderBike.classList.add('riding');
        }, 50);

        setTimeout(() => {
            callback();

            setTimeout(() => {
                fullScreenLoader.classList.add('hidden');
                loaderBike.classList.remove('riding');
            }, 500);

        }, delay);
    }

    // Instant Smooth Scrolling for all anchor links (No Loader)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            // Special click effect for logo
            if (this.classList.contains('logo')) {
                this.classList.add('logo-spin');
                setTimeout(() => this.classList.remove('logo-spin'), 800);

                // Particle Burst
                const rect = this.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;

                for (let i = 0; i < 30; i++) {
                    const particle = document.createElement('div');
                    document.body.appendChild(particle);

                    const size = Math.random() * 15 + 5;
                    const color = colors[Math.floor(Math.random() * colors.length)];

                    particle.style.width = `${size}px`;
                    particle.style.height = `${size}px`;
                    particle.style.background = color;
                    particle.style.position = 'fixed';
                    particle.style.left = `${centerX}px`;
                    particle.style.top = `${centerY}px`;
                    particle.style.borderRadius = '50%';
                    particle.style.pointerEvents = 'none';
                    particle.style.zIndex = '9999';
                    particle.style.boxShadow = `0 0 20px ${color}`;

                    // Burst outwards in all directions
                    const angle = Math.random() * Math.PI * 2;
                    const velocity = 50 + Math.random() * 150;
                    const tx = Math.cos(angle) * velocity;
                    const ty = Math.sin(angle) * velocity;

                    particle.animate([
                        { transform: `translate(-50%, -50%) translate(0, 0) scale(1)`, opacity: 0.8 },
                        { transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(0)`, opacity: 0 }
                    ], {
                        duration: 600 + Math.random() * 400,
                        easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
                    }).onfinish = () => particle.remove();
                }

                if (settingsPanel && settingsOverlay) {
                    settingsPanel.classList.add('active');
                    settingsOverlay.classList.add('active');
                }
                return; // Prevent scrolling behaviour directly on logo click if we opened settings
            }

            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Loading Screen Logic for external/other links
    document.querySelectorAll('a[href]:not([href^="#"])').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const targetUrl = btn.getAttribute('href');

            let text = "Seite wird geladen...";
            if (targetUrl.includes('youtu')) {
                text = "Video wird geladen...";
            } else if (targetUrl.includes('strava')) {
                text = "Fahrt nach Strava...";
            } else if (targetUrl.startsWith('mailto')) {
                text = "Email wird geöffnet...";
            }

            triggerLoader(text, () => {
                if (btn.getAttribute('target') === '_blank' || targetUrl.startsWith('http') || targetUrl.startsWith('mailto')) {
                    window.open(targetUrl, '_blank');
                } else {
                    window.location.href = targetUrl;
                }
            }, 2500); // Longer delay for external links
        });
    });

    // Populate Strava dummy/static data (since we can't do direct API calls securely from static JS)
    const stravaDistance = document.getElementById('strava-distance');
    const stravaElevation = document.getElementById('strava-elevation');
    const stravaRides = document.getElementById('strava-rides');

    if (stravaDistance && stravaElevation && stravaRides) {
        // Here you would normally fetch from your backend to get real up-to-date data.
        // For the static portfolio, we animate in some impressive placeholder numbers.

        let targetDistance = 5420; // km
        let targetElevation = 68500; // m
        let targetRides = 142;

        // Simple counter animation
        const animateValue = (obj, start, end, duration, suffix = '') => {
            let startTimestamp = null;
            const step = (timestamp) => {
                if (!startTimestamp) startTimestamp = timestamp;
                const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                // easeOutQuart
                const easeOut = 1 - Math.pow(1 - progress, 4);
                let current = Math.floor(easeOut * (end - start) + start);

                // Format with separators for thousands
                obj.innerHTML = current.toLocaleString('de-CH') + suffix;

                if (progress < 1) {
                    window.requestAnimationFrame(step);
                }
            };
            window.requestAnimationFrame(step);
        };

        // Start animation after a short delay or when scrolled into view (simplified to just delay here)
        setTimeout(() => {
            animateValue(stravaDistance, 0, targetDistance, 2500, ' <span style="font-size: 0.5em; text-transform: lowercase;">km</span>');
            animateValue(stravaElevation, 0, targetElevation, 2500, ' <span style="font-size: 0.5em; text-transform: lowercase;">m</span>');
            animateValue(stravaRides, 0, targetRides, 2500, '');
        }, 1000);
    }
});
