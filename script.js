(() => {
  const root = document.documentElement;
  const THEME_KEY = "ajomon-portfolio-theme";

  // 1. Theme Toggle
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // 2. Mobile Navigation Toggle
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileNav.hidden = !isOpen;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  // 3. Active Section Highlighting
  const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 130;
    let activeId = "";

    sections.forEach((section) => {
      if (scrollPos >= section.offsetTop) {
        activeId = `#${section.id}`;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === activeId);
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  // 4. Skills & Projects Category Filters
  const skillFilterButtons = document.querySelectorAll(".skills-filter:not(.projects-filter) .filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  skillFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      skillFilterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  const projectFilterButtons = document.querySelectorAll(".projects-filter .filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  projectFilterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.projectFilter;

      projectFilterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.projectCategory || "").split(/\s+/);
        const matches = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-visible", "is-settled");
          card.style.removeProperty("--reveal-delay");
        }
      });
    });
  });

  // 5. Copy-to-Clipboard Buttons
  const copyButtons = document.querySelectorAll(".copy-btn");
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;

      const originalText = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied!";
      } catch {
        const helper = document.createElement("textarea");
        helper.value = value;
        helper.setAttribute("readonly", "");
        helper.style.position = "absolute";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
        btn.textContent = "Copied!";
      }

      setTimeout(() => {
        btn.textContent = originalText;
      }, 1800);
    });
  });

  // 6. Contact Form -> Pre-filled Mailto
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sender-name")?.value.trim() || "";
      const email = document.getElementById("sender-email")?.value.trim() || "";
      const message = document.getElementById("sender-message")?.value.trim() || "";

      if (!name || !email || !message) {
        formStatus.textContent = "Please fill in your name, email, and message.";
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(
        `Hi Ajomon,\n\n${message}\n\nFrom: ${name}\nReply-to: ${email}`
      );

      window.location.href = `mailto:ajomonthomas741@gmail.com?subject=${subject}&body=${body}`;
      formStatus.textContent = "Opening your email client with the message pre-filled!";
    });
  }

  // 7. 3D Scroll-Driven Perspective Reveals (with sibling stagger)
  const revealItems = document.querySelectorAll(".reveal");
  const revealContainers = document.querySelectorAll(
    ".about-grid, .timeline, .projects-grid, .skills-grid, .edu-grid, .creds-grid, .contact-grid"
  );

  revealContainers.forEach((container) => {
    const siblings = container.querySelectorAll(":scope > .reveal");
    siblings.forEach((el, index) => {
      el.style.setProperty("--reveal-delay", `${Math.min(index * 85, 340)}ms`);
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add("is-visible");
            const delayMs = parseFloat(getComputedStyle(el).getPropertyValue("--reveal-delay")) || 0;
            setTimeout(() => {
              el.classList.add("is-settled");
              el.style.removeProperty("--reveal-delay");
            }, delayMs + 820);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible", "is-settled"));
  }

  // 8. 3D Parallax Hero Stage (desktop fine pointer + reduced-motion safe)
  const posterHero = document.querySelector(".poster-hero");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  if (posterHero && !prefersReducedMotion && hasFinePointer) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const animateParallax = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      posterHero.style.setProperty("--px", currentX.toFixed(4));
      posterHero.style.setProperty("--py", currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = requestAnimationFrame(animateParallax);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(animateParallax);
      }
    };

    posterHero.addEventListener("pointermove", (event) => {
      const rect = posterHero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      startLoop();
    });

    posterHero.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      startLoop();
    });
  }

  // 9. Interactive 3D Tilt Cards with Crimson Glare (fine pointer + reduced-motion safe)
  if (!prefersReducedMotion && hasFinePointer) {
    const tiltTargets = document.querySelectorAll(
      ".project-card, .edu-card, .about-card, .mini-card, .skill-card"
    );

    tiltTargets.forEach((card) => {
      card.classList.add("tilt-card");
      let rafTilt = null;
      let lastEvent = null;
      const maxTilt = card.classList.contains("mini-card") ? 8 : 6.5;

      const applyTilt = () => {
        rafTilt = null;
        if (!lastEvent) return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = Math.max(0, Math.min(1, (lastEvent.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (lastEvent.clientY - rect.top) / rect.height));
        const rx = (0.5 - py) * 2 * maxTilt;
        const ry = (px - 0.5) * 2 * maxTilt;

        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        card.style.setProperty("--lift", "-4px");
        card.style.setProperty("--glare-opacity", "1");
      };

      card.addEventListener("pointerenter", () => {
        card.classList.add("is-tilting");
      });

      card.addEventListener("pointermove", (event) => {
        lastEvent = event;
        if (rafTilt === null) {
          rafTilt = requestAnimationFrame(applyTilt);
        }
      });

      const resetTilt = () => {
        lastEvent = null;
        if (rafTilt !== null) {
          cancelAnimationFrame(rafTilt);
          rafTilt = null;
        }
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--lift", "0px");
        card.style.setProperty("--glare-opacity", "0");
      };

      card.addEventListener("pointerleave", resetTilt);
      card.addEventListener("pointercancel", resetTilt);
    });
  }

  // 10. Lightweight 3D Floating Geometric Backdrop (Canvas Projection, zero dependencies)
  const heroCanvas = document.getElementById("hero-3d-canvas");
  if (heroCanvas && posterHero && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext("2d");
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let heroVisible = true;
      let animId = null;

      let pointerX = 0;
      let pointerY = 0;
      let camX = 0;
      let camY = 0;

      const resizeCanvas = () => {
        const rect = posterHero.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroCanvas.width = Math.round(width * dpr);
        heroCanvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const buildEdges = (verts, maxDist) => {
        const edges = [];
        for (let i = 0; i < verts.length; i++) {
          for (let j = i + 1; j < verts.length; j++) {
            const dx = verts[i][0] - verts[j][0];
            const dy = verts[i][1] - verts[j][1];
            const dz = verts[i][2] - verts[j][2];
            if (Math.hypot(dx, dy, dz) < maxDist) {
              edges.push([i, j]);
            }
          }
        }
        return edges;
      };

      const normalize = (v) => {
        const len = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / len, v[1] / len, v[2] / len];
      };

      // Unit Icosahedron (12 verts, 30 edges)
      const phi = (1 + Math.sqrt(5)) / 2;
      const icoVerts = [
        [0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
        [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
        [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1]
      ].map(normalize);
      const icoEdges = buildEdges(icoVerts, 1.15);

      // Unit Octahedron (6 verts, 12 edges)
      const octVerts = [
        [1, 0, 0], [-1, 0, 0], [0, 1, 0],
        [0, -1, 0], [0, 0, 1], [0, 0, -1]
      ];
      const octEdges = buildEdges(octVerts, 1.5);

      const shapes = [
        {
          verts: icoVerts,
          edges: icoEdges,
          rx: 0.35,
          ry: 0.5,
          vrx: 0.0022,
          vry: 0.0036,
          xFrac: 0.14,
          yFrac: 0.36,
          radiusFrac: 0.13,
          minR: 54,
          maxR: 132,
          accent: true
        },
        {
          verts: octVerts,
          edges: octEdges,
          rx: 0.7,
          ry: 0.2,
          vrx: -0.0031,
          vry: 0.0044,
          xFrac: 0.87,
          yFrac: 0.42,
          radiusFrac: 0.11,
          minR: 46,
          maxR: 112,
          accent: false
        }
      ];

      // Floating 3D depth particles (crimson & silver)
      const PARTICLE_COUNT = 52;
      const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        x: (Math.random() - 0.5) * 1.9,
        y: (Math.random() - 0.5) * 1.35,
        z: Math.random() * 1.4 + 0.35,
        vz: (Math.random() * 0.0014 + 0.0004) * (Math.random() > 0.5 ? 1 : -1),
        vy: (Math.random() - 0.5) * 0.00045,
        size: Math.random() * 2.1 + 0.8,
        crimson: i % 3 !== 0
      }));

      const rotatePoint = ([x, y, z], ax, ay) => {
        // Rotate around X
        const cosX = Math.cos(ax);
        const sinX = Math.sin(ax);
        const y1 = y * cosX - z * sinX;
        const z1 = y * sinX + z * cosX;
        // Rotate around Y
        const cosY = Math.cos(ay);
        const sinY = Math.sin(ay);
        const x2 = x * cosY + z1 * sinY;
        const z2 = -x * sinY + z1 * cosY;
        return [x2, y1, z2];
      };

      const renderFrame = () => {
        if (!heroVisible) {
          animId = null;
          return;
        }

        ctx.clearRect(0, 0, width, height);
        camX += (pointerX - camX) * 0.045;
        camY += (pointerY - camY) * 0.045;

        const isLight = root.getAttribute("data-theme") === "light";
        const crimsonRGB = isLight ? "200, 25, 36" : "239, 35, 60";
        const silverRGB = isLight ? "35, 35, 42" : "228, 228, 234";

        // 1. Project & draw floating depth particles
        const projected = [];
        const fov = 560;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.z += p.vz;
          p.y += p.vy;
          if (p.z < 0.35 || p.z > 1.75) p.vz *= -1;
          if (p.y < -0.7 || p.y > 0.7) p.vy *= -1;

          const worldX = (p.x - camX * 0.14) * width * 0.52;
          const worldY = (p.y - camY * 0.1) * height * 0.52;
          const worldZ = p.z * 420;
          const scale = fov / (fov + worldZ);

          const sx = width * 0.5 + worldX * scale;
          const sy = height * 0.48 + worldY * scale;
          const alpha = Math.max(0.12, Math.min(0.75, scale * 0.85));
          const r = p.size * scale * 1.45;
          const rgb = p.crimson ? crimsonRGB : silverRGB;

          projected.push({ sx, sy, alpha, rgb });

          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fill();

          if (p.crimson && r > 1.35) {
            ctx.beginPath();
            ctx.arc(sx, sy, r * 2.8, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.16).toFixed(3)})`;
            ctx.fill();
          }
        }

        // Subtle connecting lines between close particles
        const linkDist = width < 768 ? 78 : 118;
        ctx.lineWidth = 0.7;
        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const dx = projected[i].sx - projected[j].sx;
            const dy = projected[i].sy - projected[j].sy;
            const d = Math.hypot(dx, dy);
            if (d < linkDist) {
              const lineAlpha = (1 - d / linkDist) * 0.14;
              ctx.beginPath();
              ctx.moveTo(projected[i].sx, projected[i].sy);
              ctx.lineTo(projected[j].sx, projected[j].sy);
              ctx.strokeStyle = `rgba(${crimsonRGB}, ${lineAlpha.toFixed(3)})`;
              ctx.stroke();
            }
          }
        }

        // 2. Draw slowly rotating wireframe 3D polyhedra
        shapes.forEach((shape, idx) => {
          shape.rx += shape.vrx;
          shape.ry += shape.vry;

          const baseR = Math.max(shape.minR, Math.min(shape.maxR, Math.min(width, height) * shape.radiusFrac));
          const cx = width * shape.xFrac - camX * (idx === 0 ? 22 : 16);
          const cy = height * shape.yFrac - camY * (idx === 0 ? 14 : 18);
          const ax = shape.rx + camY * 0.25;
          const ay = shape.ry + camX * 0.28;

          const pts = shape.verts.map((v) => {
            const [rx, ry, rz] = rotatePoint(v, ax, ay);
            const depth = 3.2 + rz;
            const s = (baseR * 3.1) / depth;
            return { x: cx + rx * s, y: cy + ry * s, z: rz };
          });

          const edgeRGB = shape.accent ? crimsonRGB : silverRGB;
          ctx.lineWidth = 1;
          shape.edges.forEach(([a, b]) => {
            const avgZ = (pts[a].z + pts[b].z) * 0.5;
            const edgeAlpha = (shape.accent ? 0.24 : 0.17) + (avgZ + 1) * 0.08;
            ctx.beginPath();
            ctx.moveTo(pts[a].x, pts[a].y);
            ctx.lineTo(pts[b].x, pts[b].y);
            ctx.strokeStyle = `rgba(${edgeRGB}, ${edgeAlpha.toFixed(3)})`;
            ctx.stroke();
          });

          pts.forEach((pt) => {
            const vAlpha = (shape.accent ? 0.38 : 0.28) + (pt.z + 1) * 0.12;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.z > 0 ? 2.1 : 1.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${edgeRGB}, ${Math.min(0.85, vAlpha).toFixed(3)})`;
            ctx.fill();
          });
        });

        animId = requestAnimationFrame(renderFrame);
      };

      const startCanvasLoop = () => {
        if (heroVisible && animId === null) {
          animId = requestAnimationFrame(renderFrame);
        }
      };

      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);

      if (hasFinePointer) {
        posterHero.addEventListener("pointermove", (event) => {
          const rect = posterHero.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          pointerX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
          pointerY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
        });

        posterHero.addEventListener("pointerleave", () => {
          pointerX = 0;
          pointerY = 0;
        });
      }

      if ("IntersectionObserver" in window) {
        const heroObs = new IntersectionObserver(
          (entries) => {
            heroVisible = entries[0]?.isIntersecting ?? true;
            if (heroVisible) startCanvasLoop();
          },
          { threshold: 0 }
        );
        heroObs.observe(posterHero);
      }

      startCanvasLoop();
    }
  }

  // 11. Silky Scroll Inertia & Lerped Scroll-Driven Effects
  const siteHeader = document.querySelector(".site-header");
  const timeline = document.querySelector(".timeline");
  let progressBar = null;

  if (siteHeader) {
    progressBar = document.createElement("div");
    progressBar.className = "scroll-progress";
    progressBar.setAttribute("aria-hidden", "true");
    siteHeader.appendChild(progressBar);
  }

  let targetScrollY = window.scrollY || window.pageYOffset;
  let currentScrollY = targetScrollY;
  let smoothWheelActive = false;
  let scrollRaf = null;

  const getMaxScroll = () =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const applyScrollVisuals = (scrollPos) => {
    const maxScroll = getMaxScroll();
    const progress = Math.max(0, Math.min(1, scrollPos / maxScroll));

    if (progressBar) {
      progressBar.style.setProperty("--scroll-progress", progress.toFixed(4));
    }

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollPos > 24);
    }

    if (!prefersReducedMotion) {
      if (posterHero) {
        const heroH = Math.max(1, posterHero.offsetHeight);
        const heroProgress = Math.max(0, Math.min(1, scrollPos / heroH));
        posterHero.style.setProperty("--hero-scroll", heroProgress.toFixed(4));
      }

      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const viewH = window.innerHeight || 1;
        const start = viewH * 0.85;
        const end = viewH * 0.25 - rect.height;
        const tlProgress = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
        timeline.style.setProperty("--timeline-progress", tlProgress.toFixed(4));
      }
    }
  };

  const scrollLoop = () => {
    const nativeY = window.scrollY || window.pageYOffset;

    if (smoothWheelActive) {
      currentScrollY += (targetScrollY - currentScrollY) * 0.11;
      if (Math.abs(targetScrollY - currentScrollY) < 0.35) {
        currentScrollY = targetScrollY;
        smoothWheelActive = false;
      }
      window.scrollTo({ top: currentScrollY, behavior: "instant" });
      applyScrollVisuals(currentScrollY);
    } else {
      // Smoothly lerp scroll-driven visual properties even during native/trackpad/scrollbar scroll
      targetScrollY = nativeY;
      currentScrollY += (nativeY - currentScrollY) * 0.2;
      if (Math.abs(nativeY - currentScrollY) < 0.25) {
        currentScrollY = nativeY;
      }
      applyScrollVisuals(currentScrollY);
    }

    if (smoothWheelActive || Math.abs(nativeY - currentScrollY) > 0.25) {
      scrollRaf = requestAnimationFrame(scrollLoop);
    } else {
      scrollRaf = null;
    }
  };

  const startScrollLoop = () => {
    if (scrollRaf === null) {
      scrollRaf = requestAnimationFrame(scrollLoop);
    }
  };

  const cancelWheelInertia = () => {
    if (smoothWheelActive) {
      smoothWheelActive = false;
      targetScrollY = window.scrollY || window.pageYOffset;
      currentScrollY = targetScrollY;
    }
  };

  // Gentle Lenis-style inertia for desktop mouse wheels (preserves trackpad, keyboard, scrollbar & anchors)
  if (!prefersReducedMotion && hasFinePointer) {
    const isScrollableParent = (el) => {
      let node = el;
      while (node && node !== document.body) {
        if (node.tagName === "TEXTAREA") return true;
        const style = getComputedStyle(node);
        const overflowY = style.overflowY;
        if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) {
          return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    window.addEventListener(
      "wheel",
      (event) => {
        if (document.body.classList.contains("modal-open")) return;
        if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        if (isScrollableParent(event.target)) return;

        let delta = event.deltaY;
        if (event.deltaMode === 1) delta *= 32; // lines -> px
        if (event.deltaMode === 2) delta *= window.innerHeight; // pages -> px

        // Let very fine trackpad micro-scrolls remain native; smooth discrete mouse wheel ticks
        if (Math.abs(delta) < 18 && !smoothWheelActive) return;

        event.preventDefault();
        if (!smoothWheelActive) {
          targetScrollY = window.scrollY || window.pageYOffset;
          currentScrollY = targetScrollY;
        }
        const maxScroll = getMaxScroll();
        targetScrollY = Math.max(0, Math.min(maxScroll, targetScrollY + delta * 0.92));
        smoothWheelActive = true;
        startScrollLoop();
      },
      { passive: false }
    );

    window.addEventListener("pointerdown", cancelWheelInertia, { passive: true });
    window.addEventListener("keydown", cancelWheelInertia, { passive: true });
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        cancelWheelInertia();
        if (anchor.getAttribute("href") === "#top") {
          event.preventDefault();
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "auto" : "smooth"
          });
        }
      });
    });
  } else {
    document.querySelectorAll('a[href="#top"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        event.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      });
    });
  }

  window.addEventListener("scroll", startScrollLoop, { passive: true });
  window.addEventListener("resize", () => {
    cancelWheelInertia();
    startScrollLoop();
  }, { passive: true });

  applyScrollVisuals(window.scrollY || window.pageYOffset);

  // 12. Animated Metric Counters (7.12, 2, 2)
  const metricNums = document.querySelectorAll(".metric-num");
  if (metricNums.length && !prefersReducedMotion) {
    const animateCounter = (el) => {
      const raw = el.textContent.trim();
      const target = parseFloat(raw);
      if (Number.isNaN(target)) return;
      const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
      const duration = 1100;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - elapsed, 4);
        el.textContent = (target * eased).toFixed(decimals);
        if (elapsed < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = raw;
        }
      };

      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const counterObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      metricNums.forEach((el) => counterObs.observe(el));
    } else {
      metricNums.forEach(animateCounter);
    }
  }

  // 13. Project Case-Study Modal (Accessible, Prev/Next, Keyboard Nav)
  const caseStudies = [
    {
      id: "harmonic-alchemy",
      badge: "Jan 2026 – May 2026",
      type: "Academic • Mobile & AI App",
      title: "Harmonic Alchemy",
      subtitle: "AI-Powered Mood-Based Music Recommendation App",
      problem:
        "Listeners often spend time scrolling through generic playlists that do not match their current emotional state.",
      solution:
        "Built a mobile app combining on-device ML emotion detection with live music discovery APIs and an AI discovery assistant called Alchy.",
      highlights: [
        "Implemented ML-based emotion detection using TensorFlow Lite and ONNX.",
        "Integrated Audius API for mood-aligned music recommendations and streaming discovery.",
        "Added Firebase Authentication for secure user sign-in and personalized sessions.",
        "Developed Alchy, an AI assistant tailored for music discovery and personalized recommendations."
      ],
      tags: ["Flutter", "Dart", "TensorFlow Lite", "ONNX", "Audius API", "Firebase Auth"],
      liveUrl: "",
      repoUrl: "https://github.com/Ajomon5114"
    },
    {
      id: "sign-language",
      badge: "Jun 2025 – Oct 2025",
      type: "Academic • Computer Vision & Web",
      title: "Real-Time Sign Language to Voice Converter",
      subtitle: "Gesture Recognition & Speech Accessibility System",
      problem:
        "Communicating across sign language and spoken language often requires specialized interpreters or manual translation tools.",
      solution:
        "Created a browser-accessible, real-time computer vision pipeline that recognizes hand gestures and converts them directly into spoken output.",
      highlights: [
        "Built real-time hand detection and gesture classification using OpenCV and machine learning.",
        "Converted recognized sign language gestures into immediate voice output.",
        "Wrapped the pipeline inside an interactive Streamlit and Streamlit-WebRTC web interface."
      ],
      tags: ["Python", "OpenCV", "Machine Learning", "Streamlit", "Streamlit-WebRTC"],
      liveUrl: "",
      repoUrl: "https://github.com/Ajomon5114"
    },
    {
      id: "lightbyte",
      badge: "Personal Project",
      type: "Web App & Desktop Utility",
      title: "LightByte",
      subtitle: "PDF & Image Compressor (FastAPI, Python & PHP)",
      problem:
        "Large PDFs and unoptimized images slow down web uploads, email attachments, and admin publishing workflows while online tools raise privacy concerns.",
      solution:
        "Engineered a local-first compression engine with precise target-KB binary search, format conversion, batch export, and both desktop and web-admin editions.",
      highlights: [
        "Built with FastAPI, Pillow, Ghostscript, and PyMuPDF for PDF and image compression.",
        "Added WebP conversion, target-KB binary search, DPI control, and batch ZIP export.",
        "Packaged as a standalone Windows desktop .exe launcher for offline everyday use.",
        "Adapted a PHP version integrated directly into web admin asset optimization workflows."
      ],
      tags: ["Python", "FastAPI", "Pillow", "Ghostscript", "PyMuPDF", "WebP", "PHP", "Windows .exe"],
      liveUrl: "",
      repoUrl: "https://github.com/Ajomon5114"
    },
    {
      id: "biomed-main",
      badge: "Biomed Ingredients Pvt. Ltd.",
      type: "Production • Full-Stack Web Platform",
      title: "Bio Med Ingredients Main Website",
      subtitle: "biomedingredients.com — Enterprise PHP & MySQL Platform",
      problem:
        "The earlier static site and initial Django iteration could not unify role-based content management, lead capture, AI support, marketing emails, and technical SEO in one place.",
      solution:
        "Rebuilt the entire platform on PHP + MySQL with an integrated Admin CMS, RBAC portal, AI chatbot, email studio, CRM, gated document unlocks, analytics, and SEO tooling.",
      highlights: [
        "Admin CMS & RBAC portal supporting super_admin, hr, sales, and catalog roles.",
        "\"Ask AI\" Chatbot powered by a Gemini waterfall with OpenAI fallback and PDF knowledge indexing.",
        "Email Marketing & Custom HTML Studio (Reply, Newsletter, Thank You, Celebration Greetings — Outlook VML & Gmail safe).",
        "Lead CRM & Expo Booking, OTP-gated PDF/Certificate unlocks with anti-spam, and Visitor & Engagement Analytics.",
        "Instagram & YouTube Auto-Sync, Festive/Seasonal Decorations Engine, Media Optimizers, File Cleaner, and Technical SEO (llms.txt / IndexNow)."
      ],
      tags: ["PHP", "MySQL", "RBAC CMS", "Gemini / OpenAI", "PDF Indexing", "Lead CRM & OTP", "HTML Email Studio", "SEO / IndexNow"],
      liveUrl: "https://biomedingredients.com",
      repoUrl: ""
    },
    {
      id: "biomed-australia",
      badge: "Biomed Ingredients Pvt. Ltd.",
      type: "Regional Web App",
      title: "Bio Med Ingredients Australia Website",
      subtitle: "Django-Based Regional Platform",
      problem:
        "Regional operations needed a dedicated, lightweight web presence tailored for the Australian audience and simple cloud hosting.",
      solution:
        "Built a clean Django web application with modular templates and SQLite configured for straightforward deployment on PythonAnywhere and Render.",
      highlights: [
        "Structured dedicated Django application views and reusable HTML templates.",
        "Used SQLite for lightweight regional data management.",
        "Configured deployment setup for both PythonAnywhere and Render cloud hosting."
      ],
      tags: ["Python", "Django", "SQLite", "Templates", "PythonAnywhere", "Render"],
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "biomed-celebrations",
      badge: "Biomed Ingredients Pvt. Ltd.",
      type: "Standalone PWA",
      title: "BioMed Celebrations",
      subtitle: "Birthday & Work Anniversary App (Installable PWA)",
      problem:
        "Tracking employee birthdays and work anniversaries manually made sending consistent, timely greetings error-prone.",
      solution:
        "Built an installable Progressive Web App with its own authentication, database, automated cron email delivery, and multi-format roster imports.",
      highlights: [
        "Installable PWA with dedicated login and its own isolated database.",
        "Automated scheduled greeting dispatch via cron-driven PHPMailer delivery.",
        "Built PDF, Excel, and CSV roster importer with complete email delivery history logs."
      ],
      tags: ["PWA", "PHP", "MySQL", "PHPMailer", "Cron Jobs", "PDF / Excel / CSV"],
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "spec-generator",
      badge: "Biomed Ingredients Pvt. Ltd.",
      type: "Desktop Automation (.exe)",
      title: "Spec Generator",
      subtitle: "Automated PDF Specification Generator",
      problem:
        "Preparing standardized technical specification PDFs manually took repetitive formatting work and risked inconsistent layouts.",
      solution:
        "Developed a Python + ReportLab + SQLite desktop generator that parses source PDFs, stores records locally, and outputs consistent spec sheets.",
      highlights: [
        "Automated PDF parsing and structured specification sheet generation via ReportLab.",
        "Stored reusable specification records persistently in SQLite.",
        "Packaged as a standalone Windows executable (.exe) for easy internal distribution."
      ],
      tags: ["Python", "ReportLab", "SQLite", "PDF Parsing", "Windows .exe"],
      liveUrl: "",
      repoUrl: ""
    },
    {
      id: "label-generator",
      badge: "Biomed Ingredients Pvt. Ltd.",
      type: "Desktop Automation (.exe)",
      title: "PDF Label Generator",
      subtitle: "Custom Product & Shipping Label Studio",
      problem:
        "Generating custom product and shipping labels across monthly batches required a repeatable, fast desktop tool without manual layout edits.",
      solution:
        "Created a CustomTkinter Windows desktop app backed by SQLite history tracking and monthly data handling workflows.",
      highlights: [
        "Clean desktop GUI built with CustomTkinter for custom product and shipping PDF labels.",
        "SQLite label history tracking for quick reference and repeat batch runs.",
        "Built-in monthly data handling packaged as a standalone Windows .exe application."
      ],
      tags: ["Python", "CustomTkinter", "SQLite", "PDF Generation", "Windows .exe"],
      liveUrl: "",
      repoUrl: ""
    }
  ];

  const modalEl = document.getElementById("project-modal");
  if (modalEl) {
    const modalBadge = document.getElementById("modal-badge");
    const modalType = document.getElementById("modal-type");
    const modalTitle = document.getElementById("modal-title");
    const modalSubtitle = document.getElementById("modal-subtitle");
    const modalProblem = document.getElementById("modal-problem");
    const modalSolution = document.getElementById("modal-solution");
    const modalHighlights = document.getElementById("modal-highlights");
    const modalTags = document.getElementById("modal-tags");
    const modalLiveLink = document.getElementById("modal-live-link");
    const modalRepoLink = document.getElementById("modal-repo-link");
    const modalPrevBtn = document.getElementById("modal-prev");
    const modalNextBtn = document.getElementById("modal-next");
    const modalScroll = modalEl.querySelector(".project-modal__scroll");
    const modalCloseBtn = modalEl.querySelector(".project-modal__close");

    let activeProjectIdx = -1;
    let lastFocusedEl = null;
    let closeTimer = null;

    const renderModalProject = (index) => {
      const total = caseStudies.length;
      const wrapped = ((index % total) + total) % total;
      const project = caseStudies[wrapped];
      activeProjectIdx = wrapped;

      modalBadge.textContent = project.badge;
      modalType.textContent = project.type;
      modalTitle.textContent = project.title;
      modalSubtitle.textContent = project.subtitle;
      modalProblem.textContent = project.problem;
      modalSolution.textContent = project.solution;

      modalHighlights.innerHTML = "";
      project.highlights.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalHighlights.appendChild(li);
      });

      modalTags.innerHTML = "";
      project.tags.forEach((tagText) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = tagText;
        modalTags.appendChild(span);
      });

      if (project.liveUrl) {
        modalLiveLink.href = project.liveUrl;
        modalLiveLink.hidden = false;
      } else {
        modalLiveLink.hidden = true;
      }

      if (project.repoUrl) {
        modalRepoLink.href = project.repoUrl;
        modalRepoLink.hidden = false;
      } else {
        modalRepoLink.hidden = true;
      }

      if (modalScroll) {
        modalScroll.scrollTop = 0;
      }
    };

    const openProjectModal = (projectId, triggerEl = null) => {
      const idx = caseStudies.findIndex((item) => item.id === projectId);
      if (idx === -1) return;

      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }

      cancelWheelInertia();
      lastFocusedEl = triggerEl || document.activeElement;
      renderModalProject(idx);

      modalEl.hidden = false;
      modalEl.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");

      requestAnimationFrame(() => {
        modalEl.classList.add("is-open");
        if (modalCloseBtn) modalCloseBtn.focus();
      });
    };

    const closeProjectModal = () => {
      if (modalEl.hidden) return;
      modalEl.classList.remove("is-open");
      modalEl.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");

      const finishClose = () => {
        modalEl.hidden = true;
        closeTimer = null;
        if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
          lastFocusedEl.focus();
        }
      };

      if (prefersReducedMotion) {
        finishClose();
      } else {
        closeTimer = setTimeout(finishClose, 260);
      }
    };

    document.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        openProjectModal(btn.dataset.openProject, btn);
      });
    });

    document.querySelectorAll(".project-card[data-project-id]").forEach((card) => {
      card.addEventListener("click", (event) => {
        if (event.target.closest("a, button")) return;
        openProjectModal(card.dataset.projectId, card.querySelector("[data-open-project]") || card);
      });
    });

    modalEl.querySelectorAll("[data-modal-close]").forEach((el) => {
      el.addEventListener("click", closeProjectModal);
    });

    if (modalPrevBtn) {
      modalPrevBtn.addEventListener("click", () => renderModalProject(activeProjectIdx - 1));
    }

    if (modalNextBtn) {
      modalNextBtn.addEventListener("click", () => renderModalProject(activeProjectIdx + 1));
    }

    document.addEventListener("keydown", (event) => {
      if (modalEl.hidden) return;
      if (event.key === "Escape") {
        closeProjectModal();
      } else if (event.key === "ArrowLeft") {
        renderModalProject(activeProjectIdx - 1);
      } else if (event.key === "ArrowRight") {
        renderModalProject(activeProjectIdx + 1);
      }
    });
  }

  // 14. Dynamic Footer Year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
