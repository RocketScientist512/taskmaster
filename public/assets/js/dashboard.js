/* TaskMaster dashboard — timeline feed with create, edit and delete.
 *
 * State lives in memory for this demo, so a page refresh restores the seed
 * notes. See README.md ("Adding persistence") for wiring this to an API. */

(function () {
  "use strict";

  var USER = { name: "Ada Lovelace", initials: "AL" };
  var ACCENTS = ["cyan", "pink", "sun", "violet"];
  var MINUTE = 60 * 1000;

  var notes = [
    {
      id: "n1",
      heading: "Ship the Q3 retro notes before Friday",
      content:
        "Three things the team agreed on: shorter standups, one owner per action item, and no silent handovers.\n\nWrite it up while people still remember what they meant, then send to the group.",
      created: Date.now() - 22 * MINUTE,
      edited: null
    },
    {
      id: "n2",
      heading: "Idea: weekly review on Sunday evening",
      content:
        "Twenty minutes is enough. Clear the feed, move anything untouched for a week into either doing-it-now or deleting-it.",
      created: Date.now() - 5 * 60 * MINUTE,
      edited: Date.now() - 40 * MINUTE
    },
    {
      id: "n3",
      heading: "Call the dentist about the rescheduled appointment",
      content: "They close at 5. The reference number is on the SMS from last Tuesday.",
      created: Date.now() - 26 * 60 * MINUTE,
      edited: null
    },
    {
      id: "n4",
      heading: "Reading list — pick one, not four",
      content:
        "Deep Work, Getting Things Done, The Checklist Manifesto. Starting all three at once is how none of them get finished.",
      created: Date.now() - 3 * 24 * 60 * MINUTE,
      edited: null
    }
  ];

  var filter = "all";
  var query = "";
  var editingId = null;
  var counter = notes.length;

  var feed = document.getElementById("feed");
  var feedCount = document.getElementById("feed-count");
  var composer = document.getElementById("composer");
  var headingInput = document.getElementById("note-heading");
  var contentInput = document.getElementById("note-content");
  var composerError = document.getElementById("composer-error");
  var search = document.getElementById("search");
  var toast = document.getElementById("toast");

  /* ---------- helpers ---------- */

  function timeAgo(ts) {
    var diff = Date.now() - ts;
    var mins = Math.round(diff / MINUTE);
    if (mins < 1) return "Just now";
    if (mins < 60) return mins + (mins === 1 ? " minute ago" : " minutes ago");
    var hours = Math.round(mins / 60);
    if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
    var days = Math.round(hours / 24);
    if (days < 7) return days + (days === 1 ? " day ago" : " days ago");
    return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  function isToday(ts) {
    var a = new Date(ts);
    var b = new Date();
    return a.toDateString() === b.toDateString();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function visibleNotes() {
    return notes
      .filter(function (note) {
        if (filter === "today" && !isToday(note.created)) return false;
        if (filter === "edited" && !note.edited) return false;
        if (query) {
          var haystack = (note.heading + " " + note.content).toLowerCase();
          if (haystack.indexOf(query) === -1) return false;
        }
        return true;
      })
      .sort(function (a, b) {
        return b.created - a.created;
      });
  }

  /* ---------- rendering ---------- */

  function buildNote(note, index) {
    var article = el("article", "note");
    article.setAttribute("data-accent", ACCENTS[index % ACCENTS.length]);

    var top = el("div", "note__top");
    var avatar = el("span", "avatar avatar--lg", USER.initials);
    avatar.setAttribute("aria-hidden", "true");
    var meta = el("div");
    meta.appendChild(el("div", "note__author", USER.name));
    var stamp = timeAgo(note.created) + (note.edited ? " · edited " + timeAgo(note.edited).toLowerCase() : "");
    meta.appendChild(el("div", "note__time", stamp));
    top.appendChild(avatar);
    top.appendChild(meta);
    article.appendChild(top);

    if (editingId === note.id) {
      article.appendChild(buildEditor(note));
      return article;
    }

    article.appendChild(el("h2", "note__heading", note.heading));
    article.appendChild(el("p", "note__body", note.content));

    var actions = el("div", "note__actions");

    var edit = el("button", "action", "Edit");
    edit.type = "button";
    edit.addEventListener("click", function () {
      editingId = note.id;
      render();
    });

    var remove = el("button", "action action--danger", "Delete");
    remove.type = "button";
    remove.addEventListener("click", function () {
      if (!window.confirm("Delete “" + note.heading + "”? This cannot be undone.")) return;
      notes = notes.filter(function (item) {
        return item.id !== note.id;
      });
      render();
      showToast("Note deleted");
    });

    actions.appendChild(edit);
    actions.appendChild(remove);
    article.appendChild(actions);

    return article;
  }

  function buildEditor(note) {
    var wrap = el("div", "note__editor");

    var heading = el("input", "composer__input");
    heading.type = "text";
    heading.value = note.heading;
    heading.maxLength = 80;
    heading.setAttribute("aria-label", "Note heading");

    var content = el("textarea", "composer__textarea");
    content.value = note.content;
    content.maxLength = 800;
    content.setAttribute("aria-label", "Note content");

    var buttons = el("div", "editor__buttons");

    var save = el("button", "btn btn--primary btn--sm", "Save changes");
    save.type = "button";
    save.addEventListener("click", function () {
      var newHeading = heading.value.trim();
      var newContent = content.value.trim();
      if (!newHeading || !newContent) {
        showToast("A note needs both a heading and content");
        return;
      }
      note.heading = newHeading;
      note.content = newContent;
      note.edited = Date.now();
      editingId = null;
      render();
      showToast("Changes saved");
    });

    var cancel = el("button", "btn btn--ghost btn--sm", "Cancel");
    cancel.type = "button";
    cancel.addEventListener("click", function () {
      editingId = null;
      render();
    });

    buttons.appendChild(save);
    buttons.appendChild(cancel);

    wrap.appendChild(heading);
    wrap.appendChild(content);
    wrap.appendChild(buttons);

    window.setTimeout(function () {
      heading.focus();
    }, 0);

    return wrap;
  }

  function buildEmpty() {
    var box = el("div", "empty");
    if (query) {
      box.appendChild(el("h2", "empty__title", "No notes match “" + query + "”"));
      box.appendChild(el("p", "empty__body", "Try a shorter search term, or clear the search box to see everything again."));
    } else if (filter !== "all") {
      box.appendChild(el("h2", "empty__title", "Nothing in this view yet"));
      box.appendChild(el("p", "empty__body", "Switch back to All notes, or post something new from the panel on the left."));
    } else {
      box.appendChild(el("h2", "empty__title", "Your timeline is empty"));
      box.appendChild(el("p", "empty__body", "Write a heading and a few lines in the panel on the left. The first note is always the hardest."));
    }
    return box;
  }

  function updateCounts() {
    var counts = {
      all: notes.length,
      today: notes.filter(function (n) {
        return isToday(n.created);
      }).length,
      edited: notes.filter(function (n) {
        return Boolean(n.edited);
      }).length
    };

    Object.keys(counts).forEach(function (key) {
      var node = document.querySelector('[data-count="' + key + '"]');
      if (node) node.textContent = counts[key];
    });
  }

  function render() {
    var list = visibleNotes();
    feed.textContent = "";

    if (!list.length) {
      feed.appendChild(buildEmpty());
    } else {
      list.forEach(function (note, index) {
        feed.appendChild(buildNote(note, index));
      });
    }

    feedCount.textContent = list.length + (list.length === 1 ? " note" : " notes");
    updateCounts();
  }

  /* ---------- events ---------- */

  composer.addEventListener("submit", function (event) {
    event.preventDefault();
    var heading = headingInput.value.trim();
    var content = contentInput.value.trim();

    if (!heading) {
      composerError.textContent = "Give the note a heading first.";
      headingInput.focus();
      return;
    }
    if (!content) {
      composerError.textContent = "Add some content so the heading means something later.";
      contentInput.focus();
      return;
    }

    composerError.textContent = "";
    counter += 1;
    notes.unshift({
      id: "n" + counter + "-" + Date.now(),
      heading: heading,
      content: content,
      created: Date.now(),
      edited: null
    });

    composer.reset();
    document.getElementById("heading-count").textContent = "0/80";
    document.getElementById("content-count").textContent = "0/800";
    filter = "all";
    query = "";
    if (search) search.value = "";
    document.querySelectorAll(".filter").forEach(function (button) {
      button.classList.toggle("is-active", button.dataset.filter === "all");
    });

    render();
    showToast("Note posted");
  });

  headingInput.addEventListener("input", function () {
    document.getElementById("heading-count").textContent = headingInput.value.length + "/80";
    if (composerError.textContent) composerError.textContent = "";
  });

  contentInput.addEventListener("input", function () {
    document.getElementById("content-count").textContent = contentInput.value.length + "/800";
  });

  document.querySelectorAll(".filter").forEach(function (button) {
    button.addEventListener("click", function () {
      filter = button.dataset.filter;
      document.querySelectorAll(".filter").forEach(function (other) {
        other.classList.toggle("is-active", other === button);
      });
      render();
    });
  });

  if (search) {
    search.addEventListener("input", function () {
      query = search.value.trim().toLowerCase();
      render();
    });
  }

  render();
})();
