(function () {
  // Phone menu. Closes on Escape, a tap outside it, following a link,
  // tabbing out of the header, or widening to the desktop layout.
  var nav = document.querySelector(".nav");
  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-menu");
  if (nav && toggle && menu) {
    var isOpen = function () { return nav.classList.contains("is-open"); };
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      if (open) nav.classList.remove("is-hidden");
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () { setOpen(!isOpen()); });
    document.addEventListener("click", function (e) {
      if (!isOpen() || toggle.contains(e.target)) return;
      if (!menu.contains(e.target) || e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !isOpen()) return;
      setOpen(false);
      toggle.focus();
    });
    nav.addEventListener("focusout", function (e) {
      if (isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) setOpen(false);
    });
    window.matchMedia("(min-width: 761px)").addEventListener("change", function () { setOpen(false); });

    // Hide the header on the way down, show it on the way up. It stays put
    // near the top of the page and while the phone menu is open.
    var lastY = window.scrollY;
    window.addEventListener("scroll", function () {
      // Clamped so Safari's bounce at either end doesn't count as scrolling
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var y = Math.min(Math.max(window.scrollY, 0), max);
      var atTop = y <= 24;
      if (!atTop && Math.abs(y - lastY) < 6) return;
      nav.classList.toggle("is-hidden", !atTop && y > lastY && !isOpen());
      lastY = y;
    }, { passive: true });
  }

  // Respect reduced motion: stop autoplaying videos and give people controls
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("video[autoplay]").forEach(function (v) {
      v.removeAttribute("autoplay");
      v.pause();
      v.controls = true;
    });
  }

  var copy = document.getElementById("copy-email");
  if (copy) {
    copy.addEventListener("click", function () {
      var email = copy.dataset.email;
      var done = function (label) {
        copy.textContent = label;
        setTimeout(function () { copy.textContent = "Copy email"; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { done("Copied"); },
          function () { done(email); }
        );
      } else {
        done(email);
      }
    });
  }
})();
