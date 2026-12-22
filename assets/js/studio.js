/* JMB Distributions : questions en accordéon, liens « demander un prix » qui cochent le bon rayon, formulaire vers WhatsApp.
   Rien n'est envoyé par le site : WhatsApp s'ouvre avec le message rédigé, le visiteur l'envoie lui-même. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Questions : une seule ouverte à la fois (ici et non dans site.js, pour marcher aussi en mouvement réduit)
  $$('.qa').forEach((q) => {
    const b = $('button', q);
    b.addEventListener('click', () => {
      const open = q.hasAttribute('data-open');
      $$('.qa').forEach((o) => { o.removeAttribute('data-open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (!open) { q.setAttribute('data-open', ''); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  const form = $('[data-brief]');
  if (!form) return;
  const choisir = (b) => $$('.chip', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $$('.chip', form).forEach((b) => b.addEventListener('click', () => choisir(b)));

  // Lien d'un rayon ou d'un chapitre : le rayon est déjà coché à l'arrivée sur le formulaire
  $$('[data-rayon]').forEach((a) => a.addEventListener('click', () => {
    const c = $$('[data-nom="rayon"] .chip', form).find((x) => x.textContent.trim() === a.dataset.rayon);
    if (c) choisir(c);
    if (a.dataset.rayon === 'Autre') choisir($$('[data-nom="pour"] .chip', form)[1]);
    // Page d'un rayon : l'article choisi s'ajoute à la liste, une seule fois
    const art = a.dataset.article, ch = form.articles;
    if (art && !ch.value.split('\n').some((l) => l.includes(art))) ch.value = (ch.value.trim() ? ch.value.trim() + '\n' : '') + '1 ' + art;
  }));

  const etat = $('[data-etat]', form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const requis = $$('[required]', form), bad = requis.filter((el) => !el.value.trim());
    requis.forEach((el) => el.removeAttribute('aria-invalid'));
    if (bad.length) {
      bad.forEach((el) => el.setAttribute('aria-invalid', 'true'));
      etat.textContent = bad.length > 1 ? "Indiquez les articles et votre nom." : bad[0].name === 'nom' ? 'Indiquez votre nom.' : 'Indiquez les articles et leurs quantités.';
      etat.hidden = false; bad[0].focus();
      return;
    }
    const choix = (n) => $(`[data-nom="${n}"] .chip[aria-pressed="true"]`, form).textContent.trim();
    const message = [
      'Bonjour JMB Distributions, je voudrais un prix.',
      `Rayon : ${choix('rayon')}`,
      `Articles : ${form.articles.value.trim()}`,
      `Pour : ${choix('pour') === 'Vous-même' ? 'un particulier' : 'une entreprise'}`,
      `Quand : ${form.delai.value}`,
      `Nom : ${form.nom.value.trim()}`,
    ].join('\n');
    const a = document.createElement('a');
    a.href = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(message)}`;
    a.target = '_blank'; a.rel = 'noopener noreferrer'; a.hidden = true;
    document.body.append(a); a.click(); a.remove();
    etat.textContent = "WhatsApp s'ouvre avec votre demande : appuyez sur Envoyer pour la transmettre. Rien ne s'ouvre ? Appelez le +509\u00a03484\u00a05832.";
    etat.hidden = false;
  });
})();
