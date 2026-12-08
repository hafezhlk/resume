(() => {
    "use strict";

    const body = document.body;

    const languageToggle = document.getElementById("languageToggle");
    const menuToggle = document.getElementById("menuToggle");
    const nav = document.querySelector(".desktop-nav");
    const scrollProgress = document.getElementById("scrollProgress");
    const cursorGlow = document.querySelector(".cursor-glow");

    let currentLanguage = "fa";

    const clamp = (value, min = 0, max = 1) =>
        Math.min(max, Math.max(min, value));

    const smooth = (value) => {
        const t = clamp(value);
        return t * t * (3 - 2 * t);
    };


    // ==========================================
    // 1. LANGUAGE SWITCHER
    // ==========================================

    function setLanguage(language) {
        currentLanguage = language;

        const isEnglish = language === "en";

        body.dataset.lang = language;

        document.documentElement.lang = language;
        document.documentElement.dir = isEnglish ? "ltr" : "rtl";

        document.title = isEnglish
            ? "Hafez Halakou — Front-end Developer"
            : "حافظ هلاکو — توسعه‌دهنده فرانت‌اند";

        document.querySelectorAll("[data-fa][data-en]").forEach((element) => {
            element.innerHTML = element.dataset[language];
        });

        languageToggle.innerHTML = isEnglish
            ? 'فا <span>↗</span>'
            : 'EN <span>↗</span>';

        languageToggle.setAttribute(
            "aria-label",
            isEnglish ? "تغییر زبان به فارسی" : "Switch language to English"
        );
    }

    languageToggle?.addEventListener("click", () => {
        setLanguage(currentLanguage === "fa" ? "en" : "fa");
    });


    // ==========================================
    // 2. MOBILE NAVIGATION
    // ==========================================

    function closeMenu() {
        nav?.classList.remove("open");

        menuToggle?.setAttribute("aria-expanded", "false");
        menuToggle?.setAttribute("aria-label", "Open menu");
    }

    menuToggle?.addEventListener("click", () => {
        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        nav?.classList.toggle("open", !isOpen);

        menuToggle.setAttribute("aria-expanded", String(!isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Open menu" : "Close menu"
        );
    });

    nav?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });


    // ==========================================
    // 3. SCROLL REVEAL
    // ==========================================

    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });

    } else {
        revealElements.forEach((element) => {
            element.classList.add("is-visible");
        });
    }


    // ==========================================
    // 4. SCROLL PROGRESS
    // ==========================================

    let scrollScheduled = false;

    function updateScroll() {
        scrollScheduled = false;

        const scrollable =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress = scrollable > 0
            ? (window.scrollY / scrollable) * 100
            : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${clamp(progress, 0, 100)}%`;
        }
    }

    function requestScrollUpdate() {
        if (scrollScheduled) return;

        scrollScheduled = true;
        requestAnimationFrame(updateScroll);
    }

    window.addEventListener("scroll", requestScrollUpdate, {
        passive: true
    });

    window.addEventListener("resize", requestScrollUpdate);

    updateScroll();


    // ==========================================
    // 5. CURSOR GLOW
    // ==========================================

    const finePointer = window.matchMedia("(pointer: fine)").matches;

    if (finePointer && cursorGlow) {
        window.addEventListener("pointermove", (event) => {
            cursorGlow.style.left = `${event.clientX}px`;
            cursorGlow.style.top = `${event.clientY}px`;
        }, { passive: true });
    }


    // ==========================================
    // 6. 3D CARD TILT
    // ==========================================

    if (finePointer) {
        document.querySelectorAll(".tilt-card").forEach((card) => {

            card.addEventListener("pointermove", (event) => {
                if (window.innerWidth < 760) return;

                const rect = card.getBoundingClientRect();

                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;

                const strength =
                    card.classList.contains("portrait-card") ? 5 : 3;

                const rotateY = (x - 0.5) * strength;
                const rotateX = (0.5 - y) * strength;

                card.style.transform =
                    `perspective(900px)
           rotateX(${rotateX}deg)
           rotateY(${rotateY}deg)
           translateY(-2px)`;
            });

            card.addEventListener("pointerleave", () => {
                card.style.transform = "";
            });

        });
    }


    // ==========================================
    // 7. ACTIVE NAVIGATION
    // ==========================================

    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".desktop-nav a");

    if ("IntersectionObserver" in window) {
        const activeObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    navLinks.forEach((link) => {
                        const active =
                            link.getAttribute("href") === `#${entry.target.id}`;

                        link.classList.toggle("active", active);
                    });
                });
            },
            {
                rootMargin: "-35% 0px -55% 0px"
            }
        );

        sections.forEach((section) => {
            activeObserver.observe(section);
        });
    }


    // ==========================================
    // 8. ANIMATED CROWD CANVAS
    // ==========================================

    const crowdCanvas = document.getElementById("crowdCanvas");

    if (crowdCanvas) {
        const ctx = crowdCanvas.getContext("2d");

        if (ctx) {
            const spriteImage = new Image();

            spriteImage.src =
                "https://cdn.21st.dev/assets/localized/abdb8990a7bef8c2f5af3e45f0a3c969c4b0603fba8be92e81347de4ea4e1ed7.png";

            const ROWS = 15;
            const COLS = 7;
            const PEOPLE_COUNT = 13;

            let people = [];
            let canvasWidth = 0;
            let canvasHeight = 0;
            let crowdVisible = true;
            let crowdFrame = 0;
            let previousTime = 0;

            const random = (min, max) =>
                min + Math.random() * (max - min);

            const createPeople = () => {
                people = [];

                for (let i = 0; i < PEOPLE_COUNT; i++) {
                    const scale = random(0.55, 1.05);

                    people.push({
                        frame: Math.floor(random(0, ROWS * COLS)),
                        x: random(0, canvasWidth),
                        baseline: random(canvasHeight * 0.55, canvasHeight * 0.96),
                        scale,
                        speed: random(12, 31) * scale,
                        direction: Math.random() > 0.5 ? 1 : -1,
                        phase: random(0, Math.PI * 2),
                        opacity: random(0.65, 1)
                    });
                }

                people.sort((a, b) => a.baseline - b.baseline);
            };

            const resizeCrowd = () => {
                const rect = crowdCanvas.getBoundingClientRect();

                canvasWidth = rect.width;
                canvasHeight = rect.height;

                const dpr = Math.min(window.devicePixelRatio || 1, 2);

                crowdCanvas.width = Math.round(canvasWidth * dpr);
                crowdCanvas.height = Math.round(canvasHeight * dpr);

                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                createPeople();
                drawCrowd();
            };

            function drawFallbackPerson(person, bob) {
                const size = person.scale;

                ctx.save();
                ctx.globalAlpha = person.opacity;

                ctx.translate(person.x, person.baseline + bob);

                if (person.direction < 0) {
                    ctx.scale(-1, 1);
                }

                ctx.fillStyle = "#a8b59b";

                // Head
                ctx.beginPath();
                ctx.arc(0, -31 * size, 5 * size, 0, Math.PI * 2);
                ctx.fill();

                // Body
                ctx.fillRect(
                    -3.5 * size,
                    -25 * size,
                    7 * size,
                    17 * size
                );

                // Legs
                ctx.strokeStyle = "#a8b59b";
                ctx.lineWidth = 3 * size;

                ctx.beginPath();
                ctx.moveTo(-2 * size, -8 * size);
                ctx.lineTo(-7 * size, 0);

                ctx.moveTo(2 * size, -8 * size);
                ctx.lineTo(7 * size, 0);

                ctx.stroke();

                ctx.restore();
            }

            function drawCrowd(now = 0) {
                if (!ctx) return;

                ctx.clearRect(0, 0, canvasWidth, canvasHeight);

                const delta = Math.min((now - previousTime) / 1000 || 0, 0.05);
                previousTime = now;

                people.forEach((person) => {
                    person.x += person.speed * person.direction * delta;

                    if (person.direction > 0 && person.x > canvasWidth + 80) {
                        person.x = -80;
                    }

                    if (person.direction < 0 && person.x < -80) {
                        person.x = canvasWidth + 80;
                    }

                    person.phase += delta * 8;

                    const bob = Math.sin(person.phase) * 2 * person.scale;

                    if (
                        spriteImage.complete &&
                        spriteImage.naturalWidth > 0
                    ) {
                        const cellWidth = spriteImage.naturalWidth / ROWS;
                        const cellHeight = spriteImage.naturalHeight / COLS;

                        const sourceX = (person.frame % ROWS) * cellWidth;
                        const sourceY = Math.floor(person.frame / ROWS) * cellHeight;

                        const width = cellWidth * person.scale * 0.65;
                        const height = cellHeight * person.scale * 0.65;

                        ctx.save();

                        ctx.globalAlpha = person.opacity;
                        ctx.translate(person.x, person.baseline + bob);

                        if (person.direction < 0) {
                            ctx.scale(-1, 1);
                        }

                        ctx.drawImage(
                            spriteImage,
                            sourceX,
                            sourceY,
                            cellWidth,
                            cellHeight,
                            -width / 2,
                            -height,
                            width,
                            height
                        );

                        ctx.restore();

                    } else {
                        drawFallbackPerson(person, bob);
                    }
                });
            }

            const animateCrowd = (now) => {
                crowdFrame = 0;

                if (!crowdVisible || document.hidden) return;

                drawCrowd(now);

                crowdFrame = requestAnimationFrame(animateCrowd);
            };

            const startCrowd = () => {
                if (
                    crowdFrame ||
                    !crowdVisible ||
                    document.hidden
                ) return;

                previousTime = 0;
                crowdFrame = requestAnimationFrame(animateCrowd);
            };

            const stopCrowd = () => {
                cancelAnimationFrame(crowdFrame);
                crowdFrame = 0;
            };

            spriteImage.onload = () => {
                resizeCrowd();
                startCrowd();
            };

            spriteImage.onerror = () => {
                resizeCrowd();
                startCrowd();
            };

            window.addEventListener("resize", resizeCrowd);

            if ("IntersectionObserver" in window) {
                const crowdObserver = new IntersectionObserver(
                    (entries) => {
                        entries.forEach((entry) => {
                            crowdVisible = entry.isIntersecting;

                            if (crowdVisible) {
                                startCrowd();
                            } else {
                                stopCrowd();
                            }
                        });
                    },
                    {
                        rootMargin: "150px"
                    }
                );

                crowdObserver.observe(crowdCanvas);
            }

            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    stopCrowd();
                } else {
                    startCrowd();
                }
            });

            resizeCrowd();
        }
    }


    // ==========================================
    // 9. AIRPLANE JOURNEY ANIMATION
    // ==========================================

    const journeySection = document.getElementById("journey");
    const journeyGround = document.getElementById("journeyGround");
    const journeyPlane = document.getElementById("journeyPlane");
    const journeyShadow = document.getElementById("journeyPlaneShadow");

    if (
        journeySection &&
        journeyGround &&
        journeyPlane &&
        journeyShadow
    ) {

        const steps = document.querySelectorAll(".journey-steps li");

        const narrowScreen = () =>
            window.matchMedia(
                "(max-width: 640px), (max-aspect-ratio: 4/5)"
            ).matches;

        const TAXI = {
            ground: 620,
            jetY: 40,
            stations: [118, 214, 310],
            runway: 372,
            lift: [452, 520]
        };

        const taxiX = (y, narrow) => {
            const sm = (a, b) =>
                smooth((y - a) / (b - a));

            const base = narrow ? 50 : 63;
            const bend = narrow ? 9 : 8;

            return (
                base -
                bend * sm(140, 190) +
                bend * 1.25 * sm(236, 290)
            );
        };

        const taxiY = (progress) => {
            return 28 + 500 * (
                0.76 * progress +
                0.24 * Math.pow(progress, 4)
            );
        };

        const setStyle = (element, property, value) => {
            if (element.style.getPropertyValue(property) !== value) {
                element.style.setProperty(property, value);
            }
        };

        function drawJourney(progress) {
            const narrow = narrowScreen();

            const width = journeySection.clientWidth;
            const height = journeySection.clientHeight;

            if (!width || !height) return;

            const y = taxiY(progress);
            const x = taxiX(y, narrow);

            // Plane direction
            const dx =
                ((taxiX(y + 2, narrow) - taxiX(y - 2, narrow)) / 100) *
                width;

            const dy = (4 / 100) * height;

            const angle =
                180 - (Math.atan2(dx, dy) * 180) / Math.PI;

            // Takeoff progress
            const takeoff = smooth(
                clamp(
                    (y - TAXI.lift[0]) /
                    (TAXI.lift[1] - TAXI.lift[0])
                )
            );

            // Move runway underneath airplane
            const groundOffset =
                (-(y - TAXI.jetY) / TAXI.ground) * 100;

            setStyle(
                journeyGround,
                "transform",
                `translate3d(0, ${groundOffset.toFixed(3)}%, 0)`
            );

            // Airplane position
            setStyle(
                journeyPlane,
                "left",
                `${x.toFixed(3)}%`
            );

            setStyle(
                journeyPlane,
                "transform",
                `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scale(${(1 + takeoff * 0.32).toFixed(4)})`
            );

            // Airplane shadow
            const shadowOffset = height * (0.05 + takeoff * 0.16);

            setStyle(
                journeyShadow,
                "left",
                `${x.toFixed(3)}%`
            );

            setStyle(
                journeyShadow,
                "transform",
                `translate(-50%, -50%) translate(${(-shadowOffset * 0.9).toFixed(1)
                }px, ${(shadowOffset * 0.8).toFixed(1)
                }px) rotate(${angle.toFixed(2)}deg) scale(${(1 - takeoff * 0.08).toFixed(4)})`
            );

            setStyle(
                journeyShadow,
                "opacity",
                (0.62 * (1 - takeoff * 0.85)).toFixed(3)
            );

            setStyle(
                journeyShadow,
                "filter",
                `blur(${(2 + takeoff * 12).toFixed(1)}px)`
            );

            // Update runway position
            const runway = journeyGround.querySelector(".journey-runway");

            if (runway) {
                const runwayWidth = narrow ? 68 : 34;

                runway.style.top =
                    `${(TAXI.runway / TAXI.ground) * 100}%`;

                runway.style.left =
                    `${x - runwayWidth / 2}%`;

                runway.style.right =
                    `${100 - x - runwayWidth / 2}%`;
            }

            // Update taxi route line
            const routeLine = journeyGround.querySelector(
                ".journey-route-line"
            );

            const tireMarks = journeyGround.querySelector(
                ".journey-tire-marks"
            );

            const points = [];

            for (let position = 0; position <= TAXI.runway + 4; position += 2) {
                points.push(
                    `${taxiX(position, narrow).toFixed(3)},${position}`
                );
            }

            const path = points.join(" ");

            if (routeLine) routeLine.setAttribute("points", path);
            if (tireMarks) tireMarks.setAttribute("points", path);

            // Update the three steps
            const activeStep = Math.max(
                0,
                TAXI.stations.reduce(
                    (count, station) =>
                        y >= station - 6 ? count + 1 : count,
                    0
                ) - 1
            );

            steps.forEach((step, index) => {
                step.classList.toggle("is-on", index <= activeStep);
                step.classList.toggle("is-now", index === activeStep);
            });

            // Animate runway lights
            journeyGround.querySelectorAll(".journey-edge-light").forEach(
                (light, index) => {
                    const pulse = Math.sin(performance.now() * 0.004 + index);

                    light.style.opacity = String(0.45 + pulse * 0.2);
                }
            );
        }

        // Get scroll progress through the sticky section
        let journeyFrame = 0;

        function updateJourney() {
            journeyFrame = 0;

            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                drawJourney(0.42);

                steps.forEach((step) => {
                    step.classList.add("is-on");
                    step.classList.remove("is-now");
                });

                steps[0]?.classList.add("is-now");
                return;
            }

            const rect = journeySection.getBoundingClientRect();

            const scrollDistance =
                rect.height - window.innerHeight;

            const progress = scrollDistance > 0
                ? clamp(-rect.top / scrollDistance)
                : 0;

            drawJourney(progress);
        }

        function requestJourneyUpdate() {
            if (journeyFrame) return;

            journeyFrame = requestAnimationFrame(updateJourney);
        }

        window.addEventListener(
            "scroll",
            requestJourneyUpdate,
            { passive: true }
        );

        window.addEventListener(
            "resize",
            requestJourneyUpdate
        );

        window.addEventListener(
            "orientationchange",
            requestJourneyUpdate
        );

        const motionPreference = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        motionPreference.addEventListener?.(
            "change",
            requestJourneyUpdate
        );

        requestJourneyUpdate();
    }


    // ==========================================
    // 10. CURRENT YEAR
    // ==========================================

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // ==========================================
    // 11. INITIALIZE
    // ==========================================

    setLanguage("fa");

})();