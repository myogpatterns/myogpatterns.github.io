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

    const { rollTop, hem, sA } = isMetric ?
      { rollTop: 12, hem: 4, sA: 1.5 } :
      { rollTop: 4.5, hem: 1.5, sA: 5 / 8 };

    const rollTopHeight = rollTop + hem;

    // add material so top will close when bottomWidth is wide
    let patternHeight;
    if (bottomWidth > 3) {
      // adds (1/2bW) to top of fabricH to make up additional width
      patternHeight = height + bottomWidth + sA + rollTopHeight;
    } else {
      // 1/2bW is the corner cut off bottom to make rectangular
      patternHeight = height + (0.5 * bottomWidth) + sA + rollTopHeight;
    }

    const outputFields = {
      patternLength: (2 * bottomLength) + (2 * bottomWidth) + (2 * sA),
      patternHeight,
      webbingLength: bottomLength + bottomWidth + (4 * hem), //adds hem on each end to fold under
      halfBottomWidth: bottomWidth / 2,
      halfTop: bottomLength + bottomWidth,
      bottomLength,
      bottomWidth,
      sA,
      hem,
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
