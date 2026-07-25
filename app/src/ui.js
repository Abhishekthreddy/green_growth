/* ------------------------------------------------------------------
   ui.js — formatting helpers and small shared pieces of markup.
------------------------------------------------------------------- */
window.CPA = window.CPA || {};
(function (NS) {
  'use strict';

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function money(n, withCents) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    var opts = withCents
      ? { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      : { minimumFractionDigits: 0, maximumFractionDigits: 0 };
    return '$' + Number(n).toLocaleString('en-US', opts);
  }

  // The value the AI first put on the return. Never overwritten by a
  // correction — a conflict the AI refused to resolve simply has none.
  function originalValue(f) {
    var v = f.originalAiValue !== undefined ? f.originalAiValue : f.aiValue;
    return (v === null || v === undefined) ? null : v;
  }

  function originalLabel(f) {
    var v = originalValue(f);
    return v === null ? 'No value placed by the AI' : money(v);
  }

  function parseMoney(s) {
    var n = parseFloat(String(s).replace(/[^0-9.\-]/g, ''));
    return isNaN(n) ? null : n;
  }

  function time(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }

  function dayLabel(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var today = new Date();
    var same = d.toDateString() === today.toDateString();
    return same ? 'Today' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function stamp(ts) {
    return dayLabel(ts) + ' · ' + time(ts);
  }

  function minutes(m) {
    if (m <= 0) return 'Nothing left to review';
    if (m < 60) return '~' + m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return '~' + h + ' hr' + (r ? ' ' + r + ' min' : '');
  }

  function pill(status, extraClass) {
    var meta = NS.store.STATUS[status];
    if (!meta) return '';
    return '<span class="pill pill--' + meta.tone + ' ' + (extraClass || '') + '">' +
      '<span class="pill__dot"></span>' + esc(meta.label) + '</span>';
  }

  var CONFIDENCE = {
    high: { label: 'High confidence', level: 3, tone: 'high', blurb: 'The value was read cleanly and the supporting checks passed.' },
    medium: { label: 'Medium confidence', level: 2, tone: 'medium', blurb: 'The value is supported, but at least one judgement call was involved.' },
    low: { label: 'Low confidence', level: 1, tone: 'low', blurb: 'Something about the source could not be confirmed.' },
    none: { label: 'Not established', level: 0, tone: 'none', blurb: 'The AI did not place a supported value on the return.' }
  };

  function confidenceMeter(level) {
    var c = CONFIDENCE[level] || CONFIDENCE.none;
    var bars = '';
    for (var i = 1; i <= 3; i++) {
      bars += '<span class="meter__bar' + (i <= c.level ? ' is-on' : '') + '"></span>';
    }
    return '<span class="meter meter--' + c.tone + '">' + bars + '</span>';
  }

  function avatar(actor) {
    var cls = actor && actor.initials === 'AI' ? 'avatar--ai' : (actor && actor.initials === 'SY' ? 'avatar--sys' : 'avatar--user');
    return '<span class="avatar ' + cls + '">' + esc(actor ? actor.initials : '?') + '</span>';
  }

  var ICONS = {
    check: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5l4 4 8-9"/></svg>',
    edit: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 3.5l3 3L7 16H4v-3z"/></svg>',
    flag: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17V3.5h9l-1.6 3.2L14 10H5"/></svg>',
    arrow: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h11M11 5.5l4.5 4.5L11 14.5"/></svg>',
    calc: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="12" height="15" rx="2"/><path d="M7 6h6M7 10h1.5M7 13.5h1.5M11 10h2M11 13.5h2"/></svg>',
    doc: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 2.5H6a1.5 1.5 0 00-1.5 1.5v12A1.5 1.5 0 006 17.5h8a1.5 1.5 0 001.5-1.5V6.5z"/><path d="M11.5 2.5v4h4"/></svg>',
    chevron: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5l5.5 5.5L7 15.5"/></svg>',
    clock: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="7.2"/><path d="M10 6v4.3l2.6 1.6"/></svg>',
    alert: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.2l7 12.3H3z"/><path d="M10 8v3.2M10 13.6v.1"/></svg>',
    search: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9" r="5.4"/><path d="M13.2 13.2L17 17"/></svg>',
    history: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 10a6.6 6.6 0 106.6-6.6A6.6 6.6 0 004.6 6"/><path d="M3.2 3.2v3h3"/><path d="M10 6.6V10l2.4 1.5"/></svg>',
    link: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8.2 11.8a3 3 0 004.3 0l2.4-2.4a3 3 0 10-4.3-4.3l-.9.9"/><path d="M11.8 8.2a3 3 0 00-4.3 0l-2.4 2.4a3 3 0 104.3 4.3l.9-.9"/></svg>',
    close: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15"/></svg>',
    plus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M10 4.5v11M4.5 10h11"/></svg>',
    minus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4.5 10h11"/></svg>'
  };

  function icon(name, cls) {
    return '<span class="icon ' + (cls || '') + '">' + (ICONS[name] || '') + '</span>';
  }

  function progressRing(percent, size) {
    size = size || 132;
    var r = (size - 14) / 2;
    var c = 2 * Math.PI * r;
    var off = c * (1 - percent / 100);
    return '' +
      '<svg class="ring" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' +
      '<circle class="ring__track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="10"/>' +
      '<circle class="ring__value" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="10" ' +
      'stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" stroke-linecap="round" ' +
      'transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '</svg>';
  }

  NS.ui = {
    esc: esc,
    money: money,
    originalValue: originalValue,
    originalLabel: originalLabel,
    parseMoney: parseMoney,
    time: time,
    dayLabel: dayLabel,
    stamp: stamp,
    minutes: minutes,
    pill: pill,
    CONFIDENCE: CONFIDENCE,
    confidenceMeter: confidenceMeter,
    avatar: avatar,
    icon: icon,
    progressRing: progressRing
  };
})(window.CPA);
