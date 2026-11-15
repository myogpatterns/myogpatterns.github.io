/* Vanilla lightbox — opt-in via data-lightbox on any <img> or wrapper <a>. Replaces poprox. */
(function() {
  var dialogs = {};

  function getDialog(id) {
    if (dialogs[id]) return dialogs[id];

    var existing = document.getElementById(id);
    var d;
    if (existing) {
      d = existing;
    } else {
      d = document.createElement('dialog');
      d.id = id;
      d.className = 'lightbox';
      d.innerHTML =
        '<button class="lightbox-close" aria-label="Close lightbox">×</button>' +
        '<div class="lightbox-content">' +
        '<button class="lightbox-prev" aria-label="Previous image">‹</button>' +
        '<img class="lightbox-img" src="" alt="">' +
        '<button class="lightbox-next" aria-label="Next image">›</button>' +
        '<p class="lightbox-caption"></p>' +
        '</div>';
      document.body.appendChild(d);
    }

    var closeBtn = d.querySelector('.lightbox-close');
    closeBtn.addEventListener('click', function() { d.close(); });

    var prevBtn = d.querySelector('.lightbox-prev');
    var nextBtn = d.querySelector('.lightbox-next');

    prevBtn.addEventListener('click', function() { navigate(d, -1); });
    nextBtn.addEventListener('click', function() { navigate(d, 1); });

    dialogs[id] = d;
    return d;
  }

  function navigate(d, delta) {
    if (!d._currentGroup) return;
    var elements = document.querySelectorAll('[data-lightbox="' + d._currentGroup + '"]');
    var arr = Array.from(elements);
    d._currentIndex = (d._currentIndex + delta + arr.length) % arr.length;
    loadImage(d, arr[d._currentIndex]);
    d.showModal();
  }

  function loadImage(d, el) {
    var imgEl = el.tagName === 'IMG' ? el : el.querySelector('img');
    var src = el.tagName === 'A' ? el.href : (imgEl ? imgEl.src : el.src);
    var dialogImg = d.querySelector('.lightbox-img');
    var caption = d.querySelector('.lightbox-caption');
    if (dialogImg) {
      dialogImg.src = src;
      dialogImg.alt = imgEl ? (imgEl.alt || '') : '';
    }
    if (caption) {
      caption.textContent = el.dataset.caption || (imgEl ? imgEl.title || imgEl.alt : '') || '';
    }
  }

  document.querySelectorAll('[data-lightbox]').forEach(function(el) {
    var group = el.dataset.lightbox;
    var dialog = getDialog(group);

    el.addEventListener('click', function(e) {
      if (el.tagName === 'A') e.preventDefault();
      var elements = document.querySelectorAll('[data-lightbox="' + group + '"]');
      var arr = Array.from(elements);
      dialog._currentIndex = arr.indexOf(el);
      dialog._currentGroup = group;
      loadImage(dialog, el);
      dialog.showModal();
    });
  });

  // Click outside dialog (on backdrop) to close
  document.addEventListener('click', function(e) {
    if (e.target.tagName === 'DIALOG' && e.target.classList.contains('lightbox') && e.target.open) {
      e.target.close();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', function(e) {
    var dialog = document.querySelector('dialog.lightbox[open]');
    if (!dialog) return;
    if (e.key === 'Escape') {
      dialog.close();
    } else if (e.key === 'ArrowLeft') {
      var btn = dialog.querySelector('.lightbox-prev');
      if (btn) btn.click();
    } else if (e.key === 'ArrowRight') {
      var btn = dialog.querySelector('.lightbox-next');
      if (btn) btn.click();
    }
  });
})();
