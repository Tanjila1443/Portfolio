$(function () {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- 1. Dark / light mode ----------
  function setTheme(dark) {
    $("html, body").toggleClass("dark", dark);
    $("#themeBtn").text(dark ? "Light mode" : "Dark mode").attr("aria-pressed", dark);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  }
  setTheme($("html").hasClass("dark"));
  $("#themeBtn").on("click", function () {
    setTheme(!$("html").hasClass("dark"));
  });

  // ---------- 2. Mobile menu ----------
  function setMenu(open) {
    $("#mobileMenu").toggleClass("hidden", !open);
    $("#iconOpen").toggleClass("hidden", open);
    $("#iconClose").toggleClass("hidden", !open);
    $("#menuBtn").attr("aria-expanded", open);
  }
  $("#menuBtn").on("click", function () {
    setMenu($("#mobileMenu").hasClass("hidden"));
  });

  // ---------- 3. Typing headline on the Home page ----------
  const phrases = ["Computer Science and Engineering Student", "Aspiring Software Engineer"];
  let timer = null;

  function startTyping() {
    clearTimeout(timer);
    const target = $("#typed");
    if (!target.length) return;       // only the Home page has it
    let phrase = 0;
    let letters = phrases[0].length;
    let deleting = true;
    target.text(phrases[0]);
    if (calm) return;

    function tick() {
      letters += deleting ? -1 : 1;
      target.text(phrases[phrase].slice(0, letters));
      if (deleting && letters === 0) {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        timer = setTimeout(tick, 350);
      } else if (!deleting && letters === phrases[phrase].length) {
        deleting = true;
        timer = setTimeout(tick, 1800);
      } else {
        timer = setTimeout(tick, deleting ? 40 : 68);
      }
    }
    timer = setTimeout(tick, 1800);
  }

  // ---------- 4. Change pages with Ajax ----------
  let request = null;
  const saved = {};   // keeps what was typed in the contact form

  function saveForm() {
    $("#contactForm").find("input, select, textarea").each(function () {
      if (this.type === "radio") { if (this.checked) saved.role = this.value; }
      else if (this.type === "checkbox") saved.wantReply = this.checked;
      else saved[this.name] = this.value;
    });
  }

  function restoreForm() {
    $.each(["name", "email", "subject", "message"], function (i, id) {
      if (saved[id] !== undefined) $("#" + id).val(saved[id]);
    });
    if (saved.role) $('input[name="role"][value="' + saved.role + '"]').prop("checked", true);
    if (saved.wantReply !== undefined) $("#wantReply").prop("checked", saved.wantReply);
  }

  function openPage(page, addToHistory) {
    if (request) request.abort();
    request = $.ajax({ url: page, dataType: "html" })
      .done(function (html) {
        const loaded = new DOMParser().parseFromString(html, "text/html");
        saveForm();
        $("#content").html($(loaded).find("#content").html());
        // copy the active link style from the loaded page
        $("#desktopMenu").html($(loaded).find("#desktopMenu").html());
        $("#mobileMenu").html($(loaded).find("#mobileMenu").html());
        document.title = loaded.title;
        if (addToHistory) history.pushState(null, "", page);
        restoreForm();
        setMenu(false);
        window.scrollTo({ top: 0, behavior: "instant" });
        $("#content").trigger("focus");
        startTyping();
      })
      .fail(function (xhr, reason) {
        // file:// blocks Ajax, so open the page normally
        if (reason !== "abort") window.location.href = page;
      });
  }

  $(document).on("click", "a[data-page]", function (event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (window.location.protocol === "file:") return;
    event.preventDefault();
    openPage($(this).data("page"), true);
  });

  $(window).on("popstate", function () {
    openPage(window.location.pathname.split("/").pop() || "index.html", false);
  });

  // ---------- 5. Copy email ----------
  $(document).on("click", "#copyBtn", function () {
    const button = $(this);
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText("tonni23105101443@diu.edu.bd").then(function () {
      button.text("Email Copied");
      setTimeout(function () { button.text("Copy Email"); }, 1600);
    }).catch(function () {});
  });

  // ---------- 6. Contact form ----------
  function showStatus(text, type) {
    $("#status").text(text).toggleClass("hidden", !text).data("type", type)
      .css("color", type === "error" ? "var(--error)" : "var(--success)");
  }

  // remove the error message when the visitor starts typing again
  $(document).on("input change", "#name, #email, #subject, #message", function () {
    if ($("#status").data("type") === "error") showStatus("", "idle");
  });

  $(document).on("submit", "#contactForm", function (event) {
    event.preventDefault();
    const name = $("#name").val().trim();
    const email = $("#email").val().trim();
    const subject = $("#subject").val();
    const message = $("#message").val().trim();

    if (!name || !email || !subject || !message) {
      showStatus("Please fill in your name, email, subject, and message.", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showStatus("Please enter a valid email address.", "error");
      return;
    }

    const role = $('input[name="role"]:checked').val();
    const reply = $("#wantReply").is(":checked") ? "Yes" : "No";
    const body = "Name: " + name + "\nEmail: " + email + "\nRole: " + role +
      "\nReply requested: " + reply + "\n\nMessage:\n" + message;

    showStatus("Opening Gmail compose window...", "success");

    // Open Gmail directly and prefill the recipient, subject, and message.
    const recipient = "tonni23105101443@diu.edu.bd";
    const gmailComposeUrl = "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(recipient) +
      "&su=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    window.location.href = gmailComposeUrl;
  });

  // ---------- 7. Back to top ----------
  $("#topBtn").on("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  startTyping();
});
