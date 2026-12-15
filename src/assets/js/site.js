/* Dev mode for ad slot labels: add ?dev=ads to any URL. Nothing else runs. */
(function () {
  try {
    if (/[?&]dev=ads(&|$)/.test(location.search)) document.body.classList.add("dev");
  } catch (e) {}
})();
