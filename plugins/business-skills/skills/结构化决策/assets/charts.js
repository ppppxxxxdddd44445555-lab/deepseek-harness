
var DEFAULT_PALETTE = ['#b65b3b','#d58c64','#946044','#f59e0b','#10b981','#ef4444','#d6a084','#9b5a3b'];

function _normSeries(arg1, arg2) {
  var labels, datasets;
  if (Array.isArray(arg1)) { labels = arg1; datasets = arg2; }
  else if (arg1 && typeof arg1 === 'object') { labels = arg1.labels; datasets = arg1.datasets; }
  datasets = (datasets || []).map(function(ds, i) {
    var d = ds || {};
    return {
      label: d.label || d.name || ('系列' + (i + 1)),
      values: d.data || d.values || [],
      color: d.color || (d.colors && d.colors.length === 1 ? d.colors[0] : DEFAULT_PALETTE[i % DEFAULT_PALETTE.length]),
      colors: (d.colors && d.colors.length > 1) ? d.colors : null
    };
  });
  return { labels: labels || [], datasets: datasets };
}

function _normPie(arg) {
  if (Array.isArray(arg)) {
    return arg.map(function(d, i) {
      d = d || {};
      return {
        label: d.label || d.name || ('项' + (i + 1)),
        value: d.value || d.data || 0,
        color: d.color || DEFAULT_PALETTE[i % DEFAULT_PALETTE.length]
      };
    });
  }
  if (arg && typeof arg === 'object') {
    var labels = arg.labels || [];
    var data = arg.data || arg.values || [];
    var colors = arg.colors || [];
    return labels.map(function(lbl, i) {
      return { label: lbl, value: data[i] || 0, color: colors[i] || DEFAULT_PALETTE[i % DEFAULT_PALETTE.length] };
    });
  }
  return [];
}

function _roundedBar(ctx, x, y, w, h, r) {
  if (h <= 0) return;
  r = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

function _hexToRgba(hex, a) {
  var c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(function(x){return x+x;}).join('');
  var n = parseInt(c, 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

function _smoothPath(ctx, points, tension) {
  if (points.length < 2) return;
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 2) { ctx.lineTo(points[1].x, points[1].y); return; }
  var t = tension == null ? 0.4 : tension;
  for (var i = 0; i < points.length - 1; i++) {
    var p0 = points[i - 1] || points[i];
    var p1 = points[i];
    var p2 = points[i + 1];
    var p3 = points[i + 2] || p2;
    var c1x = p1.x + (p2.x - p0.x) * t / 2;
    var c1y = p1.y + (p2.y - p0.y) * t / 2;
    var c2x = p2.x - (p3.x - p1.x) * t / 2;
    var c2y = p2.y - (p3.y - p1.y) * t / 2;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2.x, p2.y);
  }
}

function drawBar(id, arg1, arg2) {
  var canvas = document.getElementById(id);
  if (!canvas || !canvas.getContext) return;
  var p = _normSeries(arg1, arg2);
  var labels = p.labels, datasets = p.datasets;
  if (labels.length === 0 || datasets.length === 0) return;
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var padL = 60, padR = 24, padT = 24, padB = 64;
  var chartW = W - padL - padR, chartH = H - padT - padB;
  var n = labels.length, m = datasets.length;
  var groupW = chartW / n;
  var barW = Math.min(groupW * 0.72 / m, 46);
  var maxVal = 0;
  datasets.forEach(function(ds) { ds.values.forEach(function(v) { if (Math.abs(v) > maxVal) maxVal = Math.abs(v); }); });
  if (maxVal === 0) maxVal = 1;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  var steps = 5;
  for (var i = 0; i <= steps; i++) {
    var y = padT + chartH - (chartH * i / steps);
    ctx.strokeStyle = i === 0 ? '#cbd5e1' : '#eef2f7'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y); ctx.stroke();
    var tickVal = maxVal * i / steps;
    var tickStr = tickVal >= 10000 ? (tickVal/10000).toFixed(1)+'万' : tickVal >= 1 ? tickVal.toFixed(0) : tickVal.toFixed(2);
    ctx.fillStyle = '#94a3b8'; ctx.font = '500 11px -apple-system, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(tickStr, padL - 8, y + 4);
  }
  datasets.forEach(function(ds, di) {
    labels.forEach(function(lbl, li) {
      var val = ds.values[li] || 0;
      var barH = (Math.abs(val) / maxVal) * chartH;
      var offsetX = (groupW - barW * m) / 2 + di * barW;
      var x = padL + li * groupW + offsetX;
      var y = padT + chartH - barH;
      var color = (ds.colors ? ds.colors[li % ds.colors.length] : ds.color);
      var grad = ctx.createLinearGradient(x, y, x, y + barH);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color + 'cc');
      ctx.fillStyle = grad;
      _roundedBar(ctx, x + 1, y, barW - 2, barH, 4);
      if (m === 1 && barH > 16) {
        ctx.fillStyle = '#1e293b'; ctx.font = '600 10.5px -apple-system, sans-serif'; ctx.textAlign = 'center';
        var labelStr = Math.abs(val) >= 10000 ? (val/10000).toFixed(1)+'万' : Math.abs(val) >= 1 ? val.toFixed(0) : (val*100).toFixed(1)+'%';
        ctx.fillText(labelStr, x + (barW - 2) / 2, y - 5);
      }
    });
  });
  ctx.fillStyle = '#475569'; ctx.font = '500 11px -apple-system, sans-serif'; ctx.textAlign = 'center';
  labels.forEach(function(lbl, li) {
    var lines = String(lbl).split('\n');
    var cx = padL + li * groupW + groupW / 2;
    lines.forEach(function(ln, lni) { ctx.fillText(ln, cx, padT + chartH + 18 + lni * 13); });
  });
  if (m > 1) {
    var lx = padL, ly = padT + chartH + 48;
    datasets.forEach(function(ds) {
      ctx.fillStyle = ds.color; ctx.beginPath(); ctx.arc(lx + 5, ly - 4, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#475569'; ctx.textAlign = 'left'; ctx.font = '500 11px -apple-system, sans-serif';
      ctx.fillText(ds.label, lx + 14, ly);
      lx += ctx.measureText(ds.label).width + 30;
    });
  }
}

