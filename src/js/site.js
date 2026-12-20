(function () {
  var top = document.querySelector("[data-top]");
  if (top) {
    var onScroll = function () { top.classList.toggle("on", window.scrollY > 40); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  var form = document.querySelector("[data-form]");
  if (form) {
    var status = form.querySelector("[data-form-status]");
    form.addEventListener("submit", function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      status.textContent = form.dataset.sending;
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString(),
      })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          status.textContent = form.dataset.sent;
        })
        .catch(function () { status.textContent = form.dataset.failed; })
        .then(function () { button.disabled = false; });
    });
  }
})();
