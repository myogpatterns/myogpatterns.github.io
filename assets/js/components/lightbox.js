/* Vanilla lightbox — opt-in via data-lightbox on any  or wrapper <a>. Replaces poprox. */
(function() {
  var dialogs = {};
  var YOUTUBE_REGEX = /(?:youtube\.com\/(?:embed\/|watch\?v=|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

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
        '<div class="lightbox-content">' +
        '<button class="lightbox-prev" aria-label="Previous image">‹</button>' +
        '<div class="lightbox-media"></div>' +
        '<button class="lightbox-next" aria-label="Next image">›</button>' +
        '<p class="lightbox-caption"></p>' +
        '</div>';
      document.body.appendChild(d);
    }

    var prevBtn = d.querySelector('.lightbox-prev');
    var nextBtn = d.querySelector('.lightbox-next');

    prevBtn.addEventListener('click', function() { navigate(d, -1); });
    nextBtn.addEventListener('click', function() { navigate(d, 1); });

    d.addEventListener('close', function() { pauseMedia(d); });

    dialogs[id] = d;
    return d;
  }

  function youtubeId(url) {
    var match = String(url).match(YOUTUBE_REGEX);
    return match ? match[1] : null;
  }

  function embedSize(el) {
    var raw = el.dataset.lightboxSize || el.dataset.poptrox || '';
    var m = String(raw).match(/(\d+)\s*[xX]\s*(\d+)/);
    if (!m) return { w: 560, h: 315 };
    return { w: parseInt(m[1], 10), h: parseInt(m[2], 10) };
  }

  function navigate(d, delta) {
    if (!d._currentGroup) return;
    var elements = document.querySelectorAll('[data-lightbox="' + d._currentGroup + '"]');
    var arr = Array.from(elements);
    d._currentIndex = (d._currentIndex + delta + arr.length) % arr.length;
    loadMedia(d, arr[d._currentIndex]);
    d.showModal();
  }

  function loadMedia(d, el) {
    var media = d.querySelector('.lightbox-media');
    var caption = d.querySelector('.lightbox-caption');
    var src = el.tagName === 'A' ? el.href : (el.src || '');
    var videoId = youtubeId(src);
    var imgEl = el.tagName === 'IMG' ? el : el.querySelector('img');
    var label = imgEl ? (imgEl.alt || '') : '';

    media.innerHTML = '';
    if (videoId) {
      var size = embedSize(el);
      var iframe = document.createElement('iframe');
      iframe.width = size.w;
      iframe.height = size.h;
      iframe.src = 'https://www.youtube.com/embed/' + videoId + '?rel=0';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.setAttribute('aria-label', label);
      iframe.style.display = 'block';
      iframe.style.width = '100%';
      iframe.style.height = 'auto';
      iframe.style.maxHeight = '85vh';
      iframe.style.aspectRatio = size.w + ' / ' + size.h;
      iframe.style.border = '0';
      iframe.style.margin = '0 auto';
      media.appendChild(iframe);
    } else {
      var img = document.createElement('img');
      img.className = 'lightbox-img';
      img.src = src;
      img.alt = label;
      media.appendChild(img);
    }
    if (caption) {
      caption.textContent = el.dataset.caption || (imgEl ? imgEl.title || imgEl.alt : '') || '';
    }
  }

  function pauseMedia(d) {
    var media = d.querySelector('.lightbox-media');
    if (!media) return;
    media.querySelectorAll('iframe').forEach(function(iframe) {
      try {
        iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
      } catch (err) {}
    });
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
      loadMedia(dialog, el);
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
