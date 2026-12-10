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
  // changes. The markup has no autoplay and native controls, so without
  // this they sit still and can be played by hand. Here the native controls
  // give way to one pause/play button; once someone uses it, their choice
  // wins over scrolling and the motion setting.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mediaIcons = {
    pause: '<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    play: '<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z"/></svg>'
  };
  if ("IntersectionObserver" in window) {
    document.querySelectorAll(".fig--video video").forEach(function (v) {
      var onScreen = false;
      var wanted = null; // null until the button is used, then true or false
      v.controls = false;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-btn media-toggle";
      v.parentNode.appendChild(btn);
      var sync = function () {
        btn.innerHTML = v.paused ? mediaIcons.play : mediaIcons.pause;
        btn.setAttribute("aria-label", v.paused ? "Play video" : "Pause video");
      };
      v.addEventListener("play", sync);
      v.addEventListener("pause", sync);
      sync();
      var update = function () {
        var play = wanted === null ? !reduceMotion.matches : wanted;
        if (onScreen && play) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      };
      btn.addEventListener("click", function () {
        wanted = v.paused;
        update();
      });
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        update();
      }, { threshold: 0.5 }).observe(v);
      reduceMotion.addEventListener("change", update);
    });
  }

  // Footer: the large email copies itself, and the hint below it says so
  // with a tick.
  // Phones say "Tap" rather than "Click": the phone layout (up to 760px)
  // and any touch screen, including phones that report a hover-capable
  // pointer. It updates if the window changes between the two.
  var tapQuery = window.matchMedia("(hover: none), (pointer: coarse), not all and (min-width: 761px)");
  var idleLabel = function () { return tapQuery.matches ? "Tap to copy" : "Click to copy"; };
  document.querySelectorAll(".footer__email[data-copy]").forEach(function (btn) {
    var hint = btn.parentNode.querySelector(".footer__hint");
    if (!hint) return;
    var hintText = hint.querySelector(".footer__hint-text") || hint;
    var timer = null;
    hintText.textContent = idleLabel();
    tapQuery.addEventListener("change", function () {
      if (timer === null) hintText.textContent = idleLabel();
    });
    var show = function (label, ok) {
      clearTimeout(timer);
      hintText.textContent = label;
      hint.classList.toggle("is-copied", ok);
      timer = setTimeout(function () {
        timer = null;
        hintText.textContent = idleLabel();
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

  // Footer ©: the year in the HTML is a fallback; this keeps it current.
  var year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = year; });
})();
