/*
    Quick Sack Calculator. 2021.
    https://github.com/myogpatterns/myogpatterns.github.io
    Calculate fabric pattern sizes for rectangular bottom stuff sack
    Rewritten in vanilla JS (no jQuery / util.js dependency).
*/

(function () {
  function roundToEighthInch(number) {
    const fractions = ['1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'];

    const rounded = Math.abs(Math.round(number * 8) / 8);
    const int = Math.floor(rounded);
    const decimal = rounded - int;

    const fractionalString = decimal !== 0 ? ' ' + fractions[(decimal * 8) - 1] : '';
    return (number < 0 ? '-' : '') + (int !== 0 ? int : '') + fractionalString || '0';
  }

  function getNumberFromField(id) {
    const el = document.getElementById(id);
    if (!el) return 0;
    const value = parseFloat(el.value);
    return isNaN(value) ? 0 : value;
  }

  function getIsMetric() {
    const checked = document.querySelector('input[name="units"]:checked');
    return checked ? checked.value === '1' : false;
  }

  function formatValue(isMetric, value) {
    if (isMetric) return value.toFixed(1) + ' cm';
    return roundToEighthInch(value) + ' in.';
  }

  function calculate() {
    const isMetric = getIsMetric();
    const bottomLength = getNumberFromField('bottomLength');
    const bottomWidth = getNumberFromField('bottomWidth');
    const height = getNumberFromField('height');

    if (bottomLength <= 0 || bottomWidth <= 0 || height <= 0) return;

    const { cordChannelHeight, hem, sA, cordLengthAdded } = isMetric ?
      { cordChannelHeight: 4, hem: 1, sA: 1, cordLengthAdded: 15 } :
      { cordChannelHeight: 1.5, hem: 0.5, sA: 0.5, cordLengthAdded: 6 };

    let patternHeight;

    // add material so top will close when bW is much wider than channel
    if (bottomWidth > (2.5 * cordChannelHeight)) {
      // adds (1/2bW - cordChannelHeight) to top of patternHeight to make up additional width
      patternHeight = height + bottomWidth - cordChannelHeight + (2 * sA);
    } else {
      // 1/2bW is the corner cut off bottom to make rectangular
      patternHeight = height + (0.5 * bottomWidth) + (2 * sA);
    }

    const patternLength = (2 * bottomLength) + (2 * bottomWidth) + (2 * sA);

    const outputFields = {
      patternLength,
      patternHeight,
      channelLength: (2 * bottomLength) + (2 * bottomWidth) + (2 * hem),      //hem on each end
      channelHeight: (2 * cordChannelHeight) + (2 * sA),      // SA on top and bottom
      sA,
      bottomWidth,
      halfBottomWidth: bottomWidth / 2,
      bottomLength,
      cordLength: patternLength + cordLengthAdded,
    };

    for (const [name, value] of Object.entries(outputFields)) {
      document.querySelectorAll('.' + name).forEach(function (el) {
        el.textContent = formatValue(isMetric, value);
      });
    }
  }

  function init() {
    document.querySelectorAll('input.dimension').forEach(function (el) {
      el.addEventListener('input', calculate);
      el.addEventListener('change', calculate);
    });
    const form = document.querySelector('form');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
      });
    }
    const btn = document.querySelector('form button[type="button"]');
    if (btn) btn.addEventListener('click', function (event) {
      event.preventDefault();
      calculate();
    });
    calculate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
