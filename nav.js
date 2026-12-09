(function () {
  var nav = document.querySelector(".site-nav");
  if (!nav) return;

  var SHOW_SCROLL_Y = 24;

  function updateNavVisibility() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (y > SHOW_SCROLL_Y) {
      nav.classList.add("site-nav--visible");
    } else {
      nav.classList.remove("site-nav--visible");
    }
  }

  window.addEventListener("scroll", updateNavVisibility, { passive: true });
  window.addEventListener("hashchange", updateNavVisibility, { passive: true });
  updateNavVisibility();
})();
