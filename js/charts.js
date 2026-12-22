/* ============================================================================
   Minimal, Interactive SVG Charts (Zero CDN Dependencies)
   Only 2 meaningful dashboard charts: Sentiment Donut + Feedback Trend Area
   ============================================================================ */
window.PMCopilot = window.PMCopilot || {};

(function () {
  function renderTrendChart(containerId, data) {
    const el = document.getElementById(containerId);
    if (!el || !data || !data.length) return;

    const w = 640;
    const h = 230;
    const pad = { top: 20, right: 20, bottom: 34, left: 40 };
    const innerW = w - pad.left - pad.right;
    const innerH = h - pad.top - pad.bottom;

    const maxVal = Math.max.apply(null, data.map(function (d) { return Math.max(d.reviews, d.issues); }));
    const yMax = Math.ceil((maxVal + 30) / 50) * 50;

    function xPos(i) {
      return pad.left + (innerW / (data.length - 1 || 1)) * i;
    }
    function yPos(val) {
      return pad.top + innerH - (val / yMax) * innerH;
    }

    const revPoints = data.map(function (d, i) { return xPos(i) + ',' + yPos(d.reviews); }).join(' ');
    const issPoints = data.map(function (d, i) { return xPos(i) + ',' + yPos(d.issues); }).join(' ');

    const revArea = 'M ' + xPos(0) + ',' + (pad.top + innerH) + ' L ' +
      data.map(function (d, i) { return xPos(i) + ',' + yPos(d.reviews); }).join(' L ') +
      ' L ' + xPos(data.length - 1) + ',' + (pad.top + innerH) + ' Z';

    const gridSteps = 4;
    let gridSvg = '';
    for (let s = 0; s <= gridSteps; s++) {
      const val = Math.round((yMax / gridSteps) * s);
      const y = yPos(val);
      gridSvg += '<line x1="' + pad.left + '" y1="' + y + '" x2="' + (w - pad.right) + '" y2="' + y + '" stroke="#e8efe8" stroke-width="1" />' +
        '<text x="' + (pad.left - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#6c7d75">' + val + '</text>';
    }

    let xLabels = '';
    let dotsSvg = '';
    data.forEach(function (d, i) {
      const x = xPos(i);
      const yr = yPos(d.reviews);
      const yi = yPos(d.issues);
      xLabels += '<text x="' + x + '" y="' + (h - 10) + '" text-anchor="middle" font-size="11.5" fill="#6c7d75">' + d.month + '</text>';
      dotsSvg +=
        '<circle cx="' + x + '" cy="' + yr + '" r="4.5" fill="#183D32" stroke="#fff" stroke-width="2" />' +
        '<circle cx="' + x + '" cy="' + yi + '" r="4" fill="#6e8767" stroke="#fff" stroke-width="2" />' +
        '<rect class="trend-hover-zone" data-idx="' + i + '" x="' + (x - 28) + '" y="' + pad.top + '" width="56" height="' + innerH + '" fill="transparent" style="cursor:pointer;" />';
    });

    el.innerHTML =
      '<div class="chart-container">' +
        '<svg class="chart-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Feedback and issue trend chart">' +
          '<defs>' +
            '<linearGradient id="pmRevGrad" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="#183D32" stop-opacity="0.18"/>' +
              '<stop offset="100%" stop-color="#183D32" stop-opacity="0.01"/>' +
            '</linearGradient>' +
          '</defs>' +
          gridSvg +
          '<path d="' + revArea + '" fill="url(#pmRevGrad)" />' +
          '<polyline points="' + revPoints + '" fill="none" stroke="#183D32" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />' +
          '<polyline points="' + issPoints + '" fill="none" stroke="#6e8767" stroke-width="2.2" stroke-dasharray="5 4" stroke-linejoin="round" stroke-linecap="round" />' +
          xLabels +
          dotsSvg +
        '</svg>' +
        '<div class="chart-tooltip" id="' + containerId + '-tooltip"></div>' +
      '</div>';

    const tooltip = document.getElementById(containerId + '-tooltip');
    const container = el.querySelector('.chart-container');
    el.querySelectorAll('.trend-hover-zone').forEach(function (zone) {
      zone.addEventListener('mouseenter', function () {
        const idx = Number(zone.getAttribute('data-idx'));
        const item = data[idx];
        const rect = zone.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        tooltip.innerHTML =
          '<strong>' + item.month + ' 2026</strong><br/>' +
          'Reviews: ' + item.reviews + '<br/>' +
          'Flagged Issues: ' + item.issues;
        tooltip.style.left = (rect.left - cRect.left + rect.width / 2) + 'px';
        tooltip.style.top = (Math.max(36, yPos(item.reviews) * (cRect.height / h))) + 'px';
        tooltip.classList.add('visible');
      });
      zone.addEventListener('mouseleave', function () {
        tooltip.classList.remove('visible');
      });
    });
  }

  function renderSentimentDonut(containerId, counts) {
    const el = document.getElementById(containerId);
    if (!el) return;

    const total = Math.max(counts.total, 1);
    const pPos = counts.positive / total;
    const pNeu = counts.neutral / total;
    const pNeg = counts.negative / total;

    const size = 170;
    const r = 64;
    const circ = 2 * Math.PI * r;

    const lenPos = pPos * circ;
    const lenNeu = pNeu * circ;
    const lenNeg = pNeg * circ;

    const offPos = 0;
    const offNeu = -lenPos;
    const offNeg = -(lenPos + lenNeu);

    function pct(val) {
      return Math.round((val / total) * 100);
    }

    el.innerHTML =
      '<div class="donut-layout">' +
        '<div class="donut-svg-wrap">' +
          '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Sentiment distribution donut chart">' +
            '<circle cx="85" cy="85" r="' + r + '" fill="none" stroke="#eef3ed" stroke-width="20"/>' +
            '<g transform="rotate(-90 85 85)">' +
              '<circle cx="85" cy="85" r="' + r + '" fill="none" stroke="#1e6b4b" stroke-width="20" stroke-dasharray="' + lenPos + ' ' + circ + '" stroke-dashoffset="' + offPos + '" />' +
              '<circle cx="85" cy="85" r="' + r + '" fill="none" stroke="#9aa8a0" stroke-width="20" stroke-dasharray="' + lenNeu + ' ' + circ + '" stroke-dashoffset="' + offNeu + '" />' +
              '<circle cx="85" cy="85" r="' + r + '" fill="none" stroke="#c0473c" stroke-width="20" stroke-dasharray="' + lenNeg + ' ' + circ + '" stroke-dashoffset="' + offNeg + '" />' +
            '</g>' +
          '</svg>' +
          '<div class="donut-center">' +
            '<span class="donut-center-value">' + counts.total + '</span>' +
            '<span class="donut-center-label">Total Reviews</span>' +
          '</div>' +
        '</div>' +
        '<div class="donut-stats">' +
          '<div class="donut-stat-row">' +
            '<div class="donut-stat-head"><span class="legend-item"><span class="legend-swatch" style="background:#1e6b4b;"></span>Positive</span><strong>' + counts.positive + ' (' + pct(counts.positive) + '%)</strong></div>' +
            '<div class="progress-bar"><div class="progress-fill pos" style="width:' + pct(counts.positive) + '%"></div></div>' +
          '</div>' +
          '<div class="donut-stat-row">' +
            '<div class="donut-stat-head"><span class="legend-item"><span class="legend-swatch" style="background:#9aa8a0;"></span>Neutral</span><strong>' + counts.neutral + ' (' + pct(counts.neutral) + '%)</strong></div>' +
            '<div class="progress-bar"><div class="progress-fill sage" style="width:' + pct(counts.neutral) + '%"></div></div>' +
          '</div>' +
          '<div class="donut-stat-row">' +
            '<div class="donut-stat-head"><span class="legend-item"><span class="legend-swatch" style="background:#c0473c;"></span>Negative</span><strong>' + counts.negative + ' (' + pct(counts.negative) + '%)</strong></div>' +
            '<div class="progress-bar"><div class="progress-fill neg" style="width:' + pct(counts.negative) + '%"></div></div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  window.PMCopilot.charts = {
    renderTrendChart: renderTrendChart,
    renderSentimentDonut: renderSentimentDonut
  };
})();
