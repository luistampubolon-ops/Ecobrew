/* =========================================================
   EcoBrew - Shared JavaScript (used by all pages)
   Features:
   1. Hamburger menu (mobile)
   2. Dark / light theme toggle (remembered)
   3. Scroll reveal animation
   4. Animated number counters
   5. Product filter
   6. Testimonial slider
   7. FAQ accordion
   8. Contact form validation
   9. Back-to-top button + auto footer year
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 1. Hamburger menu ---------- */
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", open);
      hamburger.textContent = open ? "✕" : "☰";
    });
    navLinks.querySelectorAll("a").forEach(link =>
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        hamburger.textContent = "☰";
      })
    );
  }

  /* ---------- 2. Theme toggle ---------- */
  const themeBtn = document.querySelector(".theme-toggle");
  const root = document.documentElement;
  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    if (themeBtn) themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  };
  let saved = "light";
  try { saved = localStorage.getItem("ecobrew-theme") || "light"; } catch (e) {}
  applyTheme(saved);
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("ecobrew-theme", next); } catch (e) {}
    });
  }

  /* ---------- 3. Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => revealObs.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("visible"));
  }

  /* ---------- 4. Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(target * eased).toLocaleString("en-US") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          countObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => countObs.observe(el));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- 5. Product filter ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const products = document.querySelectorAll(".product");
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const category = btn.dataset.filter;
      products.forEach(p => {
        const show = category === "all" || p.dataset.category === category;
        p.classList.toggle("hide", !show);
      });
    });
  });

  /* ---------- 6. Testimonial slider ---------- */
  const slides = document.querySelectorAll(".slide");
  const dotsBox = document.querySelector(".dots");
  if (slides.length && dotsBox) {
    let index = 0;
    let timer;
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "dot";
      dot.setAttribute("aria-label", "Show testimonial " + (i + 1));
      dot.addEventListener("click", () => { show(i); restart(); });
      dotsBox.appendChild(dot);
    });
    const dots = dotsBox.querySelectorAll(".dot");
    function show(i) {
      index = i;
      slides.forEach((s, n) => s.classList.toggle("active", n === i));
      dots.forEach((d, n) => d.classList.toggle("active", n === i));
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(() => show((index + 1) % slides.length), 5000);
    }
    show(0);
    restart();
  }

  /* ---------- 7. FAQ accordion ---------- */
  document.querySelectorAll(".acc-item").forEach(item => {
    const btn = item.querySelector(".acc-btn");
    const panel = item.querySelector(".acc-panel");
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".acc-item").forEach(other => {
        other.classList.remove("open");
        other.querySelector(".acc-panel").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* ---------- 8. Contact form validation + kirim ke WhatsApp ---------- */
  const NOMOR_WA = "6281360284489"; // GANTI dengan nomor WA kamu (awali 62, tanpa +, spasi, atau 0)
  const form = document.getElementById("contactForm");
  if (form) {
    const success = document.getElementById("formSuccess");
    const rules = {
      name:    (v) => v.trim().length >= 3,
      email:   (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: (v) => v.trim().length >= 10
    };
    const check = (input) => {
      const rule = rules[input.name];
      if (!rule) return true;
      const ok = rule(input.value);
      input.closest(".field").classList.toggle("invalid", !ok);
      return ok;
    };
    form.querySelectorAll("input, textarea").forEach(input => {
      input.addEventListener("blur", () => check(input));
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("invalid")) check(input);
      });
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      form.querySelectorAll("input, textarea").forEach(input => {
        if (!check(input)) valid = false;
      });
      if (valid) {
        const firstName = form.elements["name"].value.trim().split(" ")[0];
        const teks = [
          "Halo EcoBrew!",
          "",
          "Nama: " + form.elements["name"].value.trim(),
          "Email: " + form.elements["email"].value.trim(),
          "Topik: " + form.elements["topic"].value,
          "Pesan: " + form.elements["message"].value.trim()
        ].join("\n");
        const url = "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(teks);
        const tab = window.open(url, "_blank");
        if (tab) tab.opener = null;
        else window.location.href = url; // kalau tab baru diblokir browser

        success.textContent = "Thank you, " + firstName + "! Please press Send in WhatsApp to deliver your message.";
        success.classList.add("show");
        form.reset();
        setTimeout(() => success.classList.remove("show"), 7000);
      } else {
        success.classList.remove("show");
      }
    });
  }

  /* ---------- 9. Back to top + footer year ---------- */
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    window.addEventListener("scroll", () => {
      toTop.classList.toggle("show", window.scrollY > 500);
    });
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});
