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

  // Case-study videos: silent loops that play only while at least half on
  // screen, so they don't download or run out of sight. With reduced motion
  // on they never start by themselves, and the setting is followed if it
  // changes. The markup has no autoplay, so without this they sit still.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if ("IntersectionObserver" in window) {
    document.querySelectorAll(".fig--video video").forEach(function (v) {
      var onScreen = false;
      var update = function () {
        if (onScreen && !reduceMotion.matches) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      };
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0.5 }).observe(v);
      reduceMotion.addEventListener("change", update);
    });
  }

  // Footer: the large email copies itself, and the hint below it says so
  // with a tick.
  // Touch screens say "Tap" rather than "Click".
  var touch = window.matchMedia("(hover: none)").matches;
  document.querySelectorAll(".footer__email[data-copy]").forEach(function (btn) {
    var hint = btn.parentNode.querySelector(".footer__hint");
    if (!hint) return;
    var hintText = hint.querySelector(".footer__hint-text") || hint;
    var idle = touch ? "Tap to copy" : "Click to copy";
    hintText.textContent = idle;
    var timer;
    var show = function (label, ok) {
      clearTimeout(timer);
      hintText.textContent = label;
      hint.classList.toggle("is-copied", ok);
      timer = setTimeout(function () {
        hintText.textContent = idle;
        hint.classList.remove("is-copied");
      }, 2000);
    };
    // Older browsers, and frames that block the Clipboard API, can still
    // copy from a selected, hidden textarea.
    var legacyCopy = function (text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position: fixed; top: 0; opacity: 0;";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      btn.focus({ preventScroll: true });
      return ok;
    };
    var fallback = function (text) {
      if (legacyCopy(text)) show("Copied to clipboard", true);
      else show("Couldn’t copy, sorry", false);
    };
    btn.addEventListener("click", function () {
      var text = btn.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { show("Copied to clipboard", true); },
          function () { fallback(text); }
        );
      } else {
        fallback(text);
      }
    });
  });

  // The footer sits under the page until you reach the bottom, so bring it
  // into view when the keyboard moves into it.
  var footer = document.querySelector("body > .footer");
  if (footer) {
    footer.addEventListener("focusin", function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY < max - 1) window.scrollTo({ top: max });
    });
  }
})();
