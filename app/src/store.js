/* ------------------------------------------------------------------
   store.js — application state, derived review statistics and every
   action a reviewer can take. Nothing here talks to a server; the
   review state is kept in memory and mirrored to localStorage so a
   demo survives a page refresh.
------------------------------------------------------------------- */
window.CPA = window.CPA || {};
(function (NS) {
  'use strict';

  var D = NS.data;
  var STORAGE_KEY = 'greengrowth.traceability.v1';

  // Minutes of reviewer attention each unresolved status is assumed to cost.
  var TIME_WEIGHTS = {
    needs_review: 2,
    low_confidence: 4,
    calculated: 5,
    missing_evidence: 6,
    conflict: 6,
    verified: 0,
    corrected: 0
  };

  var STATUS = {
    verified: { label: 'Verified', tone: 'verified', resolved: true },
    needs_review: { label: 'Needs review', tone: 'needs_review', resolved: false },
    low_confidence: { label: 'Low confidence', tone: 'low_confidence', resolved: false },
    calculated: { label: 'Calculated', tone: 'calculated', resolved: false },
    missing_evidence: { label: 'Missing evidence', tone: 'missing_evidence', resolved: false },
    conflict: { label: 'Conflict', tone: 'conflict', resolved: false },
    corrected: { label: 'Corrected by reviewer', tone: 'corrected', resolved: true }
  };

  var FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'needs_review', label: 'Needs review' },
    { id: 'low_confidence', label: 'Low confidence' },
    { id: 'missing_evidence', label: 'Missing evidence' },
    { id: 'conflict', label: 'Conflicting' },
    { id: 'corrected', label: 'Corrected' },
    { id: 'verified', label: 'Verified' }
  ];

  var state = {
    view: 'dashboard',            // dashboard | workspace | activity
    selectedFieldId: null,
    filter: 'all',
    query: '',
    docTab: 0,                    // which evidence source is open in the right panel
    docPage: 1,
    zoom: 1,
    docOverride: null,            // a source opened from a calculation input
    activityFilter: 'all',
    expanded: { explanation: true, audit: false },
    modal: null,                  // { type, ... }
    toast: null,
    fields: D.FIELDS
  };

  var listeners = [];

  function subscribe(fn) { listeners.push(fn); }
  function notify() { listeners.forEach(function (fn) { fn(state); }); }

  /* ------------------------------ helpers ------------------------------ */

  function field(id) {
    for (var i = 0; i < state.fields.length; i++) {
      if (state.fields[i].id === id) return state.fields[i];
    }
    return null;
  }

  function selected() { return field(state.selectedFieldId); }

  function doc(id) {
    for (var i = 0; i < D.DOCUMENTS.length; i++) {
      if (D.DOCUMENTS[i].id === id) return D.DOCUMENTS[i];
    }
    return null;
  }

  function isResolved(f) { return !!(STATUS[f.status] && STATUS[f.status].resolved); }

  function counts() {
    var c = { total: state.fields.length, resolved: 0, unresolved: 0, minutes: 0 };
    Object.keys(STATUS).forEach(function (k) { c[k] = 0; });
    state.fields.forEach(function (f) {
      c[f.status] = (c[f.status] || 0) + 1;
      if (isResolved(f)) c.resolved++;
      else c.unresolved++;
      c.minutes += TIME_WEIGHTS[f.status] || 0;
    });
    c.needsAttention = c.unresolved;
    c.missingOrConflicting = c.missing_evidence + c.conflict;
    c.percent = c.total ? Math.round((c.resolved / c.total) * 100) : 0;
    c.open = state.fields.filter(function (f) { return f.flag && f.flag.open; }).length;
    return c;
  }

  function matchesFilter(f, filterId) {
    if (filterId === 'all') return true;
    // "Needs review" is the reviewer's working queue: anything the AI could
    // not resolve on its own, including calculated values awaiting sign-off.
    if (filterId === 'needs_review') return f.status === 'needs_review' || f.status === 'calculated';
    return f.status === filterId;
  }

  function filterCount(filterId) {
    return state.fields.filter(function (f) { return matchesFilter(f, filterId); }).length;
  }

  function visibleFields() {
    var q = state.query.trim().toLowerCase();
    return state.fields.filter(function (f) {
      if (!matchesFilter(f, state.filter)) return false;
      if (!q) return true;
      return (f.name + ' ' + f.form + ' ' + f.line + ' ' + f.section).toLowerCase().indexOf(q) !== -1;
    });
  }

  function sectionsWithFields() {
    var vis = visibleFields();
    return D.SECTIONS.map(function (s) {
      return {
        section: s,
        fields: vis.filter(function (f) { return f.section === s.id; })
      };
    }).filter(function (g) { return g.fields.length > 0; });
  }

  function nextUnresolved(fromId) {
    var list = state.fields;
    var start = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === fromId) { start = i + 1; break; }
    }
    for (var j = 0; j < list.length; j++) {
      var f = list[(start + j) % list.length];
      if (f.id !== fromId && !isResolved(f)) return f;
    }
    return null;
  }

  function activity() {
    var all = [];
    state.fields.forEach(function (f) {
      (f.audit || []).forEach(function (e) {
        all.push({ entry: e, field: f });
      });
    });
    all.sort(function (a, b) { return b.entry.ts - a.entry.ts; });
    return all;
  }

  function log(f, kind, text, detail, actor) {
    f.audit = f.audit || [];
    f.audit.push({
      ts: Date.now(),
      actor: actor || D.REVIEWER,
      kind: kind,
      text: text,
      detail: detail || ''
    });
  }

  /* ------------------------------ actions ------------------------------ */

  function go(view) {
    state.view = view;
    persist();
    notify();
  }

  function selectField(id, opts) {
    opts = opts || {};
    state.selectedFieldId = id;
    state.docTab = 0;
    state.docOverride = null;
    var f = field(id);
    state.docPage = (f && f.evidence && f.evidence[0]) ? (f.evidence[0].page || 1) : 1;
    state.zoom = 1;
    state.expanded = { explanation: true, audit: !!opts.openAudit };
    if (opts.view) state.view = opts.view;
    persist();
    notify();
  }

  function setFilter(id) {
    state.filter = id;
    persist();
    notify();
  }

  function setQuery(q) {
    state.query = q;
    notify();
  }

  function setDocTab(i) {
    state.docTab = i;
    state.docOverride = null;
    var f = selected();
    var ev = f && f.evidence && f.evidence[i];
    state.docPage = ev ? (ev.page || 1) : 1;
    notify();
  }

  // Opening a source from a calculation input or a conflict option shows that
  // document in the viewer without changing which field is under review.
  function showDoc(docId, page, target, caption) {
    state.docOverride = { docId: docId, page: page || 1, target: target || null, caption: caption || '' };
    state.docPage = page || 1;
    state.modal = null;
    notify();
  }

  function clearDocOverride() {
    state.docOverride = null;
    var f = selected();
    var ev = f && f.evidence && f.evidence[state.docTab];
    state.docPage = ev ? (ev.page || 1) : 1;
    notify();
  }

  function setActivityFilter(id) {
    state.activityFilter = id;
    notify();
  }

  function setDocPage(n) {
    state.docPage = n;
    notify();
  }

  function setZoom(z) {
    state.zoom = Math.min(1.6, Math.max(0.7, Math.round(z * 10) / 10));
    notify();
  }

  function toggleSection(key) {
    state.expanded[key] = !state.expanded[key];
    notify();
  }

  function openModal(modal) { state.modal = modal; notify(); }
  function closeModal() { state.modal = null; notify(); }

  function toast(message, opts) {
    opts = opts || {};
    state.toast = { message: message, action: opts.action, tone: opts.tone || 'ok', id: Date.now() };
    notify();
    var id = state.toast.id;
    setTimeout(function () {
      if (state.toast && state.toast.id === id) { state.toast = null; notify(); }
    }, opts.duration || 6000);
  }

  function dismissToast() { state.toast = null; notify(); }

  /* -- verification ---------------------------------------------------- */

  function verifyField(id) {
    var f = field(id);
    if (!f) return;
    f.previousStatus = f.status;
    f.status = 'verified';
    f.verifiedBy = D.REVIEWER.name;
    f.verifiedAt = Date.now();
    log(f, 'verification', 'Field verified by ' + D.REVIEWER.name,
      'Reviewer confirmed the value against ' +
      (f.evidence && f.evidence.length ? f.evidence.map(function (e) { return (doc(e.docId) || {}).name; }).join(', ') : 'the available evidence') + '.');

    var next = nextUnresolved(id);
    persist();
    toast(f.form + ', ' + f.line + ' verified by ' + D.REVIEWER.name + (next ? ' · moved to the next unresolved field' : ' · no unresolved fields left'), {
      action: { label: 'Undo', action: 'undo-verify', id: id }
    });
    if (next) {
      setTimeout(function () { selectField(next.id); }, 700);
    } else {
      notify();
    }
  }

  function undoVerify(id) {
    var f = field(id);
    if (!f || f.status !== 'verified') return;
    f.status = f.previousStatus || 'needs_review';
    f.verifiedBy = null;
    f.verifiedAt = null;
    log(f, 'issue', 'Verification reverted by ' + D.REVIEWER.name,
      'Status returned to "' + STATUS[f.status].label + '". The original verification entry is kept above.');
    state.selectedFieldId = id;
    dismissToast();
    persist();
    toast('Verification reverted. The audit trail keeps both entries.', { tone: 'warn' });
  }

  /* -- correction ------------------------------------------------------ */

  function correctField(id, newValue, reason, note) {
    var f = field(id);
    if (!f) return;
    var original = f.value;
    if (f.originalAiValue === undefined) f.originalAiValue = f.aiValue;
    f.value = newValue;
    f.status = 'corrected';
    f.correctedBy = D.REVIEWER.name;
    f.correctedAt = Date.now();
    f.correctionReason = reason;
    f.correctionNote = note || '';
    log(f, 'correction',
      'Value corrected from ' + NS.ui.money(original) + ' to ' + NS.ui.money(newValue) + ' by ' + D.REVIEWER.name,
      'Reason: ' + reason + (note ? ' — ' + note : ''));
    closeModal();
    persist();
    toast('Correction saved. The original AI value of ' + NS.ui.money(f.aiValue) + ' is preserved in the audit history.', {
      action: { label: 'View audit history', action: 'open-audit', id: id }
    });
  }

  /* -- flags, conflicts, missing documents ----------------------------- */

  function flagField(id, reason, note) {
    var f = field(id);
    if (!f) return;
    f.flag = { open: true, reason: reason, note: note || '', by: D.REVIEWER.name, at: Date.now() };
    if (NS.store.STATUS[f.status].resolved) f.status = 'needs_review';
    log(f, 'flag', 'Issue flagged by ' + D.REVIEWER.name, reason + (note ? ' — ' + note : ''));
    closeModal();
    persist();
    toast('Issue flagged on ' + f.form + ', ' + f.line + '.', { tone: 'warn' });
  }

  function clearFlag(id) {
    var f = field(id);
    if (!f || !f.flag) return;
    f.flag.open = false;
    log(f, 'note', 'Flagged issue closed by ' + D.REVIEWER.name, f.flag.reason);
    persist();
    toast('Issue closed.');
  }

  function resolveConflict(id, optionId) {
    var f = field(id);
    if (!f || !f.conflict) return;
    var chosen = null, other = null;
    f.conflict.options.forEach(function (o) {
      if (o.id === optionId) chosen = o; else other = o;
    });
    if (!chosen) return;
    f.value = chosen.value;
    f.aiValue = f.aiValue === null || f.aiValue === undefined ? null : f.aiValue;
    f.status = 'corrected';
    f.correctedBy = D.REVIEWER.name;
    f.correctedAt = Date.now();
    f.correctionReason = 'Conflict resolved — ' + chosen.label + ' selected as the controlling source';
    f.correctionNote = chosen.note + (other ? ' Rejected source: ' + other.label + ' (' + NS.ui.money(other.value) + ').' : '');
    f.conflict.resolvedWith = optionId;
    f.evidence = [{ docId: chosen.docId, page: chosen.page, target: chosen.target, caption: chosen.label }].concat(
      other ? [{ docId: other.docId, page: other.page, target: other.target, caption: other.label + ' (not used)' }] : []
    );
    state.docTab = 0;
    log(f, 'correction',
      'Conflict resolved — ' + NS.ui.money(chosen.value) + ' from ' + chosen.label + ' carried to ' + f.form + ', ' + f.line,
      'Rejected: ' + (other ? other.label + ' (' + NS.ui.money(other.value) + '). ' : '') + chosen.note);
    persist();
    toast('Conflict resolved. ' + NS.ui.money(chosen.value) + ' carried to ' + f.line + '.', {
      action: { label: 'View audit history', action: 'open-audit', id: id }
    });
  }

  function requestDocument(id) {
    var f = field(id);
    if (!f) return;
    f.requested = { by: D.REVIEWER.name, at: Date.now() };
    log(f, 'flag', 'Document requested from the client by ' + D.REVIEWER.name,
      'Request sent for 2025 support for ' + f.form + ', ' + f.line + ' (' + f.name + ').');
    persist();
    toast('Document request queued for Jordan Lee. The field stays flagged until support arrives.', { tone: 'warn' });
  }

  function linkDocument(id, docId) {
    var f = field(id);
    var d = doc(docId);
    if (!f || !d) return;
    f.evidence = [{ docId: docId, page: 1, target: null, caption: 'Linked by reviewer — no specific region identified' }];
    f.status = 'needs_review';
    state.docTab = 0;
    state.docPage = 1;
    log(f, 'link', d.name + ' linked to ' + f.form + ', ' + f.line + ' by ' + D.REVIEWER.name,
      'Reviewer supplied the source document manually. Status moved from missing evidence to needs review.');
    closeModal();
    persist();
    toast(d.name + ' linked. Confirm the amount against the document, then verify.');
  }

  /* --------------------------- persistence --------------------------- */

  function persist() {
    try {
      var payload = {
        view: state.view,
        selectedFieldId: state.selectedFieldId,
        filter: state.filter,
        fields: state.fields.map(function (f) {
          return {
            id: f.id, value: f.value, status: f.status, previousStatus: f.previousStatus,
            verifiedBy: f.verifiedBy, verifiedAt: f.verifiedAt,
            correctedBy: f.correctedBy, correctedAt: f.correctedAt,
            correctionReason: f.correctionReason, correctionNote: f.correctionNote,
            flag: f.flag, requested: f.requested, evidence: f.evidence,
            conflictResolvedWith: f.conflict ? f.conflict.resolvedWith : undefined,
            audit: f.audit
          };
        })
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) { /* file:// or private mode — the demo still works in memory */ }
  }

  function hydrate() {
    var raw;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return; }
    if (!raw) return;
    var saved;
    try { saved = JSON.parse(raw); } catch (e) { return; }
    if (!saved || !saved.fields) return;
    saved.fields.forEach(function (s) {
      var f = field(s.id);
      if (!f) return;
      f.value = s.value;
      f.status = s.status;
      f.previousStatus = s.previousStatus;
      f.verifiedBy = s.verifiedBy; f.verifiedAt = s.verifiedAt;
      f.correctedBy = s.correctedBy; f.correctedAt = s.correctedAt;
      f.correctionReason = s.correctionReason; f.correctionNote = s.correctionNote;
      f.flag = s.flag; f.requested = s.requested;
      if (s.evidence) f.evidence = s.evidence;
      if (f.conflict && s.conflictResolvedWith) f.conflict.resolvedWith = s.conflictResolvedWith;
      if (s.audit) f.audit = s.audit;
    });
    state.view = saved.view || 'dashboard';
    state.selectedFieldId = saved.selectedFieldId || null;
    state.filter = saved.filter || 'all';
  }

  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    window.location.reload();
  }

  NS.store = {
    STATUS: STATUS,
    FILTERS: FILTERS,
    state: state,
    subscribe: subscribe,
    notify: notify,
    field: field,
    selected: selected,
    doc: doc,
    counts: counts,
    filterCount: filterCount,
    visibleFields: visibleFields,
    sectionsWithFields: sectionsWithFields,
    nextUnresolved: nextUnresolved,
    isResolved: isResolved,
    activity: activity,
    go: go,
    selectField: selectField,
    setFilter: setFilter,
    setQuery: setQuery,
    setDocTab: setDocTab,
    setDocPage: setDocPage,
    showDoc: showDoc,
    clearDocOverride: clearDocOverride,
    setActivityFilter: setActivityFilter,
    setZoom: setZoom,
    toggleSection: toggleSection,
    openModal: openModal,
    closeModal: closeModal,
    toast: toast,
    dismissToast: dismissToast,
    verifyField: verifyField,
    undoVerify: undoVerify,
    correctField: correctField,
    flagField: flagField,
    clearFlag: clearFlag,
    resolveConflict: resolveConflict,
    requestDocument: requestDocument,
    linkDocument: linkDocument,
    hydrate: hydrate,
    reset: reset
  };
})(window.CPA);
