/* Shared shell behaviour: mobile navigation and the footer newsletter. */

(function () {
  "use strict";

  // Mobile navigation
  var toggle = document.querySelector("[data-nav-toggle]");
  var links = document.getElementById("nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Footer newsletter — front-end only until an email service is wired up
  var form = document.querySelector("[data-newsletter]");
  var note = document.querySelector("[data-newsletter-note]");

  if (form && note) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = form.querySelector("input[type=email]");
      var value = input.value.trim();

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        note.textContent = "Enter an email address in the form you@example.com.";
        note.setAttribute("data-state", "error");
        input.focus();
        return;
      }

      note.textContent = "You are signed up. Look for the first issue next month.";
      note.setAttribute("data-state", "ok");
      form.reset();
    });
  }
})();
