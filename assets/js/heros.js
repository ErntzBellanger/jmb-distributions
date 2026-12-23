/* Accueil : un produit à la fois, son nom derrière lui, un fond à sa couleur.
   Le produit sort, la couleur change, le nom monte derrière le produit suivant. Flèches, vignettes, balayage du doigt, touches gauche et droite.
   Défilement automatique toutes les 5 s jusqu'au premier geste du visiteur ; bouton pause ; aucun mouvement si le visiteur l'a demandé à son appareil. */
(function () {
  'use strict';
  const L = window.HEROS, he = document.querySelector('.he');
  if (!L || !he) return;
  const $ = (s) => he.querySelector(s), reduit = matchMedia('(prefers-reduced-motion: reduce)').matches, G = reduit ? null : window.gsap;
  const scene = $('.he__scene'), nom = $('.he__nom'), bas = $('.he__bas'), txt = $('.he__txt'), h1 = $('.he__h1'), liste = $('.he__liste'), leg = $('.he__leg'), cta = $('.he__go .btn'), rayon = $('.he__go .lnk');
  const fonds = [...he.querySelectorAll('.he__fond')], hdr = document.getElementById('hdr');
  let cur = 0, prod = $('.he__p'), tl = null, W = 0, H = 0, sol = 0, haut = 0, jeton = 0, auto = !reduit, minuteur = 0;

  /* Vignettes */
  liste.innerHTML = L.map((p, i) => `<li><button class="he__v" type="button" data-i="${i}" aria-label="${p.nom}"><img src="assets/img/heros/mini/${p.id}.webp" alt="" width="42" height="42" decoding="async"></button></li>`).join('');
  const vig = [...liste.querySelectorAll('.he__v')];

  /* Nom sur une ligne, ou deux sur écran étroit (coupé là où les deux lignes sont les plus égales) */
  function lignes(t) {
    const m = t.split(' '); if (W > 640 || m.length < 2) return [m];
    let bon = null; for (let k = 1; k < m.length; k++) { const l = Math.max(m.slice(0, k).join(' ').length, m.slice(k).join(' ').length); if (!bon || l < bon.l) bon = { l, k }; }
    return [m.slice(0, bon.k), m.slice(bon.k)];
  }
  function ecrire(p) { nom.innerHTML = lignes(p.nom).map((l) => `<span class="l">${l.map((m) => `<span class="m"><span>${m}</span></span>`).join(' ')}</span>`).join(''); }

  function mesurer() {
    W = he.clientWidth; H = he.clientHeight; const etroit = W <= 640;
    sol = bas.offsetTop - (etroit ? 12 : 10);
    haut = hdr.offsetHeight + (etroit ? 10 : 12);
    if (getComputedStyle(h1).position === 'absolute') { h1.style.top = (haut - bas.offsetTop) + 'px'; haut += h1.offsetHeight + 10; } else h1.style.top = '';
    he.style.setProperty('--bas', ((bas.offsetTop + txt.offsetTop - 10) / H * 100).toFixed(2) + '%'); he.style.setProperty('--entete', ((haut - 10) / H * 100).toFixed(2) + '%');
  }
  /* Taille du produit et du nom. Produit étroit : devant le milieu du nom. Produit large : il ne couvre que le bas des lettres, le nom reste lisible. */
  function placer(p, el, fond) {
    const etroit = W <= 640, debout = H > W * 1.1, ar = p.w / p.h, dispo = sol - haut, n = nom.querySelectorAll('.l').length;
    nom.style.fontSize = '100px'; let large = 0; nom.querySelectorAll('.l').forEach((l) => { let s = 0; const e = l.children; s = e[e.length - 1].getBoundingClientRect().right - e[0].getBoundingClientRect().left; large = Math.max(large, s); });
    let fs = Math.min((etroit ? W - 32 : Math.min(W * .88, 1500)) / large * 100, dispo * (n > 1 ? .21 : etroit ? .26 : .46));
    const hMax = Math.min(dispo * (etroit ? .70 : .86), p.h * 1.35), lMax = Math.min(W * (etroit ? .86 : debout ? .66 : .46), p.w * 1.35);
    const boite = (h) => { const hh = Math.min(h, lMax / ar); return { w: hh * ar, h: hh }; };
    let b = boite(hMax), y; const cap = .74;                                        // hauteur des capitales, en part de la taille
    if (n === 1 && !etroit && b.w < large * fs / 100 * .36) y = sol - b.h * .60 - fs * .5;                    // au milieu, derrière le produit
    else {
      if (!etroit) fs = Math.min(fs, dispo * .40);
      b = boite(Math.min(hMax, dispo - fs * (n - 1) - fs * cap * .83));
      y = sol - b.h + fs * cap * .17 - fs * (n - 1) - fs * .87;                                             // le produit mord un peu sur le bas des lettres
    }
    y = Math.max(y, haut - fs * .12);
    // écran haut et produit plat : l'ensemble remonte un peu, avec la ligne de lumière du fond
    const monte = debout ? Math.max(0, y - haut) * .36 : 0, base = sol - monte; y -= monte; const s = base / H * 100;
    // la lumière du fond commence au bas des lettres, jamais dessus
    const clair = Math.min(s - 5, Math.max(s - 27, (y + fs * (n - 1) + fs * .84) / H * 100)); fond.style.setProperty('--sol', s.toFixed(2) + '%'); fond.style.setProperty('--clair', clair.toFixed(2) + '%'); fond.style.setProperty('--halo', Math.min(17, s - clair).toFixed(2) + '%');
    nom.style.fontSize = fs.toFixed(1) + 'px'; nom.style.top = y.toFixed(1) + 'px';
    Object.assign(el.style, { width: b.w.toFixed(1) + 'px', height: b.h.toFixed(1) + 'px', left: ((W - b.w) / 2).toFixed(1) + 'px', top: (base - b.h).toFixed(1) + 'px' });
  }
  const teinter = (f, p) => p.c.forEach((c, i) => f.style.setProperty('--c' + i, c));
  function legende(p) {
    leg.innerHTML = `<b>${p.nom.replace('Wi-Fi', '<span class="nb" style="display:inline;font:inherit">Wi-Fi</span>')}</b><span>${p.texte}</span>`;
    cta.dataset.rayon = p.rayon; cta.dataset.article = p.nom.replace(/\u00a0/g, ' '); cta.setAttribute('aria-label', 'Demander un prix : ' + cta.dataset.article);
    rayon.href = p.page; rayon.textContent = 'Rayon ' + p.titre;
  }
  function activer(i, doux) {
    vig.forEach((v, k) => (k === i ? v.setAttribute('aria-current', 'true') : v.removeAttribute('aria-current')));
    const v = vig[i].parentElement; liste.scrollTo({ left: v.offsetLeft - liste.offsetLeft - (liste.clientWidth - v.offsetWidth) / 2, behavior: doux && !reduit ? 'smooth' : 'instant' });
  }
  function creer(p) {
    const d = document.createElement('div'); d.className = 'he__p'; d.innerHTML = `<div class="he__ombre"></div><div class="he__flotte"><img src="assets/img/heros/${p.id}.webp" alt="${p.nom}" width="${p.w}" height="${p.h}" draggable="false"></div>`; return d;
  }
  const charger = (i) => { const im = new Image(); im.src = `assets/img/heros/${L[(i + L.length) % L.length].id}.webp`; return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); };

  async function aller(i, sens) {
    i = (i + L.length) % L.length; if (i === cur) return;
    const j = ++jeton, p = L[i]; cur = i; activer(i, true);
    await Promise.race([charger(i), new Promise((r) => setTimeout(r, 1500))]);
    if (j !== jeton) return;                                   // un autre produit a été demandé entre-temps
    if (tl) { tl.progress(1); tl = null; }
    const ancien = prod, neuf = creer(p), [f0, f1] = fonds;
    if (!G) { teinter(f0, p); ancien.remove(); scene.append(neuf); prod = neuf; ecrire(p); placer(p, neuf, f0); legende(p); charger(i + 1); return; }
    teinter(f1, p); prod = neuf;
    tl = G.timeline({ onComplete: () => { tl = null; } });
    tl.to(ancien, { x: -sens * 90, opacity: 0, scale: .94, duration: .38, ease: 'power2.in' }, 0)
      .to(nom.querySelectorAll('.m > span'), { yPercent: 125, duration: .36, ease: 'power2.in', stagger: .03 }, 0)
      .to(leg, { opacity: 0, duration: .25 }, 0)
      .fromTo(f1, { opacity: 0 }, { opacity: 1, duration: .8, ease: 'power1.inOut' }, .12)
      .add(() => {
        ancien.remove(); scene.append(neuf); ecrire(p); placer(p, neuf, f1); legende(p);
        G.fromTo(nom.querySelectorAll('.m > span'), { yPercent: 125 }, { yPercent: 0, duration: .95, ease: 'expo.out', stagger: .07 });
        G.fromTo(neuf, { x: sens * 130, opacity: 0, scale: .90, rotation: sens * 3 }, { x: 0, opacity: 1, scale: 1, rotation: 0, duration: 1.05, ease: 'expo.out' });
        G.to(leg, { opacity: 1, duration: .5, delay: .15 });
      }, .40)
      .add(() => { teinter(f0, p); ['--sol', '--clair', '--halo'].forEach((v) => f0.style.setProperty(v, f1.style.getPropertyValue(v))); G.set(f1, { opacity: 0 }); }, .95);
    charger(i + sens);
  }

  /* Défilement automatique */
  const lancer = () => { clearTimeout(minuteur); if (auto) minuteur = setTimeout(() => { if (!document.hidden && scrollY < H * .5 && !he.matches(':hover, :focus-within')) aller(cur + 1, 1); lancer(); }, 5000); };
  const pause = $('[data-pause]');
  const regler = (v) => { auto = v; he.classList.toggle('is-arret', !v); pause.setAttribute('aria-label', v ? 'Arrêter le défilement' : 'Lancer le défilement'); lancer(); };
  if (reduit) pause.hidden = true; else pause.addEventListener('click', () => { const v = !auto; regler(v); if (v) { pause.blur(); aller(cur + 1, 1); } });
  const geste = (i, s) => { regler(false); aller(i, s); };
  $('[data-av]').addEventListener('click', () => geste(cur - 1, -1)); $('[data-ap]').addEventListener('click', () => geste(cur + 1, 1));
  liste.addEventListener('click', (e) => { const b = e.target.closest('.he__v'); if (b) geste(+b.dataset.i, +b.dataset.i > cur ? 1 : -1); });
  he.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); geste(cur + 1, 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); geste(cur - 1, -1); } });
  let x0 = null, y0 = 0; scene.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) geste(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
  addEventListener('pointercancel', () => { x0 = null; });

  /* Souris : le produit et le nom glissent à peine, en sens contraire (profondeur) */
  if (G && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const sx = G.quickTo(nom, 'x', { duration: .9, ease: 'power3.out' });
    he.addEventListener('pointermove', (e) => { const k = e.clientX / W - .5; sx(-k * 26); const f = prod.querySelector('img'); if (f) G.to(f, { x: k * 22, duration: .9, ease: 'power3.out', overwrite: 'auto' }); });
  }

  /* En-tête : transparent tout en haut, bleu nuit ensuite ; toujours visible (demande du client) */
  const enTete = () => hdr.classList.toggle('is-solid', scrollY > 24);
  addEventListener('scroll', enTete, { passive: true });

  const refaire = () => { mesurer(); ecrire(L[cur]); placer(L[cur], prod, fonds[0]); };
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (he.clientWidth !== W || he.clientHeight !== H) { if (tl) tl.progress(1); refaire(); activer(cur); } }, 120); });
  teinter(fonds[0], L[0]); legende(L[0]); refaire(); activer(0); enTete(); charger(1);
  if (document.fonts) document.fonts.ready.then(() => { if (!tl) refaire(); });
  if (G) { G.fromTo(nom.querySelectorAll('.m > span'), { yPercent: 125 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .08, delay: .15 }); G.fromTo(prod, { y: 40, opacity: 0, scale: .92 }, { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out', delay: .1 }); }
  if (reduit) auto = false; lancer();
  window.ACCUEIL = { aller: (i) => geste(i, 1), get etat() { return { cur, id: L[cur].id, anime: !!tl, auto }; } };
})();
