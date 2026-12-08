/* Bangladesh UHIS chart theme - load right after chart.umd.min.js on any page with charts.
 *
 * Keeps signed-in dashboards visually in step with the public site: Poppins,
 * muted axis text, quiet gridlines, and the public palette instead of
 * Bootstrap's stock blue/purple/cyan. Templates keep writing whatever colours
 * they already use; a tiny plugin remaps the Bootstrap defaults (hex and rgba)
 * to the brand palette at chart-init time, so no template needs editing.
 */
(function () {
  if (!window.Chart) return;
  var dark = document.documentElement.getAttribute('data-bs-theme') === 'dark';

  // Signed-in app (no data-ut-theme): the #2514BE house palette from app.css.
  // Primary vs success are split by lightness (deep navy / MDT green) so the
  // two common series - Created vs Resolved - never read as the same colour.
  var APP = !document.documentElement.hasAttribute('data-ut-theme');
  var HOUSE = APP && {
    '#0d6efd': dark ? '#BCB5F7' : '#2514BE',   // primary   → house
    '#198754': dark ? '#54CC90' : '#00A372',   // success   → MDT green
    '#20c997': '#6165DE',                      // teal      → house 400
    '#6f42c1': '#B5501F',                      // purple    → ochre
    '#6610f2': '#B5501F',                      // indigo    → ochre
    '#dc3545': dark ? '#D26668' : '#A8383A',   // danger    → brick
    '#fd7e14': '#B5501F',                      // orange    → ochre
    '#ffc107': '#EB956A',                      // warning   → MDT coral
    '#0dcaf0': dark ? '#6F9BBA' : '#3E6A88',   // info      → slate
    '#6c757d': '#8a8681',                      // secondary → warm grey
    '#d63384': '#8E5A74'                       // pink      → muted plum
  };
  var HOUSE_RGB = APP && {
    '13,110,253': dark ? '188,181,247' : '37,20,190', '25,135,84': dark ? '84,204,144' : '0,163,114',
    '111,66,193': '181,80,31', '220,53,69': dark ? '210,102,104' : '168,56,58',
    '253,126,20': '181,80,31', '255,193,7': '235,149,106',
    '13,202,240': dark ? '111,155,186' : '62,106,136', '108,117,125': '138,134,129'
  };

  // Bootstrap default → Bangladesh UHIS public palette
  var MAP = HOUSE || {
    '#0d6efd': '#4A40CF',   // primary blue  → house green
    '#198754': '#2a9d8f',   // success green → teal
    '#20c997': '#2a9d8f',   // teal          → teal
    '#6f42c1': '#C35721',   // purple        → MDT burnt orange
    '#6610f2': '#C35721',   // indigo        → MDT burnt orange
    '#dc3545': '#e63946',   // danger        → public red
    '#fd7e14': '#e07a2f',   // orange        → public orange
    '#ffc107': '#e9a23b',   // warning       → amber
    '#0dcaf0': '#457b9d',   // info cyan     → steel blue
    '#6c757d': '#8a8681',   // secondary     → warm grey
    '#d63384': '#b5446e'    // pink          → muted rose
  };
  var RGB = HOUSE_RGB || {
    '13,110,253': '74,64,207', '25,135,84': '42,157,143', '111,66,193': '195,87,33',
    '220,53,69': '230,57,70', '253,126,20': '224,122,47', '255,193,7': '233,162,59',
    '13,202,240': '69,123,157', '108,117,125': '138,134,129'
  };

  function remap(c) {
    if (typeof c !== 'string') return c;
    var lower = c.trim().toLowerCase();
    if (MAP[lower]) return MAP[lower];
    var m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)$/.exec(lower);
    if (m) {
      var key = m[1] + ',' + m[2] + ',' + m[3];
      if (RGB[key]) return (m[4] ? 'rgba(' : 'rgb(') + RGB[key] + (m[4] || '') + ')';
    }
    return c;
  }
  function remapProp(v) { return Array.isArray(v) ? v.map(remap) : remap(v); }

  Chart.register({
    id: 'utawalaTheme',
    beforeInit: function (chart) {
      var ds = (chart.config.data && chart.config.data.datasets) || [];
      ds.forEach(function (d) {
        ['backgroundColor', 'borderColor', 'pointBackgroundColor', 'pointBorderColor', 'hoverBackgroundColor']
          .forEach(function (k) { if (d[k] != null) d[k] = remapProp(d[k]); });
      });
      // Horizontal bars: Chart.js under-measures Poppins' wide glyphs for the
      // category axis, clipping the first letters ("hatsapp"). Add headroom.
      var opts = chart.config.options || (chart.config.options = {});
      if (opts.indexAxis === 'y') {
        opts.scales = opts.scales || {};
        var y = opts.scales.y = opts.scales.y || {};
        var prev = y.afterFit;
        y.afterFit = function (s) { if (prev) prev(s); s.width += 14; };
      }
    }
  });

  var d = Chart.defaults;
  d.font.family = "'Poppins', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  d.font.size = 11.5;
  d.color = dark ? '#a8a5a0' : '#6f6d6a';
  d.borderColor = dark ? 'rgba(255,255,255,.08)' : 'rgba(20,19,18,.07)';
  if (d.plugins && d.plugins.legend) {
    d.plugins.legend.labels.usePointStyle = true;
    d.plugins.legend.labels.boxWidth = 8;
    d.plugins.legend.labels.boxHeight = 8;
  }
  if (d.plugins && d.plugins.tooltip) {
    d.plugins.tooltip.backgroundColor = 'rgba(20,19,18,.92)';
    d.plugins.tooltip.padding = 10;
    d.plugins.tooltip.cornerRadius = 8;
    d.plugins.tooltip.titleFont = { weight: '600' };
  }
  // Charts measure axis labels at creation; if Poppins hasn't finished loading
  // yet they measure the fallback font and clip ("hatsapp"). Re-layout every
  // chart once web fonts are ready.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      Object.values(Chart.instances || {}).forEach(function (c) { try { c.update('none'); } catch (e) {} });
    });
  }
  d.layout = d.layout || {};
  d.layout.padding = { left: 4, right: 8, top: 4, bottom: 0 };

  if (d.elements) {
    if (d.elements.arc) { d.elements.arc.borderWidth = 2; d.elements.arc.borderColor = dark ? '#1b1b1b' : '#ffffff'; }
    if (d.elements.bar) d.elements.bar.borderRadius = 6;
    if (d.elements.line) d.elements.line.borderWidth = 2;
    if (d.elements.point) d.elements.point.radius = 0;
  }
})();
