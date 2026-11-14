/*
    Build Gallery Hide/Show. 2022.
    https://github.com/myogpatterns/myogpatterns.github.io
    Hides a bunch of images until button click
    Rewritten in vanilla JS (no jQuery dependency).

    div id #build_gallery / #style_gallery
*/

(function () {
  function setupToggle(buttonId, targetId) {
    const button = document.getElementById(buttonId);
    const target = document.getElementById(targetId);
    if (!button || !target) return;

    button.setAttribute('aria-controls', targetId);
    button.setAttribute('aria-expanded', String(target.style.display !== 'none'));

    button.addEventListener('click', function () {
      const currentlyHidden = target.style.display === 'none';
      target.style.display = currentlyHidden ? '' : 'none';
      button.classList.toggle('fa-angle-down');
      button.classList.toggle('fa-angle-up');
      button.setAttribute('aria-expanded', String(!currentlyHidden));
    });
  }

  setupToggle('toggle_style_gallery_button', 'style_gallery');
  setupToggle('toggle_build_gallery_button', 'build_gallery');
})();
