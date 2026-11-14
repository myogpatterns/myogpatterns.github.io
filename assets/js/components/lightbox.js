/* Vanilla lightbox — opt-in via data-lightbox on any . Replaces poprox. */
(function () {
  function openLightbox(img) {
    const dialog = img.dataset.lightbox ? document.getElementById(img.dataset.lightbox) : null;
    if (!dialog || typeof dialog.showModal !== 'function') return;

    const lightboxImg = dialog.querySelector('.lightbox-img') || dialog.querySelector('img');
    const caption = dialog.querySelector('.lightbox-caption');

    if (lightboxImg) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
    }
    if (caption) caption.textContent = img.dataset.caption || '';

    dialog.showModal();
  }

  document.querySelectorAll('[data-lightbox]').forEach(function (img) {
    img.addEventListener('click', function () {
      openLightbox(img);
    });
  });

  document.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.querySelectorAll('[data-lightbox-close], .lightbox-close, [command="close"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        dialog.close();
      });
    });
  });
})();