function drawLine(id, arg1, arg2) {
  var canvas = document.getElementById(id);
  if (!canvas || !canvas.getContext) return;
  var p = _normSeries(arg1, arg2);
  var labels = p.labels, series = p.datasets;
  if (labels.length === 0 || series.length === 0) return;
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var padL = 60, padR = 28, padT = 28, padB = 60;
  var chartW = W - padL - padR, chartH = H - padT - padB;
  var n = labels.length;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  var allVals = [];
  series.forEach(function(ds) { ds.values.forEach(function(v) { allVals.push(v); }); });
  var minV = Math.min.apply(null, allVals), maxV = Math.max.apply(null, allVals);
  if (minV === maxV) { minV -= 1; maxV += 1; }
  var range = maxV - minV;
  for (var i = 0; i <= 4; i++) {
    var y = padT + chartH - (chartH * i / 4);
    ctx.strokeStyle = i === 0 ? '#cbd5e1' : '#eef2f7'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y); ctx.stroke();
    var tv = minV + range * i / 4;
    var ts = tv >= 10000 ? (tv/10000).toFixed(1)+'万' : tv.toFixed(0);
    ctx.fillStyle = '#94a3b8'; ctx.font = '500 11px -apple-system, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(ts, padL - 8, y + 4);
  }
  series.forEach(function(ds) {
    var vals = ds.values;
    var pts = [];
    vals.forEach(function(v, i) {
      var x = padL + i * (chartW / Math.max(n - 1, 1));
      var y = padT + chartH - ((v - minV) / range) * chartH;
      pts.push({ x: x, y: y });
    });
    var grad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
    grad.addColorStop(0, _hexToRgba(ds.color, 0.28));
    grad.addColorStop(1, _hexToRgba(ds.color, 0.02));
    ctx.fillStyle = grad;
    ctx.beginPath();
    _smoothPath(ctx, pts, 0.4);
    ctx.lineTo(pts[pts.length - 1].x, padT + chartH);
    ctx.lineTo(pts[0].x, padT + chartH);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.shadowColor = _hexToRgba(ds.color, 0.25);
    ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.strokeStyle = ds.color; ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    _smoothPath(ctx, pts, 0.4);
    ctx.stroke();
    ctx.restore();
    pts.forEach(function(pt) {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ds.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.stroke();
    });
  });
  ctx.fillStyle = '#475569'; ctx.font = '500 11px -apple-system, sans-serif'; ctx.textAlign = 'center';
  labels.forEach(function(lbl, i) {
    ctx.fillText(lbl, padL + i * (chartW / Math.max(n - 1, 1)), padT + chartH + 18);
  });
  var lx = padL, ly = padT + chartH + 44;
  series.forEach(function(ds) {
    ctx.strokeStyle = ds.color; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(lx, ly - 5); ctx.lineTo(lx + 22, ly - 5); ctx.stroke();
    ctx.fillStyle = ds.color; ctx.beginPath(); ctx.arc(lx + 11, ly - 5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569'; ctx.font = '500 11px -apple-system, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(ds.label, lx + 28, ly);
    lx += ctx.measureText(ds.label).width + 50;
  });
}

function drawDonut(id, arg) {
  var canvas = document.getElementById(id);
  if (!canvas || !canvas.getContext) return;
  var data = _normPie(arg);
  if (data.length === 0) return;
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var hasExtLegend = !!document.getElementById(id + '_legend');
  var cx = hasExtLegend ? W / 2 : Math.min(W, H) / 2 + 8;
  var cy = H / 2;
  var r = Math.min(W, H) / 2 - 18, innerR = r * 0.6;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  var total = data.reduce(function(s, d) { return s + d.value; }, 0) || 1;
  ctx.save();
  ctx.shadowColor = 'rgba(11, 31, 58, 0.10)';
  ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  var angle = -Math.PI / 2;
  data.forEach(function(d) {
    var slice = (d.value / total) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + slice);
    ctx.closePath(); ctx.fillStyle = d.color; ctx.fill();
    angle += slice;
  });
  ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  if (!hasExtLegend) {
    var legendX = cx + r + 14;
    var legendY = cy - data.length * 11;
    ctx.font = '12px -apple-system, sans-serif'; ctx.textAlign = 'left';
    data.forEach(function(d, i) {
      var y = legendY + i * 22;
      ctx.fillStyle = d.color; ctx.fillRect(legendX, y - 9, 12, 12);
      ctx.fillStyle = '#374151';
      var pct = (d.value / total * 100).toFixed(1);
      ctx.fillText(d.label + '  ' + pct + '%', legendX + 18, y);
    });
  } else {
    var legend = document.getElementById(id + '_legend');
    legend.innerHTML = data.map(function(d) {
      var pct = (d.value / total * 100).toFixed(1);
      return '<div style="display:flex;align-items:center;gap:7px;margin:5px 0;">'
        + '<span style="width:13px;height:13px;border-radius:3px;background:' + d.color + ';display:inline-block;flex-shrink:0;"></span>'
        + '<span>' + d.label + ' <strong>' + pct + '%</strong></span></div>';
    }).join('');
  }
}
