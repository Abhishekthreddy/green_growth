/* ------------------------------------------------------------------
   views.js — the three screens: review dashboard, three-panel review
   workspace (field list / field detail / source document), and the
   return-level activity log.
------------------------------------------------------------------- */
window.CPA = window.CPA || {};
(function (NS) {
  'use strict';

  var U = NS.ui, S, D;
  function init() { S = NS.store; D = NS.data; }

  var esc = function (s) { return NS.ui.esc(s); };

  /* =================================================================
     Shared bits
  ================================================================== */

  function fieldValueShort(f) {
    if (f.status === 'conflict' && f.conflict) {
      return f.conflict.options.map(function (o) { return U.money(o.value); }).join(' / ');
    }
    return U.money(f.value);
  }

  function sectionLabel(id) {
    for (var i = 0; i < D.SECTIONS.length; i++) if (D.SECTIONS[i].id === id) return D.SECTIONS[i].label;
    return id;
  }

  function appHeader() {
    var st = S.state;
    var c = S.counts();
    return '' +
      '<header class="topbar">' +
        '<div class="topbar__brand">' +
          '<span class="logo">GG</span>' +
          '<span class="topbar__brandtext"><b>GreenGrowth CPAs</b><i>Source document traceability</i></span>' +
        '</div>' +
        '<nav class="topbar__nav">' +
          '<button class="navlink' + (st.view === 'dashboard' ? ' is-active' : '') + '" data-action="go" data-view="dashboard">Return overview</button>' +
          '<button class="navlink' + (st.view === 'workspace' ? ' is-active' : '') + '" data-action="go" data-view="workspace">Review workspace</button>' +
          '<button class="navlink' + (st.view === 'activity' ? ' is-active' : '') + '" data-action="go" data-view="activity">Audit trail</button>' +
        '</nav>' +
        '<div class="topbar__right">' +
          '<div class="topbar__progress" title="' + c.resolved + ' of ' + c.total + ' fields resolved">' +
            '<div class="minibar"><span style="width:' + c.percent + '%"></span></div>' +
            '<span class="topbar__pct">' + c.percent + '%</span>' +
          '</div>' +
          '<button class="btn btn--quiet btn--sm" data-action="reset-demo" title="Clear all review actions and reload the sample return">Reset demo</button>' +
          '<div class="who">' + U.avatar(D.REVIEWER) + '<span><b>' + esc(D.REVIEWER.name) + '</b><i>Signed in as reviewer</i></span></div>' +
        '</div>' +
      '</header>';
  }

  /* =================================================================
     1. Return review dashboard
  ================================================================== */

  function dashboard() {
    var c = S.counts();
    var R = D.RETURN;
    var unresolved = S.state.fields.filter(function (f) { return !S.isResolved(f); });
    var next = unresolved[0];
    var recent = S.activity().slice(0, 6);

    var attention = unresolved.map(function (f) {
      return '' +
        '<button class="attn" data-action="open-field" data-id="' + f.id + '">' +
          '<span class="attn__status">' + U.pill(f.status) + '</span>' +
          '<span class="attn__body">' +
            '<b>' + esc(f.name) + '</b>' +
            '<i>' + esc(f.form + ', ' + f.line) + ' · ' + esc(sectionLabel(f.section)) + '</i>' +
            '<em>' + esc(shortReason(f)) + '</em>' +
          '</span>' +
          '<span class="attn__value">' + fieldValueShort(f) + '</span>' +
          U.icon('chevron', 'icon--sm attn__go') +
        '</button>';
    }).join('');

    var legend = Object.keys(S.STATUS).map(function (k) {
      if (!c[k]) return '';
      return '<span class="legend__item"><span class="pill pill--' + S.STATUS[k].tone + ' pill--dotonly"><span class="pill__dot"></span></span>' +
        '<b>' + c[k] + '</b> ' + esc(S.STATUS[k].label) + '</span>';
    }).join('');

    return '' +
      '<div class="page page--dash">' +
        '<div class="dash">' +

          '<section class="card card--hero">' +
            '<div class="hero__head">' +
              '<div>' +
                '<div class="eyebrow">Tax return under review</div>' +
                '<h1 class="hero__title">' + esc(R.title) + '</h1>' +
                '<div class="hero__meta">' +
                  '<span>' + esc(R.formType) + '</span>' +
                  '<span>Filing status: ' + esc(R.filingStatus) + '</span>' +
                  '<span>Prepared by ' + esc(R.preparer) + '</span>' +
                  '<span>Due ' + esc(R.dueDate) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="hero__docs">' +
                U.icon('doc') +
                '<b>' + R.documentsReceived + ' source documents</b>' +
                '<i>Processed ' + esc(R.extractedOn) + '</i>' +
              '</div>' +
            '</div>' +

            '<div class="hero__body">' +
              '<div class="ringwrap">' +
                U.progressRing(c.percent, 150) +
                '<div class="ringwrap__inner"><b>' + c.percent + '%</b><i>reviewed</i></div>' +
              '</div>' +
              '<div class="hero__stats">' +
                statCard('Fields verified', c.verified, 'of ' + c.total + ' return fields', 'verified') +
                statCard('Corrected by reviewer', c.corrected, 'original AI values preserved', 'corrected') +
                statCard('Requiring review', c.needsAttention, 'not yet signed off', 'needs_review') +
                statCard('Missing or conflicting', c.missingOrConflicting, 'sources need resolution', 'conflict') +
              '</div>' +
            '</div>' +

            '<div class="hero__foot">' +
              '<div class="estimate">' + U.icon('clock') +
                '<span><b>' + U.minutes(c.minutes) + '</b><i>estimated remaining review time</i></span>' +
              '</div>' +
              '<div class="legend">' + legend + '</div>' +
              (next
                ? '<button class="btn btn--primary btn--lg" data-action="open-field" data-id="' + next.id + '">Continue review ' + U.icon('arrow', 'icon--sm') + '</button>'
                : '<button class="btn btn--primary btn--lg" data-action="go" data-view="workspace">Open workspace ' + U.icon('arrow', 'icon--sm') + '</button>') +
            '</div>' +
          '</section>' +

          '<div class="dash__cols">' +
            '<section class="card">' +
              '<div class="card__head">' +
                '<h2>Requires your attention</h2>' +
                '<span class="card__count">' + unresolved.length + ' field' + (unresolved.length === 1 ? '' : 's') + '</span>' +
              '</div>' +
              (unresolved.length
                ? '<div class="attnlist">' + attention + '</div>'
                : '<div class="empty empty--good">' + U.icon('check') + '<b>Every field has been reviewed.</b><span>Nothing is waiting on you for this return.</span></div>') +
            '</section>' +

            '<section class="card">' +
              '<div class="card__head">' +
                '<h2>Recent activity</h2>' +
                '<button class="linkbtn" data-action="go" data-view="activity">Full audit trail ' + U.icon('arrow', 'icon--sm') + '</button>' +
              '</div>' +
              '<ol class="timeline timeline--compact">' +
                recent.map(function (r) { return timelineItem(r.entry, r.field); }).join('') +
              '</ol>' +
            '</section>' +
          '</div>' +

        '</div>' +
      '</div>';
  }

  function statCard(label, value, sub, tone) {
    return '' +
      '<div class="stat stat--' + tone + '">' +
        '<div class="stat__value">' + value + '</div>' +
        '<div class="stat__label">' + esc(label) + '</div>' +
        '<div class="stat__sub">' + esc(sub) + '</div>' +
      '</div>';
  }

  function shortReason(f) {
    if (f.flag && f.flag.open) return 'Flagged: ' + f.flag.reason;
    switch (f.status) {
      case 'missing_evidence': return f.requested ? 'Document requested from client — awaiting upload' : 'No supporting document found in the uploaded set';
      case 'conflict': return 'Two sources disagree — pick the controlling value';
      case 'low_confidence': return 'Source could not be fully confirmed';
      case 'calculated': return 'Totalled from several documents — confirm the adjustments';
      case 'needs_review': return 'Extracted and ready for sign-off';
      default: return '';
    }
  }

  /* =================================================================
     2. Three-panel review workspace
  ================================================================== */

  function workspace() {
    var f = S.selected();
    return '' +
      '<div class="page page--work">' +
        '<div class="workspace">' +
          leftPanel() +
          '<section class="panel panel--center" id="panel-center">' +
            (f ? fieldDetail(f) : detailEmpty()) +
          '</section>' +
          '<section class="panel panel--right" id="panel-right">' +
            docViewer(f) +
          '</section>' +
        '</div>' +
      '</div>';
  }

  function leftPanel() {
    var st = S.state;
    var groups = S.sectionsWithFields();
    var c = S.counts();

    var filters = S.FILTERS.map(function (fl) {
      var n = S.filterCount(fl.id);
      return '<button class="chip' + (st.filter === fl.id ? ' is-active' : '') + '" data-action="filter" data-id="' + fl.id + '">' +
        esc(fl.label) + '<span class="chip__n">' + n + '</span></button>';
    }).join('');

    var body = groups.length
      ? groups.map(function (g) {
          return '' +
            '<div class="fgroup">' +
              '<div class="fgroup__head">' + esc(g.section.label) + '<span>' + g.fields.length + '</span></div>' +
              g.fields.map(fieldRow).join('') +
            '</div>';
        }).join('')
      : '<div class="empty"><b>No fields match this filter.</b><span>Try a different status or clear the search.</span></div>';

    return '' +
      '<section class="panel panel--left" id="panel-left">' +
        '<div class="panel__head">' +
          '<div class="panel__title">Tax return fields<span>' + c.resolved + ' of ' + c.total + ' resolved</span></div>' +
          '<div class="search">' + U.icon('search', 'icon--sm') +
            '<input id="field-search" type="search" placeholder="Search fields, forms or lines" value="' + esc(st.query) + '" data-action="search" autocomplete="off">' +
          '</div>' +
          '<div class="chips">' + filters + '</div>' +
        '</div>' +
        '<div class="panel__scroll" data-scroll="left">' + body + '</div>' +
        '<div class="panel__foot">' +
          '<div class="minibar minibar--wide"><span style="width:' + c.percent + '%"></span></div>' +
          '<span>' + U.minutes(c.minutes) + ' remaining</span>' +
        '</div>' +
      '</section>';
  }

  function fieldRow(f) {
    var active = S.state.selectedFieldId === f.id;
    return '' +
      '<button class="frow' + (active ? ' is-active' : '') + '" data-action="select-field" data-id="' + f.id + '">' +
        '<span class="frow__bar frow__bar--' + S.STATUS[f.status].tone + '"></span>' +
        '<span class="frow__main">' +
          '<span class="frow__line">' + esc(f.form + ', ' + f.line) +
            (f.flag && f.flag.open ? '<span class="dot dot--flag" title="Open issue"></span>' : '') +
          '</span>' +
          '<span class="frow__name">' + esc(f.name) + '</span>' +
        '</span>' +
        '<span class="frow__right">' +
          '<span class="frow__value' + (f.status === 'conflict' ? ' is-conflict' : '') + '">' + fieldValueShort(f) + '</span>' +
          U.pill(f.status, 'pill--xs') +
        '</span>' +
      '</button>';
  }

  function detailEmpty() {
    return '<div class="empty empty--pad">' + U.icon('doc') +
      '<b>Select a field to begin.</b>' +
      '<span>Every value on this return links back to the document it came from.</span></div>';
  }

  /* ---------------------------- centre panel ---------------------------- */

  function fieldDetail(f) {
    var st = S.state;
    var conf = U.CONFIDENCE[f.confidence] || U.CONFIDENCE.none;
    var next = S.nextUnresolved(f.id);
    var corrected = f.status === 'corrected';
    var verified = f.status === 'verified';

    return '' +
      '<div class="panel__scroll" data-scroll="center">' +
        '<div class="detail">' +

          '<div class="detail__top">' +
            '<div class="crumbs">' + esc(sectionLabel(f.section)) + U.icon('chevron', 'icon--xs') + esc(f.form) + U.icon('chevron', 'icon--xs') + esc(f.line) + '</div>' +
            (next
              ? '<button class="btn btn--quiet btn--sm" data-action="select-field" data-id="' + next.id + '">Next unresolved field ' + U.icon('arrow', 'icon--sm') + '</button>'
              : '<span class="tag tag--ok">' + U.icon('check', 'icon--sm') + 'All fields resolved</span>') +
          '</div>' +

          '<h1 class="detail__name">' + esc(f.name) + '</h1>' +

          '<div class="valuecard' + (corrected ? ' valuecard--corrected' : '') + '">' +
            '<div class="valuecard__main">' +
              '<div class="valuecard__amount' + (f.status === 'conflict' ? ' is-conflict' : '') + '">' +
                (f.status === 'conflict' && !f.conflict.resolvedWith
                  ? '<span class="conflictpair">' + f.conflict.options.map(function (o) {
                      return '<span>' + U.money(o.value) + '</span>';
                    }).join('<i>vs</i>') + '</span>'
                  : U.money(f.value)) +
              '</div>' +
              '<div class="valuecard__tags">' +
                U.pill(f.status) +
                '<span class="conf conf--' + conf.tone + '">' + U.confidenceMeter(f.confidence) + esc(conf.label) + '</span>' +
              '</div>' +
            '</div>' +

            (corrected ? '' +
              '<div class="valuecard__orig">' +
                '<div><i>Original AI value</i><b>' + esc(U.originalLabel(f)) + '</b></div>' +
                '<div><i>Corrected value</i><b class="is-corrected">' + U.money(f.value) + '</b></div>' +
                '<div><i>Corrected by</i><b>' + esc(f.correctedBy) + '</b><span>' + U.stamp(f.correctedAt) + '</span></div>' +
                '<div class="valuecard__reason"><i>Reason</i><b>' + esc(f.correctionReason || '—') + '</b>' +
                  (f.correctionNote ? '<span>' + esc(f.correctionNote) + '</span>' : '') + '</div>' +
              '</div>' : '') +

            (verified ? '' +
              '<div class="verifiedbar">' + U.icon('check', 'icon--sm') +
                '<span>Verified by <b>' + esc(f.verifiedBy) + '</b> · ' + U.stamp(f.verifiedAt) + '</span>' +
                '<button class="linkbtn" data-action="undo-verify" data-id="' + f.id + '">Undo verification</button>' +
              '</div>' : '') +
          '</div>' +

          (f.flag && f.flag.open ? '' +
            '<div class="banner banner--warn">' + U.icon('flag', 'icon--sm') +
              '<div><b>Open issue: ' + esc(f.flag.reason) + '</b>' +
                (f.flag.note ? '<span>' + esc(f.flag.note) + '</span>' : '') +
                '<span>Flagged by ' + esc(f.flag.by) + ' · ' + U.stamp(f.flag.at) + '</span></div>' +
              '<button class="btn btn--quiet btn--sm" data-action="clear-flag" data-id="' + f.id + '">Close issue</button>' +
            '</div>' : '') +

          (f.requested ? '' +
            '<div class="banner banner--info">' + U.icon('clock', 'icon--sm') +
              '<div><b>Document requested from the client</b><span>Sent by ' + esc(f.requested.by) + ' · ' + U.stamp(f.requested.at) + '</span></div>' +
            '</div>' : '') +

          '<div class="explainer">' +
            '<h3>How this value was determined</h3>' +
            '<p>' + esc(f.summary) + '</p>' +
          '</div>' +

          (f.status === 'conflict' && !f.conflict.resolvedWith ? conflictCard(f) : '') +
          (f.status === 'missing_evidence' ? missingCard(f) : '') +

          actionBar(f) +

          (f.calculation ? '' +
            '<button class="calcteaser" data-action="open-calc" data-id="' + f.id + '">' +
              U.icon('calc') +
              '<span><b>This value was calculated from ' + f.calculation.inputs.length + ' inputs</b>' +
              '<i>' + f.calculation.inputs.map(function (i) { return esc(i.label.split(' — ')[0]); }).join(' + ') + '</i></span>' +
              '<span class="calcteaser__cta">View calculation details ' + U.icon('arrow', 'icon--sm') + '</span>' +
            '</button>' : '') +

          disclosure('explanation', S.state.expanded.explanation,
            (f.status === 'verified' || f.status === 'corrected' ? 'Why the AI chose this value' : 'Why this needs review'),
            explanationBody(f)) +

          disclosure('audit', S.state.expanded.audit,
            'Audit history', auditBody(f), (f.audit || []).length) +

        '</div>' +
      '</div>';
  }

  function actionBar(f) {
    var buttons = [];
    var resolved = S.isResolved(f);

    if (f.status === 'conflict' && !f.conflict.resolvedWith) {
      buttons.push('<span class="actions__note">' + U.icon('alert', 'icon--sm') + 'Resolve the conflict above before this field can be signed off.</span>');
    } else if (!resolved) {
      buttons.push('<button class="btn btn--primary" data-action="verify" data-id="' + f.id + '">' + U.icon('check', 'icon--sm') + 'Verify</button>');
    }

    buttons.push('<button class="btn" data-action="open-edit" data-id="' + f.id + '">' + U.icon('edit', 'icon--sm') + 'Edit value</button>');
    buttons.push('<button class="btn" data-action="open-flag" data-id="' + f.id + '">' + U.icon('flag', 'icon--sm') + 'Flag issue</button>');
    if (f.calculation) {
      buttons.push('<button class="btn" data-action="open-calc" data-id="' + f.id + '">' + U.icon('calc', 'icon--sm') + 'Calculation details</button>');
    }
    buttons.push('<button class="btn btn--quiet" data-action="open-audit" data-id="' + f.id + '">' + U.icon('history', 'icon--sm') + 'Audit history</button>');

    return '<div class="actions">' + buttons.join('') + '</div>';
  }

  function conflictCard(f) {
    return '' +
      '<div class="resolve">' +
        '<div class="resolve__head">' + U.icon('alert') +
          '<div><b>Conflicting sources</b><span>' + esc(f.conflict.question) + '</span></div>' +
        '</div>' +
        '<div class="resolve__grid">' +
          f.conflict.options.map(function (o) {
            var d = S.doc(o.docId);
            return '' +
              '<div class="option">' +
                '<div class="option__value">' + U.money(o.value) + '</div>' +
                '<div class="option__label">' + esc(o.label) + '</div>' +
                '<div class="option__strength">' + esc(o.strength) + '</div>' +
                '<p>' + esc(o.note) + '</p>' +
                '<div class="option__actions">' +
                  '<button class="linkbtn" data-action="show-doc" data-id="' + f.id + '" data-doc="' + o.docId + '" data-page="' + o.page + '" data-target="' + o.target + '">' +
                    U.icon('doc', 'icon--sm') + esc(d ? d.name : o.docId) + '</button>' +
                  '<button class="btn btn--primary btn--sm" data-action="resolve-conflict" data-id="' + f.id + '" data-option="' + o.id + '">Use ' + U.money(o.value) + '</button>' +
                '</div>' +
              '</div>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  function missingCard(f) {
    return '' +
      '<div class="resolve resolve--missing">' +
        '<div class="resolve__head">' + U.icon('alert') +
          '<div><b>No source document is linked to this field</b>' +
          '<span>The amount shown is a placeholder carried from the prior year. It has no 2025 support in this document set.</span></div>' +
        '</div>' +
        '<div class="resolve__actions">' +
          (f.requested
            ? '<span class="tag tag--warn">' + U.icon('clock', 'icon--sm') + 'Request sent ' + U.stamp(f.requested.at) + '</span>'
            : '<button class="btn btn--primary btn--sm" data-action="request-doc" data-id="' + f.id + '">Request document from client</button>') +
          '<button class="btn btn--sm" data-action="open-link" data-id="' + f.id + '">' + U.icon('link', 'icon--sm') + 'Link an existing document</button>' +
        '</div>' +
      '</div>';
  }

  function explanationBody(f) {
    var e = f.explanation;
    var conf = U.CONFIDENCE[f.confidence] || U.CONFIDENCE.none;
    return '' +
      '<div class="why">' +
        '<div class="why__block">' +
          '<h4>What the AI did</h4>' +
          '<p>' + esc(e.what) + '</p>' +
        '</div>' +
        '<div class="why__block">' +
          '<h4>Evidence it used</h4>' +
          '<ul class="ticks">' + e.evidence.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="why__block">' +
          '<h4>' + esc(conf.label) + ' — why</h4>' +
          '<ul class="reasons">' + f.confidenceReasons.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="why__block">' +
          '<h4>Where it could be wrong</h4>' +
          '<p>' + esc(e.uncertainty) + '</p>' +
        '</div>' +
        '<div class="why__next">' +
          '<b>Recommended action</b>' +
          '<span>' + esc(e.next) + '</span>' +
        '</div>' +
      '</div>';
  }

  function auditBody(f) {
    var entries = (f.audit || []).slice().sort(function (a, b) { return b.ts - a.ts; });
    var head = '' +
      '<div class="auditsum">' +
        '<div><i>Original AI value</i><b>' + esc(U.originalLabel(f)) + '</b></div>' +
        '<div><i>Current value on the return</i><b>' + (f.value === null || f.value === undefined ? 'Not yet determined' : U.money(f.value)) + '</b></div>' +
        '<div><i>Status</i><b>' + esc(S.STATUS[f.status].label) + '</b></div>' +
      '</div>';
    return head + '<ol class="timeline">' + entries.map(function (e) { return timelineItem(e); }).join('') + '</ol>';
  }

  function timelineItem(e, f) {
    return '' +
      '<li class="tl tl--' + esc(e.kind) + '">' +
        '<div class="tl__time">' + U.time(e.ts) + '<i>' + U.dayLabel(e.ts) + '</i></div>' +
        '<div class="tl__mark"></div>' +
        '<div class="tl__body">' +
          '<div class="tl__text">' + esc(e.text) + '</div>' +
          (e.detail ? '<div class="tl__detail">' + esc(e.detail) + '</div>' : '') +
          '<div class="tl__actor">' + U.avatar(e.actor) + esc(e.actor ? e.actor.name : '') +
            (f ? ' · <button class="linkbtn linkbtn--inline" data-action="open-field" data-id="' + f.id + '">' + esc(f.form + ', ' + f.line) + '</button>' : '') +
          '</div>' +
        '</div>' +
      '</li>';
  }

  function disclosure(key, open, title, body, count) {
    return '' +
      '<section class="disclosure' + (open ? ' is-open' : '') + '">' +
        '<button class="disclosure__head" data-action="toggle" data-key="' + key + '">' +
          U.icon('chevron', 'icon--sm disclosure__chev') +
          '<b>' + esc(title) + '</b>' +
          (count !== undefined ? '<span class="disclosure__count">' + count + ' entries</span>' : '') +
        '</button>' +
        '<div class="disclosure__body">' + body + '</div>' +
      '</section>';
  }

  /* ---------------------------- right panel ---------------------------- */

  function docViewer(f) {
    if (!f) {
      return '<div class="empty empty--pad">' + U.icon('doc') + '<b>Source document</b>' +
        '<span>Pick a field and its supporting document opens here.</span></div>';
    }
    var override = S.state.docOverride;
    if (!override && (!f.evidence || !f.evidence.length)) {
      return '' +
        '<div class="panel__head panel__head--doc"><div class="panel__title">Source document</div></div>' +
        '<div class="panel__scroll"><div class="empty empty--pad empty--missing">' + U.icon('alert') +
          '<b>No source document linked</b>' +
          '<span>Nothing in the uploaded document set supports ' + esc(f.form + ', ' + f.line) + '.</span>' +
          '<div class="empty__actions">' +
            (f.requested ? '<span class="tag tag--warn">Request sent</span>'
              : '<button class="btn btn--primary btn--sm" data-action="request-doc" data-id="' + f.id + '">Request from client</button>') +
            '<button class="btn btn--sm" data-action="open-link" data-id="' + f.id + '">Link a document</button>' +
          '</div>' +
        '</div></div>';
    }

    var st = S.state;
    var evidence = f.evidence || [];
    var idx = Math.min(st.docTab, Math.max(0, evidence.length - 1));
    var ev = override || evidence[idx];
    var d = S.doc(ev.docId);
    if (!d) return '<div class="empty empty--pad"><b>Document unavailable.</b></div>';
    var pageNo = Math.min(Math.max(st.docPage, 1), d.pages.length);
    var page = d.pages[pageNo - 1];
    var isEvidencePage = pageNo === (ev.page || 1);

    var tabs = override
      ? '<div class="doctabs doctabs--override">' +
          '<span class="doctab is-active is-static">' + U.icon('link', 'icon--xs') + 'Opened from a calculation input</span>' +
          (evidence.length ? '<button class="doctab" data-action="clear-override">Back to field evidence</button>' : '') +
        '</div>'
      : (evidence.length > 1
        ? '<div class="doctabs">' + evidence.map(function (e, i) {
            var dd = S.doc(e.docId);
            return '<button class="doctab' + (i === idx ? ' is-active' : '') + '" data-action="doc-tab" data-index="' + i + '">' +
              esc(dd ? dd.name.replace(/\.[a-z]+$/i, '') : e.docId) + '</button>';
          }).join('') + '</div>'
        : '');

    return '' +
      '<div class="panel__head panel__head--doc">' +
        '<div class="dochead">' +
          U.icon('doc', 'dochead__icon') +
          '<div class="dochead__text">' +
            '<b title="' + esc(d.name) + '">' + esc(d.name) + '</b>' +
            '<i>' + esc(d.type) + '</i>' +
          '</div>' +
        '</div>' +
        tabs +
        '<div class="docmeta">' +
          '<span>' + esc(d.uploaded) + '</span>' +
          '<span>' + esc(d.source) + '</span>' +
          '<span>' + esc(d.quality) + '</span>' +
        '</div>' +
        '<div class="doctools">' +
          '<div class="pager">' +
            '<button class="iconbtn" data-action="doc-page" data-page="' + (pageNo - 1) + '"' + (pageNo <= 1 ? ' disabled' : '') + '>' + U.icon('chevron', 'icon--sm icon--flip') + '</button>' +
            '<span>Page ' + pageNo + ' of ' + d.pages.length + '</span>' +
            '<button class="iconbtn" data-action="doc-page" data-page="' + (pageNo + 1) + '"' + (pageNo >= d.pages.length ? ' disabled' : '') + '>' + U.icon('chevron', 'icon--sm') + '</button>' +
          '</div>' +
          '<div class="pager">' +
            '<button class="iconbtn" data-action="zoom" data-z="-1">' + U.icon('minus', 'icon--sm') + '</button>' +
            '<span>' + Math.round(st.zoom * 100) + '%</span>' +
            '<button class="iconbtn" data-action="zoom" data-z="1">' + U.icon('plus', 'icon--sm') + '</button>' +
          '</div>' +
          (isEvidencePage
            ? '<button class="btn btn--quiet btn--sm" data-action="jump-highlight">Jump to highlight</button>'
            : '<button class="btn btn--quiet btn--sm" data-action="doc-page" data-page="' + (ev.page || 1) + '">Back to evidence page</button>') +
        '</div>' +
        '<div class="evidencebar' + (isEvidencePage ? '' : ' is-off') + '">' +
          U.icon('search', 'icon--sm') +
          '<span>Page ' + (ev.page || 1) + (ev.caption ? ' · ' + esc(ev.caption) : '') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="panel__scroll panel__scroll--doc" data-scroll="doc">' +
        '<div class="docpaper" style="--zoom:' + st.zoom + '">' +
          renderPage(page, isEvidencePage ? ev.target : null) +
        '</div>' +
        (isEvidencePage && ev.target
          ? '<div class="docfoot">' +
              '<span>Highlighted evidence</span>' +
              '<b>' + esc(targetValue(page, ev.target)) + '</b>' +
              '<i>' + esc(ev.caption || '') + '</i>' +
            '</div>'
          : '') +
      '</div>';
  }

  // Not every highlighted region is money — a mileage log holds miles and an
  // organizer holds a filing status, so only format amounts as currency.
  function targetValue(page, target) {
    var found = '';
    (page.boxes || []).forEach(function (b) { if (b.id === target) found = b.value; });
    (page.rows || []).forEach(function (r) { if (r.id === target) found = r.cells[r.cells.length - 1]; });
    (page.lines || []).forEach(function (l) { if (l.id === target) found = l.value; });
    if (!found) return '—';
    return /^[\d,]+\.\d{2}$/.test(found) ? '$' + found : found;
  }

  function renderPage(page, target) {
    var head = '' +
      '<div class="paper__head">' +
        '<div class="paper__title">' + esc(page.title) + '</div>' +
        (page.year
          ? '<div class="paper__year' + (page.yearBlurred ? ' is-blurred' : '') + '" title="' + (page.yearBlurred ? 'Unreadable region' : '') + '">' + esc(page.year) + '</div>'
          : '') +
      '</div>' +
      (page.notice ? '<div class="paper__notice">' + U.icon('alert', 'icon--sm') + esc(page.notice) + '</div>' : '') +
      (page.meta ? '<div class="paper__meta">' + page.meta.map(function (m) {
        return '<div class="pmeta"><i>' + esc(m.label) + '</i><b' + (m.blurred ? ' class="is-blurred"' : '') + '>' + esc(m.value) + '</b></div>';
      }).join('') + '</div>' : '');

    var body = '';
    if (page.kind === 'form') {
      body = '<div class="paper__boxes">' + page.boxes.map(function (b) {
        var hit = b.id === target;
        return '<div class="pbox' + (hit ? ' is-hit' : '') + '"' + (hit ? ' id="hl-target"' : '') + '>' +
          (hit ? '<span class="hitflag">Matched to this field</span>' : '') +
          '<i>' + esc(b.label) + '</i><b>' + esc(b.value) + '</b></div>';
      }).join('') + '</div>';
    } else if (page.kind === 'table') {
      body = '<table class="ptable"><thead><tr>' +
        page.columns.map(function (c, i) { return '<th' + (i === page.columns.length - 1 ? ' class="num"' : '') + '>' + esc(c) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        page.rows.map(function (r) {
          var hit = r.id === target;
          return '<tr class="' + (r.total ? 'is-total ' : '') + (hit ? 'is-hit' : '') + '"' + (hit ? ' id="hl-target"' : '') + '>' +
            r.cells.map(function (c, i) {
              var last = i === r.cells.length - 1;
              return '<td' + (last ? ' class="num"' : '') + '>' + esc(c) +
                (i === 0 && r.flag ? '<span class="rowflag">' + esc(r.flag) + '</span>' : '') + '</td>';
            }).join('') + '</tr>';
        }).join('') +
        '</tbody></table>';
    } else if (page.kind === 'receipt') {
      body = '<div class="preceipt">' + page.lines.map(function (l) {
        var hit = l.id === target;
        return '<div class="prline' + (l.total ? ' is-total' : '') + (hit ? ' is-hit' : '') + '"' + (hit ? ' id="hl-target"' : '') + '>' +
          '<span>' + esc(l.label) + '</span><b>' + esc(l.value) + '</b></div>';
      }).join('') + '</div>';
    }

    return '<div class="paper">' + head + body + '<div class="paper__foot">Rendered preview of the uploaded file · regions mapped by the extraction step</div></div>';
  }

  /* =================================================================
     3. Audit trail (return level)
  ================================================================== */

  var ACTIVITY_FILTERS = [
    { id: 'all', label: 'All activity' },
    { id: 'correction', label: 'Corrections' },
    { id: 'verification', label: 'Verifications' },
    { id: 'issue', label: 'Issues' },
    { id: 'extraction', label: 'AI extraction' }
  ];

  function activityView() {
    var current = S.state.activityFilter || 'all';
    var rows = S.activity().filter(function (r) {
      if (current === 'all') return true;
      if (current === 'issue') return r.entry.kind === 'issue' || r.entry.kind === 'flag';
      if (current === 'extraction') return r.entry.kind === 'extraction' || r.entry.kind === 'calculation';
      return r.entry.kind === current;
    });

    var corrections = S.state.fields.filter(function (f) { return f.status === 'corrected'; });

    return '' +
      '<div class="page page--activity">' +
        '<div class="dash">' +
          '<section class="card">' +
            '<div class="card__head">' +
              '<div>' +
                '<div class="eyebrow">' + esc(D.RETURN.title) + '</div>' +
                '<h2>Audit trail</h2>' +
              '</div>' +
              '<div class="chips">' + ACTIVITY_FILTERS.map(function (a) {
                return '<button class="chip' + (current === a.id ? ' is-active' : '') + '" data-action="activity-filter" data-id="' + a.id + '">' + esc(a.label) + '</button>';
              }).join('') + '</div>' +
            '</div>' +
            '<p class="card__lede">Every AI action and reviewer decision on this return, newest first. Original AI values are never overwritten — a correction is recorded alongside the value it replaced.</p>' +

            (corrections.length ? '<div class="corrgrid">' + corrections.map(function (f) {
              return '' +
                '<div class="corr">' +
                  '<div class="corr__head">' + esc(f.form + ', ' + f.line) + ' — ' + esc(f.name) + '</div>' +
                  '<div class="corr__values">' +
                    '<div><i>Original AI value</i><b class="' + (U.originalValue(f) === null ? 'is-none' : 'strike') + '">' + esc(U.originalLabel(f)) + '</b></div>' +
                    U.icon('arrow', 'icon--sm corr__arrow') +
                    '<div><i>Corrected value</i><b class="is-corrected">' + U.money(f.value) + '</b></div>' +
                  '</div>' +
                  '<div class="corr__reason"><i>Reason</i>' + esc(f.correctionReason || '—') +
                    (f.correctionNote ? '<span>' + esc(f.correctionNote) + '</span>' : '') + '</div>' +
                  '<div class="corr__by">' + U.avatar(D.REVIEWER) + '<span><b>' + esc(f.correctedBy) + '</b><i>' + U.stamp(f.correctedAt) + '</i></span>' +
                    '<button class="linkbtn" data-action="open-field" data-id="' + f.id + '">Open field ' + U.icon('arrow', 'icon--sm') + '</button>' +
                  '</div>' +
                '</div>';
            }).join('') + '</div>' : '') +

            '<ol class="timeline timeline--full">' +
              (rows.length ? rows.map(function (r) { return timelineItem(r.entry, r.field); }).join('')
                : '<div class="empty"><b>No entries match this filter.</b></div>') +
            '</ol>' +
          '</section>' +
        '</div>' +
      '</div>';
  }

  NS.views = {
    init: init,
    appHeader: appHeader,
    dashboard: dashboard,
    workspace: workspace,
    activityView: activityView,
    renderPage: renderPage,
    timelineItem: timelineItem,
    sectionLabel: sectionLabel
  };
})(window.CPA);
