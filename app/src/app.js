/* ------------------------------------------------------------------
   app.js — render loop, event delegation and boot.
------------------------------------------------------------------- */
(function (NS) {
  'use strict';

  var S = NS.store, V = NS.views, M = NS.modals, U = NS.ui;
  var appRoot, modalRoot, toastRoot;
  var lastModalKey = '';
  var lastHighlightKey = '';
  var lastFieldId = null;

  /* ------------------------------ rendering ------------------------------ */

  function captureScroll() {
    var map = {};
    document.querySelectorAll('[data-scroll]').forEach(function (el) {
      map[el.getAttribute('data-scroll')] = el.scrollTop;
    });
    return map;
  }

  function restoreScroll(map) {
    document.querySelectorAll('[data-scroll]').forEach(function (el) {
      var k = el.getAttribute('data-scroll');
      if (map[k] !== undefined) el.scrollTop = map[k];
    });
  }

  function render() {
    var st = S.state;
    var scroll = captureScroll();
    var search = document.getElementById('field-search');
    var searchFocused = search && document.activeElement === search;
    var caret = searchFocused ? search.selectionStart : null;

    // Moving to another field should start both right-hand panels at the top.
    if (st.selectedFieldId !== lastFieldId) {
      lastFieldId = st.selectedFieldId;
      delete scroll.center;
      delete scroll.doc;
    }

    var view = st.view === 'workspace' ? V.workspace()
      : st.view === 'activity' ? V.activityView()
      : V.dashboard();

    appRoot.innerHTML = V.appHeader() + view;
    document.body.setAttribute('data-view', st.view);

    restoreScroll(scroll);

    if (searchFocused) {
      var s2 = document.getElementById('field-search');
      if (s2) { s2.focus(); if (caret !== null) s2.setSelectionRange(caret, caret); }
    }

    renderModal();
    renderToast();
    maybeScrollHighlight();
  }

  function renderModal() {
    var st = S.state;
    var key = st.modal ? st.modal.type + ':' + st.modal.id : '';
    if (key === lastModalKey) return;
    lastModalKey = key;
    modalRoot.innerHTML = M.render(st.modal);
    document.body.classList.toggle('is-locked', !!st.modal);
    if (st.modal) M.wire(modalRoot);
  }

  function renderToast() {
    var t = S.state.toast;
    if (!t) { toastRoot.innerHTML = ''; return; }
    toastRoot.innerHTML = '' +
      '<div class="toast toast--' + t.tone + '">' +
        U.icon(t.tone === 'warn' ? 'alert' : 'check', 'icon--sm') +
        '<span>' + U.esc(t.message) + '</span>' +
        (t.action ? '<button class="toast__action" data-action="' + t.action.action + '" data-id="' + (t.action.id || '') + '">' + U.esc(t.action.label) + '</button>' : '') +
        '<button class="toast__close" data-action="dismiss-toast" aria-label="Dismiss">' + U.icon('close', 'icon--xs') + '</button>' +
      '</div>';
  }

  function maybeScrollHighlight() {
    var st = S.state;
    var key = [st.view, st.selectedFieldId, st.docTab, st.docPage, st.docOverride ? st.docOverride.docId + st.docOverride.target : ''].join('|');
    if (key === lastHighlightKey) return;
    lastHighlightKey = key;
    scrollToHighlight(false);
  }

  function scrollToHighlight(smooth) {
    var target = document.getElementById('hl-target');
    if (!target) return;
    var box = target.closest('[data-scroll="doc"]');
    if (!box) return;
    var top = target.offsetTop - box.clientHeight / 2 + target.offsetHeight / 2;
    box.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
  }

  /* ------------------------------- actions ------------------------------- */

  function onClick(e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    // Clicks inside the modal bubble up to the scrim; only the scrim itself closes.
    if (action === 'close-modal' && el.classList.contains('scrim') && e.target !== el) return;
    if (action === 'search') return;

    var id = el.getAttribute('data-id');

    switch (action) {
      case 'go':
        S.go(el.getAttribute('data-view'));
        break;

      case 'open-field':
        S.selectField(id, { view: 'workspace' });
        break;

      case 'select-field':
        S.selectField(id);
        break;

      case 'filter':
        S.setFilter(el.getAttribute('data-id'));
        break;

      case 'activity-filter':
        S.setActivityFilter(el.getAttribute('data-id'));
        break;

      case 'doc-tab':
        S.setDocTab(parseInt(el.getAttribute('data-index'), 10));
        break;

      case 'doc-page':
        S.setDocPage(parseInt(el.getAttribute('data-page'), 10));
        break;

      case 'zoom':
        S.setZoom(S.state.zoom + parseInt(el.getAttribute('data-z'), 10) * 0.1);
        break;

      case 'jump-highlight':
        scrollToHighlight(true);
        break;

      case 'show-doc':
        S.showDoc(el.getAttribute('data-doc'), parseInt(el.getAttribute('data-page'), 10),
          el.getAttribute('data-target') || null, el.getAttribute('data-caption') || '');
        break;

      case 'clear-override':
        S.clearDocOverride();
        break;

      case 'toggle':
        S.toggleSection(el.getAttribute('data-key'));
        break;

      case 'verify':
        S.verifyField(id);
        break;

      case 'verify-from-modal':
        S.closeModal();
        S.verifyField(id);
        break;

      case 'undo-verify':
        S.undoVerify(id);
        break;

      case 'open-edit':
        S.openModal({ type: 'edit', id: id });
        break;

      case 'open-flag':
        S.openModal({ type: 'flag', id: id });
        break;

      case 'open-calc':
        S.openModal({ type: 'calc', id: id });
        break;

      case 'open-link':
        S.openModal({ type: 'link', id: id });
        break;

      case 'open-audit':
        S.dismissToast();
        S.selectField(id, { view: 'workspace', openAudit: true });
        setTimeout(function () {
          var box = document.querySelector('[data-scroll="center"]');
          var head = document.querySelectorAll('.disclosure')[1];
          if (box && head) box.scrollTo({ top: head.offsetTop - 24, behavior: 'smooth' });
        }, 60);
        break;

      case 'clear-flag':
        S.clearFlag(id);
        break;

      case 'resolve-conflict':
        S.resolveConflict(id, el.getAttribute('data-option'));
        break;

      case 'request-doc':
        S.requestDocument(id);
        break;

      case 'save-correction': {
        var c = M.readCorrection(modalRoot);
        if (c.value === null) { flagInvalid('#edit-value', 'Enter a valid amount.'); return; }
        if (!c.reason) { flagInvalid('#edit-other', 'A correction reason is required.'); return; }
        S.correctField(id, c.value, c.reason, c.note);
        break;
      }

      case 'save-flag': {
        var fl = M.readFlag(modalRoot);
        if (!fl.reason) { flagInvalid('#flag-other', 'A reason is required.'); return; }
        S.flagField(id, fl.reason, fl.note);
        break;
      }

      case 'save-link': {
        var docId = M.readLink(modalRoot);
        if (docId) S.linkDocument(id, docId);
        break;
      }

      case 'close-modal':
        S.closeModal();
        break;

      case 'dismiss-toast':
        S.dismissToast();
        break;

      case 'reset-demo':
        if (window.confirm('Reset the demo? All verifications, corrections and flags recorded in this session will be cleared.')) S.reset();
        break;
    }
  }

  function flagInvalid(selector, message) {
    var el = modalRoot.querySelector(selector);
    if (el) {
      el.classList.add('is-invalid');
      el.focus();
      var help = el.closest('.field') && el.closest('.field').querySelector('.field__help');
      if (help) { help.textContent = message; help.className = 'field__help is-warn'; }
      setTimeout(function () { el.classList.remove('is-invalid'); }, 1400);
    }
    S.toast(message, { tone: 'warn', duration: 3000 });
  }

  function onInput(e) {
    var el = e.target;
    if (el.id === 'field-search') S.setQuery(el.value);
  }

  function onKey(e) {
    if (e.key === 'Escape' && S.state.modal) S.closeModal();
  }

  /* --------------------------------- boot --------------------------------- */

  function boot() {
    NS.views.init();
    NS.modals.init();

    appRoot = document.getElementById('app-root');
    modalRoot = document.getElementById('modal-root');
    toastRoot = document.getElementById('toast-root');

    S.hydrate();
    if (!S.state.selectedFieldId) {
      var first = S.nextUnresolved(null) || S.state.fields[0];
      S.state.selectedFieldId = first ? first.id : null;
    }

    S.subscribe(render);
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('keydown', onKey);

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.CPA);
