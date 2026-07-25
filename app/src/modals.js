/* ------------------------------------------------------------------
   modals.js — calculation details, value correction, issue flagging
   and manual document linking. Rendered into their own root so that
   typing in a modal is never interrupted by a background re-render.
------------------------------------------------------------------- */
window.CPA = window.CPA || {};
(function (NS) {
  'use strict';

  var U = NS.ui, S, D;
  function init() { S = NS.store; D = NS.data; }
  var esc = function (s) { return NS.ui.esc(s); };

  function render(modal) {
    if (!modal) return '';
    var f = S.field(modal.id);
    if (!f) return '';
    var body = '';
    if (modal.type === 'calc') body = calcModal(f);
    else if (modal.type === 'edit') body = editModal(f);
    else if (modal.type === 'flag') body = flagModal(f);
    else if (modal.type === 'link') body = linkModal(f);
    return '<div class="scrim" data-action="close-modal">' + body + '</div>';
  }

  function shell(cls, title, sub, body, foot) {
    return '' +
      '<div class="modal ' + cls + '" data-stop="1" role="dialog" aria-modal="true">' +
        '<div class="modal__head">' +
          '<div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' +
          '<button class="iconbtn iconbtn--lg" data-action="close-modal" aria-label="Close">' + U.icon('close', 'icon--sm') + '</button>' +
        '</div>' +
        '<div class="modal__body">' + body + '</div>' +
        (foot ? '<div class="modal__foot">' + foot + '</div>' : '') +
      '</div>';
  }

  /* ---------------------- calculation traceability ---------------------- */

  function calcModal(f) {
    var c = f.calculation;
    var inputs = c.inputs.map(function (i) {
      var d = i.docId ? S.doc(i.docId) : null;
      var amount = i.display || U.money(i.amount, true);
      return '' +
        '<button class="calcrow' + (d ? '' : ' is-static') + '"' +
          (d ? ' data-action="show-doc" data-id="' + f.id + '" data-doc="' + i.docId + '" data-page="' + (i.page || 1) + '" data-target="' + (i.target || '') + '" data-caption="' + esc(i.label) + '"' : ' disabled') + '>' +
          '<span class="calcrow__label">' +
            '<b>' + esc(i.label) + '</b>' +
            '<i>' + (d ? U.icon('doc', 'icon--xs') + esc(d.name) + ' · page ' + (i.page || 1) : 'Rate table — no document required') +
              (i.note ? ' · ' + esc(i.note) : '') + '</i>' +
          '</span>' +
          '<span class="calcrow__amount">' + esc(amount) + '</span>' +
          (d ? '<span class="calcrow__go">' + U.icon('arrow', 'icon--sm') + '</span>' : '<span class="calcrow__go"></span>') +
        '</button>';
    }).join('');

    var excluded = (c.excluded || []).map(function (x) {
      var d = x.docId ? S.doc(x.docId) : null;
      return '' +
        '<div class="exrow">' +
          '<div class="exrow__top">' +
            '<b>' + esc(x.label) + '</b>' +
            (d ? '<button class="linkbtn" data-action="show-doc" data-id="' + f.id + '" data-doc="' + x.docId + '" data-page="' + (x.page || 1) + '" data-target="' + (x.target || '') + '" data-caption="' + esc(x.label) + '">' +
              U.icon('doc', 'icon--xs') + 'Open source</button>' : '') +
          '</div>' +
          '<p>' + esc(x.reason) + '</p>' +
        '</div>';
    }).join('');

    var body = '' +
      '<div class="calcgrid">' +
        '<section class="calcsec">' +
          '<h3>Calculation rule</h3>' +
          '<p class="rule">' + esc(c.rule) + '</p>' +
        '</section>' +

        '<section class="calcsec">' +
          '<h3>Inputs <span>Each input opens its source document</span></h3>' +
          '<div class="calcrows">' + inputs + '</div>' +
          '<div class="calctotal">' +
            '<span>Total reported on ' + esc(f.form + ', ' + f.line) + '</span>' +
            '<b>' + U.money(c.total) + '</b>' +
          '</div>' +
          (c.totalNote ? '<div class="calcnote">' + esc(c.totalNote) + '</div>' : '') +
        '</section>' +

        (excluded ? '<section class="calcsec">' +
          '<h3>Excluded from the total</h3>' +
          '<div class="exrows">' + excluded + '</div>' +
        '</section>' : '') +

        '<section class="calcsec calcsec--split">' +
          '<div><h3>Rounding and categorization</h3><p>' + esc(c.rounding) + '</p></div>' +
          (c.priorTotal !== undefined
            ? '<div><h3>Before adjustments</h3><p><b>' + U.money(c.priorTotal) + '</b> — ' + esc(c.priorNote) + '</p></div>'
            : '') +
        '</section>' +
      '</div>';

    var foot = '' +
      '<span class="modal__hint">' + U.icon('doc', 'icon--sm') + 'Click any input to jump to that document in the viewer.</span>' +
      '<button class="btn" data-action="close-modal">Close</button>' +
      (S.isResolved(f) ? '' : '<button class="btn btn--primary" data-action="verify-from-modal" data-id="' + f.id + '">' + U.icon('check', 'icon--sm') + 'Verify this value</button>');

    return shell('modal--wide', 'Calculation details',
      esc(f.form + ', ' + f.line) + ' — ' + esc(f.name), body, foot);
  }

  /* ----------------------------- correction ----------------------------- */

  function editModal(f) {
    var reasons = D.CORRECTION_REASONS.map(function (r) {
      return '<option value="' + esc(r) + '">' + esc(r) + '</option>';
    }).join('');

    var body = '' +
      '<div class="form">' +
        '<div class="beforeafter">' +
          '<div><i>Original AI value</i><b>' + esc(U.originalLabel(f)) + '</b><span>Preserved in the audit history</span></div>' +
          U.icon('arrow', 'icon--sm ba__arrow') +
          '<div><i>Current value on the return</i><b>' + (f.value === null || f.value === undefined ? 'None' : U.money(f.value)) + '</b><span>' + esc(S.STATUS[f.status].label) + '</span></div>' +
        '</div>' +

        '<label class="field">' +
          '<span class="field__label">Corrected amount</span>' +
          '<div class="moneyinput"><i>$</i><input id="edit-value" type="text" inputmode="decimal" value="' +
            (f.value === null || f.value === undefined ? '' : esc(f.value)) + '" autocomplete="off"></div>' +
          '<span class="field__help" id="edit-delta">Enter the amount that should appear on ' + esc(f.form + ', ' + f.line) + '.</span>' +
        '</label>' +

        '<label class="field">' +
          '<span class="field__label">Correction reason</span>' +
          '<select id="edit-reason">' + reasons + '<option value="__other__">Other — enter my own reason</option></select>' +
        '</label>' +

        '<label class="field is-hidden" id="edit-other-wrap">' +
          '<span class="field__label">Your reason</span>' +
          '<input id="edit-other" type="text" placeholder="Describe the correction reason" autocomplete="off">' +
        '</label>' +

        '<label class="field">' +
          '<span class="field__label">Note for the file <i>optional</i></span>' +
          '<textarea id="edit-note" rows="3" placeholder="What did you check, and what did you find?"></textarea>' +
        '</label>' +

        '<div class="callout">' + U.icon('history', 'icon--sm') +
          '<span>Saving records the change against <b>' + esc(D.REVIEWER.name) + '</b> and moves the field to <b>Corrected by reviewer</b>. The original AI value stays on the record.</span>' +
        '</div>' +
      '</div>';

    var foot = '' +
      '<button class="btn" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--primary" data-action="save-correction" data-id="' + f.id + '">Save correction</button>';

    return shell('', 'Edit value', esc(f.form + ', ' + f.line) + ' — ' + esc(f.name), body, foot);
  }

  /* -------------------------------- flag -------------------------------- */

  function flagModal(f) {
    var reasons = D.FLAG_REASONS.map(function (r) {
      return '<option value="' + esc(r) + '">' + esc(r) + '</option>';
    }).join('');

    var body = '' +
      '<div class="form">' +
        '<label class="field">' +
          '<span class="field__label">What is the problem?</span>' +
          '<select id="flag-reason">' + reasons + '<option value="__other__">Other — enter my own reason</option></select>' +
        '</label>' +
        '<label class="field is-hidden" id="flag-other-wrap">' +
          '<span class="field__label">Your reason</span>' +
          '<input id="flag-other" type="text" placeholder="Describe the issue" autocomplete="off">' +
        '</label>' +
        '<label class="field">' +
          '<span class="field__label">Details <i>optional</i></span>' +
          '<textarea id="flag-note" rows="3" placeholder="Anything the next reviewer or the client needs to know"></textarea>' +
        '</label>' +
        '<div class="callout callout--warn">' + U.icon('flag', 'icon--sm') +
          '<span>The field stays in the review queue with an open issue until someone closes it.</span>' +
        '</div>' +
      '</div>';

    var foot = '' +
      '<button class="btn" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--warn" data-action="save-flag" data-id="' + f.id + '">Flag issue</button>';

    return shell('', 'Flag issue', esc(f.form + ', ' + f.line) + ' — ' + esc(f.name), body, foot);
  }

  /* ---------------------------- link document ---------------------------- */

  function linkModal(f) {
    var list = D.DOCUMENTS.map(function (d, i) {
      return '' +
        '<label class="doclink">' +
          '<input type="radio" name="linkdoc" value="' + d.id + '"' + (i === 0 ? ' checked' : '') + '>' +
          '<span class="doclink__body">' +
            '<b>' + esc(d.name) + '</b>' +
            '<i>' + esc(d.type) + '</i>' +
            '<em>' + esc(d.uploaded) + '</em>' +
          '</span>' +
        '</label>';
    }).join('');

    var body = '' +
      '<div class="form">' +
        '<p class="form__lede">The extraction step found no document for ' + esc(f.form + ', ' + f.line) +
          '. If support was uploaded under a name the matcher did not recognise, link it here.</p>' +
        '<div class="doclinks">' + list + '</div>' +
      '</div>';

    var foot = '' +
      '<button class="btn" data-action="close-modal">Cancel</button>' +
      '<button class="btn btn--primary" data-action="save-link" data-id="' + f.id + '">Link document</button>';

    return shell('', 'Link an existing document', esc(f.name), body, foot);
  }

  /* ------------------------- local modal behaviour ------------------------- */

  function wire(root) {
    var value = root.querySelector('#edit-value');
    var delta = root.querySelector('#edit-delta');
    var f = S.state.modal ? S.field(S.state.modal.id) : null;

    if (value && delta && f) {
      value.addEventListener('input', function () {
        var n = U.parseMoney(value.value);
        if (n === null) { delta.textContent = 'Enter a number.'; delta.className = 'field__help is-warn'; return; }
        var base = f.originalAiValue !== undefined ? f.originalAiValue : f.aiValue;
        if (base === null || base === undefined) {
          delta.textContent = 'New value: ' + U.money(n);
          delta.className = 'field__help';
          return;
        }
        var diff = n - base;
        delta.innerHTML = diff === 0
          ? 'Same as the original AI value.'
          : 'Change from the AI value: <b>' + (diff > 0 ? '+' : '−') + U.money(Math.abs(diff)) + '</b>';
        delta.className = 'field__help' + (diff === 0 ? '' : ' is-note');
      });
      setTimeout(function () { value.focus(); value.select(); }, 30);
    }

    [['#edit-reason', '#edit-other-wrap'], ['#flag-reason', '#flag-other-wrap']].forEach(function (pair) {
      var sel = root.querySelector(pair[0]);
      var wrap = root.querySelector(pair[1]);
      if (!sel || !wrap) return;
      sel.addEventListener('change', function () {
        wrap.classList.toggle('is-hidden', sel.value !== '__other__');
        if (sel.value === '__other__') {
          var inp = wrap.querySelector('input');
          if (inp) inp.focus();
        }
      });
    });
  }

  function readCorrection(root) {
    var value = U.parseMoney((root.querySelector('#edit-value') || {}).value);
    var sel = root.querySelector('#edit-reason');
    var other = root.querySelector('#edit-other');
    var reason = sel && sel.value === '__other__' ? (other ? other.value.trim() : '') : (sel ? sel.value : '');
    var note = (root.querySelector('#edit-note') || {}).value || '';
    return { value: value, reason: reason, note: note.trim() };
  }

  function readFlag(root) {
    var sel = root.querySelector('#flag-reason');
    var other = root.querySelector('#flag-other');
    var reason = sel && sel.value === '__other__' ? (other ? other.value.trim() : '') : (sel ? sel.value : '');
    var note = (root.querySelector('#flag-note') || {}).value || '';
    return { reason: reason, note: note.trim() };
  }

  function readLink(root) {
    var checked = root.querySelector('input[name="linkdoc"]:checked');
    return checked ? checked.value : null;
  }

  NS.modals = {
    init: init,
    render: render,
    wire: wire,
    readCorrection: readCorrection,
    readFlag: readFlag,
    readLink: readLink
  };
})(window.CPA);
