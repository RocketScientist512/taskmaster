/* Registration form: field-level validation and a success state.
   No account is created — swap submitRegistration() for a real API call. */

(function () {
  "use strict";

  var form = document.getElementById("register-form");
  if (!form) return;

  var status = document.getElementById("register-status");

  var rules = {
    "reg-name": function (value) {
      if (!value) return "Enter your name.";
      if (value.length < 2) return "Names need at least two characters.";
      return "";
    },
    "reg-gender": function () {
      return "";
    },
    "reg-age": function (value) {
      if (!value) return "Enter your age.";
      var age = Number(value);
      if (!Number.isFinite(age) || age % 1 !== 0) return "Enter your age in whole years.";
      if (age < 13) return "You need to be 13 or older to register.";
      if (age > 120) return "Enter an age below 120.";
      return "";
    },
    "reg-email": function (value) {
      if (!value) return "Enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "That does not look like an email address.";
      return "";
    },
    "reg-password": function (value) {
      if (!value) return "Choose a password.";
      if (value.length < 8) return "Use at least 8 characters.";
      if (!/\d/.test(value)) return "Include at least one number.";
      return "";
    }
  };

  var defaults = {};
  Object.keys(rules).forEach(function (id) {
    var hint = document.getElementById("hint-" + id.replace("reg-", ""));
    defaults[id] = hint ? hint.textContent : "";
  });

  function hintFor(id) {
    return document.getElementById("hint-" + id.replace("reg-", ""));
  }

  function check(id) {
    var input = document.getElementById(id);
    var hint = hintFor(id);
    var message = rules[id](input.value.trim());

    if (message) {
      input.setAttribute("aria-invalid", "true");
      hint.textContent = message;
      hint.setAttribute("data-state", "error");
      return false;
    }

    input.removeAttribute("aria-invalid");
    hint.textContent = defaults[id];
    hint.removeAttribute("data-state");
    return true;
  }

  Object.keys(rules).forEach(function (id) {
    var input = document.getElementById(id);
    input.addEventListener("blur", function () {
      check(id);
    });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") check(id);
    });
  });

  function submitRegistration(payload) {
    // Replace with: fetch("/api/register", { method: "POST", body: JSON.stringify(payload) })
    return Promise.resolve({ ok: true, name: payload.name });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var valid = true;
    var firstBad = null;

    Object.keys(rules).forEach(function (id) {
      if (!check(id)) {
        valid = false;
        if (!firstBad) firstBad = document.getElementById(id);
      }
    });

    if (!valid) {
      status.classList.remove("is-visible");
      if (firstBad) firstBad.focus();
      return;
    }

    var payload = {
      name: document.getElementById("reg-name").value.trim(),
      gender: document.getElementById("reg-gender").value.trim(),
      age: Number(document.getElementById("reg-age").value),
      email: document.getElementById("reg-email").value.trim(),
      password: document.getElementById("reg-password").value
    };

    submitRegistration(payload).then(function (result) {
      status.innerHTML =
        "Account created for <strong>" +
        result.name.replace(/[<>&]/g, "") +
        "</strong>. <a href=\"/app/dashboard\" style=\"color: var(--cyan);\">Open your dashboard</a>.";
      status.classList.add("is-visible");
      form.reset();
      status.scrollIntoView({ block: "nearest" });
    });
  });
})();
