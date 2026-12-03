/* ==========================================================================
   KŌSŌ — Contact : formulaire simple (nom, prénom, téléphone, e-mail, question)
   L'envoi ouvre la messagerie du visiteur (mailto) vers KOSO.SITE.emailHref.
   Pour un envoi direct, brancher ici un service de formulaire (Formspree…).
   ========================================================================== */
(function () {
  'use strict';
  const D = window.KOSO, $ = D.$, esc = D.esc;
  const sp = new URLSearchParams(location.search);
  const msg = $('#msg');
  const br = D.brand(sp.get('marque') || '');
  if (br) msg.value = `Je souhaite voir la maison ${br.name} au showroom.\n`;
  else if (sp.get('type') === 'rdv') msg.value = 'Je souhaite prendre rendez-vous au showroom.\n';

  function setErr(id, text) {
    const el = $('#' + id + '-err'); if (!el) return;
    el.hidden = !text; el.textContent = text;
    const f = el.closest('.f'); f && f.classList.toggle('is-bad', !!text);
    const inp = $('#' + id); inp && inp.setAttribute('aria-invalid', String(!!text));
  }
  const rules = {
    nom: v => v.trim().length >= 2 ? '' : 'Indiquez votre nom.',
    prenom: v => v.trim().length >= 2 ? '' : 'Indiquez votre prénom.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Vérifiez l’adresse e-mail (ex. nom@domaine.fr).',
    msg: v => v.trim().length >= 3 ? '' : 'Écrivez votre question.'
  };
  Object.keys(rules).forEach(k => {
    $('#' + k).addEventListener('blur', e => e.target.value && setErr(k, rules[k](e.target.value)));
    $('#' + k).addEventListener('input', e => $('#' + k + '-err').hidden || setErr(k, rules[k](e.target.value)));
  });

  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const errs = [];
    Object.keys(rules).forEach(k => { const m = rules[k]($('#' + k).value); setErr(k, m); m && errs.push($('#' + k)) });
    if (errs.length) { errs[0].focus(); return }
    const body = [`Nom : ${$('#nom').value}`, `Prénom : ${$('#prenom').value}`, `Téléphone : ${$('#tel').value || '—'}`, `E-mail : ${$('#email').value}`, '', $('#msg').value].join('\n');
    const to = D.SITE.emailHref;
    if (to) location.href = `mailto:${to}?subject=${encodeURIComponent('Question Kōsō — ' + $('#prenom').value + ' ' + $('#nom').value)}&body=${encodeURIComponent(body)}`;
    const form = $('#form');
    form.innerHTML = `<div class="form-done" role="status" tabindex="-1">
      <p class="display h-2">Merci, ${esc($('#prenom').value)}.</p>
      <p class="lede">${to ? 'Votre messagerie s’ouvre avec le message pré-rempli : il ne reste qu’à l’envoyer.' : 'Nous revenons vers vous sous 48 h ouvrées.'}</p>
      ${to ? '' : '<p class="todo" style="white-space:normal;display:inline-block">Envoi à configurer : renseignez emailHref dans js/main.js (ou branchez un service de formulaire dans js/contact.js).</p>'}
      <p><a class="btn" href="index.html">Retour à l’accueil</a></p></div>`;
    $('.form-done', form).focus();
  });
})();
