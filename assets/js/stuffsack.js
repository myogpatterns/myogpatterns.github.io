/*
    Stuff Sack Calculator. 2020.
    https://github.com/myogpatterns/myogpatterns.github.io
    Calculate fabric pattern sizes for round bottom stuff sack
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
    const diameter = getNumberFromField('diameter');
    const height = getNumberFromField('height');

    if (diameter <= 0 || height <= 0) return;

    const { channelSa, sA, cordLengthAdded } = isMetric ?
      { channelSa: 4, sA: 1, cordLengthAdded: 15 } :
      { channelSa: 1.5, sA: 0.375, cordLengthAdded: 6 };

    const patternDiameter = diameter + (2 * sA);
    const patternWidth = (Math.PI * diameter) + (2 * sA);

    const outputFields = {
      patternDiameter,
      patternRadius: patternDiameter / 2,
      patternWidth,
      sA,
      patternHeight: height + sA + (0.5 * diameter) + channelSa,
      cordLength: patternWidth + cordLengthAdded,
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
