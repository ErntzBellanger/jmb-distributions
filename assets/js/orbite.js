/* Orbite des produits autour du logo JMB.
   Le film (vidéo) ne montre que le logo et le décor ; les produits sont des images détourées animées ici, dans la page.
   - Accueil et fin du film : les produits tournent autour du logo, avec le MÊME ESPACE VIDE entre deux voisins,
     recalculé à chaque image selon la largeur ou la hauteur de chacun.
   - Chapitres : seuls les produits du rayon restent, alignés sous le logo avec des écarts égaux.
   Ajouter un produit : une image détourée dans assets/img/produits/, une ligne dans PRODUITS, son nom dans RAYONS. */
(function () {
  'use strict';
  // nom : largeur / hauteur de l'image, dans l'ordre de l'orbite (clairs et foncés, larges et hauts alternés)
  const PRODUITS = { televiseur: 1670 / 1056, clavier: 645 / 278, casque: 500 / 566, tablette: 579 / 368, multifonction: 1446 / 1208, caisse: 448 / 397, ups: 282 / 407, moniteur: 541 / 373,
    enceinte: 227 / 403, disque: 1557 / 1472, portable: 911 / 753, imprimante: 1353 / 768, fauteuil: 1148 / 1830, toutenun: 1836 / 1432, toner: 703 / 218, mobilier: 1878 / 1606,
    scanner: 974 / 1184, cleusb: 429 / 253, cable: 600 / 738, bureau: 556 / 308 };
  const RAYONS = [null, ['televiseur', 'enceinte', 'casque', 'tablette', 'ups'], ['portable', 'toutenun', 'moniteur', 'bureau', 'cable'],
    ['multifonction', 'imprimante', 'toner', 'mobilier', 'fauteuil', 'caisse', 'scanner'], ['clavier', 'disque', 'cleusb', 'casque']];
  const RELAIS = 7;           // petits écrans : un produit sur deux est affiché, les deux moitiés se relaient toutes les 7 secondes
  const TOUR = 80;            // secondes pour un tour complet
  // Caméra du film : mêmes clés que work/decor3d.html (CLES), pour savoir où se trouve le logo à chaque instant
  const T = [0, 8, 14, 20, 26, 32];
  const CAM = {
    bureau: { r: 1920 / 1080, x: [0, 0, -300, -57, 275, 0], y: [0, 0, -70, 84, -41, 0], d: [2350, 2350, 700, 680, 620, 2550], sx: [0, 0, .24, .22, .24, .32], sy: [.15, .15, .12, .18, .12, .04] },
    mobile: { r: 720 / 1024, x: [0, 0, -262, -57, 262, 0], y: [0, 0, -40, 60, -50, 0], d: [4200, 4200, 1120, 1120, 1040, 4200], sx: [0, 0, 0, 0, 0, 0], sy: [.14, .14, .20, .20, .20, .14] },
  };
  const film = document.getElementById('film'), stage = film && film.querySelector('.film__stage');
  if (!stage) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, etroit = matchMedia('(max-width: 860px)');
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pas = (a, b, v) => { const t = borne((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  function pchip(X, Y) {
    const n = X.length, h = [], s = [], m = Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) { h[i] = X[i + 1] - X[i]; s[i] = (Y[i + 1] - Y[i]) / h[i]; }
    for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); }
    m[0] = s[0]; m[n - 1] = s[n - 2] * .6;
    return (x) => { let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const t = (x - X[i]) / h[i], u = 1 - t; return Y[i] * (1 + 2 * t) * u * u + m[i] * h[i] * t * u * u + Y[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * h[i] * t * t * u; };
  }
  const F = {};
  for (const f in CAM) { F[f] = {}; for (const c of ['x', 'y', 'd', 'sx', 'sy']) F[f][c] = pchip(T, c === 'd' ? CAM[f].d.map(Math.log) : CAM[f][c]); }

  const boite = document.createElement('div'); boite.className = 'orbite'; boite.setAttribute('aria-hidden', 'true');
  const P = Object.entries(PRODUITS).map(([nom, ar]) => {
    const im = new Image(); im.src = `assets/img/produits/${nom}.webp`; im.alt = ''; im.decoding = 'async'; im.draggable = false; boite.append(im);
    let essais = 0; im.onerror = () => { if (essais++ < 4) setTimeout(() => { im.src = `assets/img/produits/${nom}.webp?${essais}`; }, 400 * essais); };   // réseau capricieux : on réessaie
    // surface visuelle comparable d'un produit à l'autre, sans qu'un objet très large ou très haut ne domine
    return { nom, im, ar, w: 1, h: 1, s: 0, x: 0, y: 0 };
  });
  stage.querySelector('.film__veil').after(boite);
  const N = P.length, parNom = Object.fromEntries(P.map((p) => [p.nom, p]));
  let MW = 1, MH = 1;
  // téléphone : les objets très larges sont bornés plus tôt, ce qui permet d'agrandir tous les autres
  function gabarits(mob) { P.forEach((p) => { p.w = Math.min(borne(Math.sqrt(p.ar), .7, mob ? 1.2 : 1.5), 1.15 * p.ar); p.h = p.w / p.ar; }); MW = Math.max(...P.map((p) => p.w)) / 2; MH = Math.max(...P.map((p) => p.h)) / 2; }

  let W = 0, H = 0, cadre = null, zones = [], rangs = [], base = 100;
  /* Contour de l'orbite : ellipse légèrement carrée (exposant 2,4), mesurée en longueur d'arc. */
  const PTS = 240;
  function contour(rx, ry) {
    const X = new Float64Array(PTS + 1), Y = new Float64Array(PTS + 1), L = new Float64Array(PTS + 1), e = 2 / 2.4;
    for (let i = 0; i <= PTS; i++) { const a = i / PTS * 2 * Math.PI - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      X[i] = rx * Math.sign(c) * Math.abs(c) ** e; Y[i] = ry * Math.sign(s) * Math.abs(s) ** e; if (i) L[i] = L[i - 1] + Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); }
    return { X, Y, L, P: L[PTS], rx, ry };
  }
  function point(c, s, o) {
    s = ((s % c.P) + c.P) % c.P; let a = 0, b = PTS; while (b - a > 1) { const m = (a + b) >> 1; if (c.L[m] <= s) a = m; else b = m; }
    const l = c.L[b] - c.L[a] || 1, k = (s - c.L[a]) / l; o.x = c.X[a] + (c.X[b] - c.X[a]) * k; o.y = c.Y[a] + (c.Y[b] - c.Y[a]) * k; o.tx = (c.X[b] - c.X[a]) / l; o.ty = (c.Y[b] - c.Y[a]) / l; return o;
  }
  /* Répartition : on mesure le vide réel entre chaque produit et son voisin (distance entre leurs cadres), puis on
     déplace les produits le long de l'orbite jusqu'à ce que tous les vides soient égaux. */
  const vrai = (p, r, u) => Math.hypot(Math.max(0, Math.abs(p.ox - r.ox) - (p.w + r.w) * u / 2), Math.max(0, Math.abs(p.oy - r.oy) - (p.h + r.h) * u / 2));
  const q0 = {};
  function repartir(l, c, u, phase, tours) {
    const n = l.length; let vide = 0;
    for (let k = 0; k < tours; k++) {
      for (const p of l) { point(c, p.s, q0); p.ox = q0.x; p.oy = q0.y; }
      let somme = 0; l.forEach((p, i) => { const r = l[(i + 1) % n], arc = (i === n - 1 ? r.s + c.P : r.s) - p.s; p.e = arc - vrai(p, r, u); somme += p.e; });
      vide = (c.P - somme) / n; let s = phase; l.forEach((p, i) => { if (i) s += l[i - 1].e + vide; p.s += (s - p.s) * .6; });
    }
    return vide;
  }
  function logo(t) {     // centre et demi-taille du logo à l'écran
    const f = etroit.matches ? 'mobile' : 'bureau', k = F[f], d = Math.exp(k.d(t)), vh = 2 * Math.tan(Math.PI / 12) * d, vw = vh * CAM[f].r;
    const fx = k.sx(t) - k.x(t) / (vw / 2), fy = k.sy(t) + k.y(t) / (vh / 2) * -1;
    return { x: cadre.x + (0.5 + fx / 2) * cadre.w, y: cadre.y + (0.5 - fy / 2) * cadre.h, w: 400 / vw * cadre.w, h: 147 / vh * cadre.h };
  }
  function anneau(l, t, z) {   // la plus grande orbite des produits l qui tient dans la zone z sans toucher le logo
    const g = logo(t), X = Math.min(g.x - z[0], z[2] - g.x), Y = Math.min(g.y - z[1], z[3] - g.y), n = l.length, marge = etroit.matches ? Math.max(6, W * .016) : 14; let bon = null;
    for (let u = 180; u >= 26; u -= 2) {
      const c = contour(Math.max(20, X - MW * u), Math.max(20, Y - MH * u)); l.forEach((p, i) => { p.s = i / n * c.P; });
      const vide = repartir(l, c, u, 0, 24); bon = { l, c, u, vide }; if (vide < u * .2) continue;
      // distance réelle au cadre du logo, vérifiée sur un tour complet
      let au = 1e9; for (let k = 0; k < 16 && au >= marge; k++) { repartir(l, c, u, k / 16 * c.P / n, 6); for (const p of l) { point(c, p.s, q0); au = Math.min(au, Math.hypot(Math.max(0, Math.abs(q0.x) - p.w * u / 2 - g.w), Math.max(0, Math.abs(q0.y) - p.h * u / 2 - g.h))); } }
      if (au >= marge) break;
    }
    return bon;
  }
  const zoneOrbite = (t, z) => (etroit.matches ? [P.filter((_, i) => i % 2 === 0), P.filter((_, i) => i % 2)] : [P]).map((l) => anneau(l, t, z));
  /* Rayon : une ou deux rangées sous le logo, avec le même écart partout ; on garde la disposition qui montre les produits en plus grand. */
  function rangees(l, x0, x1, bas, hMax) {
    const g = l.map((n) => parNom[n]), e = .24, L = x1 - x0; let bon = null;
    for (let R = 1; R <= 2; R++) {
      const total = g.reduce((a, p) => a + p.w + e, 0), R2 = [[]]; let s = 0;
      g.forEach((p) => { if (R === 2 && R2.length === 1 && s + p.w / 2 > total / 2) { R2.push([]); } R2[R2.length - 1].push(p); s += p.w + e; });
      const larg = R2.map((q) => q.reduce((a, p) => a + p.w, 0)), haut = R2.map((q) => Math.max(...q.map((p) => p.h)));
      const u = Math.min(...R2.map((q, i) => L / (larg[i] + e * (q.length - 1))), hMax / (haut.reduce((a, b) => a + b, 0) + e * (R2.length - 1)));
      if (!bon || u > bon.u * 1.12) bon = { u, R2, larg, haut };
    }
    const { u, R2, larg, haut } = bon, vide = Math.min(.5 * u, ...R2.map((q, i) => (L - larg[i] * u) / Math.max(1, q.length - 1)), ...(R2.length > 1 ? [hMax - (haut[0] + haut[1]) * u] : [])), o = {};
    R2.forEach((q, i) => { let x = (x0 + x1) / 2 - (larg[i] * u + vide * (q.length - 1)) / 2; const b = i === R2.length - 1 ? bas : bas - haut[1] * u - vide;
      q.forEach((p) => { o[p.nom] = { x: x + p.w * u / 2, y: b - p.h * u / 2, u }; x += p.w * u + vide; }); });
    return o;
  }
  function mesurer() {
    W = stage.clientWidth; H = stage.clientHeight; const mob = etroit.matches; gabarits(mob);
    const couche = stage.querySelector('.film__layer'), im = couche.querySelector('img');
    const lw = couche.offsetWidth, lh = couche.offsetHeight, r = CAM[mob ? 'mobile' : 'bureau'].r, w = Math.max(lw, lh * r), h = w / r;
    const op = getComputedStyle(im).objectPosition.split(' ').map((v) => parseFloat(v) / 100), m = new DOMMatrixReadOnly(getComputedStyle(couche).transform);
    cadre = { x: couche.offsetLeft + m.e + (lw - w) * (op[0] || .5), y: couche.offsetTop + m.f + (lh - h) * (op[1] ?? .5), w, h };
    const haut = (document.getElementById('hdr') || {}).offsetHeight || 76;
    const y0 = (el) => { let y = 0; for (let e = el; e && !e.classList.contains('band__pin'); e = e.offsetParent) y += e.offsetTop; return y; };
    const bl = film.querySelector('.hero__bl'), caps = [...film.querySelectorAll('.cap')], cap = caps[caps.length - 1], b = mob ? 6 : 24;
    // téléphone : l'accueil seul, donc une seule orbite et pas de rangées par rayon
    stage.style.setProperty('--texte', y0(bl).toFixed(0) + 'px');
    const accueil = zoneOrbite(4, [b, haut + (mob ? 10 : 4), W - b, y0(bl) - (mob ? 12 : 14)]);
    zones = [accueil, mob ? accueil : zoneOrbite(32, [cap.offsetLeft + 440, haut + 4, W - b, H - 24])];
    rangs = RAYONS.map((l) => (l && !mob ? rangees(l, Math.max(cap.offsetLeft + 480, W * .42), W - 44, H - 52, .54 * H) : {}));
    base = Math.max(...zones.flat().map((z) => z.u), ...rangs.filter(Boolean).flatMap((o) => Object.values(o).map((v) => v.u)));
    P.forEach((p) => { p.im.style.width = (p.w * base).toFixed(1) + 'px'; p.im.style.height = (p.h * base).toFixed(1) + 'px'; });
    zoneActive = -1;
  }

  let zoneActive = -1, tt = null, last = 0, angle = 0, vide = 0, relais = 2.2, visible = 1;
  /* Appelé à chaque image par film.js : i = chapitre affiché, segs = plans du film. */
  function avancer(i, segs, now) {
    if (!cadre || document.body.classList.contains('past-film') && scrollY > film.offsetTop + film.offsetHeight) return;
    const dt = Math.min(64, now - (last || now)); last = now;
    const s = segs[i], fixe = film.dataset.postersOnly === 'true', pret = s.ready && s.tf != null;
    // vidéo absente ou réglage « moins d'animations » : une position fixe et lisible par chapitre
    const but = pret && !fixe ? T[i] + borne(s.tf) * (T[i + 1] - T[i]) : i === 0 ? 4 : i === 4 ? (reduce ? 32 : 28.4) : T[i] + 4;
    tt = tt == null || fixe ? but : tt + (but - tt) * (1 - Math.pow(.72, dt / 16.67));
    if (!reduce) angle += dt / 1000 / TOUR;
    const t = tt, o = 1 - pas(8, 9.7, t) + pas(29.5, 31.4, t);
    const C = [0, pas(8.7, 10.3, t) * (1 - pas(13.3, 14.3, t)), pas(14.3, 15.6, t) * (1 - pas(19.3, 20.3, t)), pas(20.3, 21.6, t) * (1 - pas(25.3, 26.3, t)), pas(26.2, 27.4, t) * (1 - pas(29.6, 31.2, t))];
    const zi = t < 18 ? 0 : 1; relais += dt / 1000; visible = o;
    zones[zi].forEach((z) => { const ph = (angle % 1) * z.c.P;
      if (zi !== zoneActive) { z.l.forEach((p, k) => { p.s = k / z.l.length * z.c.P + ph; }); repartir(z.l, z.c, z.u, ph, 40); }
      if (o > .001) { if (ph < z.l[0].s - z.c.P / 2) z.l.forEach((p) => { p.s -= z.c.P; }); vide = repartir(z.l, z.c, z.u, ph, 4); } });
    zoneActive = zi;
    const g = logo(t), ecart = 1 + (1 - o) * .55, duo = zones[zi].length > 1;
    zones[zi].forEach((z, gi) => z.l.forEach((p, n) => {
      // relais : chaque produit cède sa place au suivant, l'un après l'autre, comme une vague
      const m = (((relais - n * .12 - gi * RELAIS) % (2 * RELAIS)) + 2 * RELAIS) % (2 * RELAIS), w = !duo ? 1 : reduce ? +(gi === zi) : pas(.32, .85, m) * (1 - pas(RELAIS - .1, RELAIS + .32, m)), ow = o * w;
      let ck = 0, cle = 0; for (let k = 1; k < 5; k++) if (rangs[k][p.nom] && C[k] > ck) { ck = C[k]; cle = k; }
      point(z.c, p.s, q0); let x = g.x + q0.x * ecart, y = g.y + q0.y * ecart, u = z.u * (.86 + .14 * w);
      if (cle) { const r = rangs[cle][p.nom], k = ck / (ck + ow); x += (r.x - x) * k; y += (r.y + (1 - ck) * 46 - y) * k; u += (r.u - u) * k; }
      p.x = x; p.y = y; p.u = u; p.g = gi; p.op = borne(Math.max(ow, ck));
      if (p.op < .004) { if (p.vu !== 0) { p.im.style.visibility = 'hidden'; p.vu = 0; } return; }
      const ph = now / 1000 * .8 + (n * 2 + gi) * 2.4, fl = reduce ? 0 : Math.sin(ph) * Math.min(4, u * .03), rot = reduce ? 0 : Math.sin(ph * .7 + 1) * 1.6;
      p.im.style.transform = `translate3d(${(x - p.w * base / 2).toFixed(2)}px,${(y + fl - p.h * base / 2).toFixed(2)}px,0) rotate(${rot.toFixed(2)}deg) scale(${(u / base).toFixed(4)})`;
      p.im.style.opacity = p.op.toFixed(3); if (p.vu !== 1 && p.im.complete && p.im.naturalWidth) { p.im.style.visibility = 'visible'; p.vu = 1; }
    }));
  }
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) mesurer(); }, 120); });   // la barre d'adresse du téléphone qui se cache ne relance rien
  mesurer(); if (document.fonts) document.fonts.ready.then(mesurer);
  // mesures : utilisées par tools/jmb_test.mjs (écarts entre produits, position du logo)
  window.ORBITE = { avancer, mesurer, tourner(v) { angle = v; }, relayer(v) { relais = v; },
    get etat() { return { t: tt, vide, anneau: visible, u: zones.map((z) => z.map((a) => a.u)), logo: logo(tt ?? 4), produits: P.map((p) => ({ nom: p.nom, x: p.x, y: p.y, w: p.w * p.u, h: p.h * p.u, vu: p.vu, op: p.op, g: p.g })) }; } };
})();