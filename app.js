/* app.js : Cap 2027. Une semaine, quatre objectifs : l lecture, d dessin, f film, e échecs.
   Données : base de l'artifact (collection « album » : moi, puis s01 à s52), avec une copie sur l'appareil. */
import { ico } from './icones.js';
import { DESSIN, TEMPS_DESSIN, ECHECS, CAUSES, CARTES } from './programme.js';
import { FILMS, LIVRES } from './catalogue.js';
import { conseiller, regarder, expliquer, question, questionDessin, questionAide, ROLES } from './conseil.js';
import * as Dessin from './dessin.js';
import { idees, RAPPELS, googleAgenda, fichierAgenda } from './plus.js';
import { ETATS, niveau, vue, src } from './evolution.js';
import { mission, entrainer, PALIERS } from './missions.js';
import { TEL, ouvrirPhotos, rangerPhoto, photoUrl, jeterPhoto, sauver, reprendre, agenda, versClaude } from './telephone.js';

const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const PIL = { f: 'Film', l: 'Lecture', d: 'Dessin', e: 'Échecs' }, ORDRE = ['d', 'e', 'l', 'f'], FMT = { comics: 'un comics', manga: 'deux mangas', roman: 'un roman' };
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'], BUT = 48, PAUSES = 4;
const lundi = n => new Date(2027, 0, 4 + 7 * (n - 1)), jm = d => d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()].toLowerCase();
const ceSemaine = () => { const j = new Date(); j.setHours(12, 0, 0, 0); return Math.max(1, Math.min(52, Math.floor((j - lundi(1)) / 6048e5) + 1)); };
const moisDe = n => { const d = lundi(n); d.setDate(d.getDate() + 3); return d.getFullYear() > 2027 ? 11 : d.getMonth(); };

/* ── mémoire ── */
const CLE = 'cap2027-album', S = { moi: {}, sem: {} }; let base = null, depot = null; const attente = {}, sales = new Set();
try { Object.assign(S, JSON.parse(localStorage.getItem(CLE)) || {}); (S.sales || []).forEach(k => sales.add(k)); delete S.sales; } catch (e) {}
const local = () => { try { localStorage.setItem(CLE, JSON.stringify({ ...S, sales: [...sales] })); } catch (e) {} };
const doc = k => k === 'moi' ? S.moi : S.sem[+k.slice(1)] || {};
function dire(t) { const p = $('#sync'); p.textContent = t; p.hidden = !t; }
function envoyer(k) { if (!base) return; attente[k] = (attente[k] || Promise.resolve()).then(() => base.doc('album/' + k).set(JSON.parse(JSON.stringify(doc(k))))).then(() => { sales.delete(k); local(); dire(''); }, () => dire('Pas encore enregistré en ligne. C\'est gardé sur cet appareil.')); }
function garder(n) { const k = n ? 's' + String(n).padStart(2, '0') : 'moi'; doc(k).maj = Date.now(); sales.add(k); local(); envoyer(k); }
const sem = n => S.sem[n] || (S.sem[n] = {});
async function brancher() {
  if (TEL) { await ouvrirPhotos(); depot = { upload: rangerPhoto }; return; }
  try { base = await window.claude?.use?.('db'); } catch (e) {} if (!base) { dire(window.claude ? 'Enregistré sur cet appareil seulement.' : ''); return; }
  base.collection('album').onSnapshot(s => {
    if (s.metadata && s.metadata.fromCache) return; let change = false; const vus = new Set();
    s.docs.forEach(d => { const v = JSON.parse(JSON.stringify(d.data())), k = d.id; vus.add(k); if ((doc(k).maj || 0) >= (v.maj || 0)) return; if (k === 'moi') S.moi = v; else if (/^s\d\d$/.test(k)) S.sem[+k.slice(1)] = v; sales.delete(k); change = true; });
    [...sales].forEach(envoyer); local(); dire(''); if (change && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) { dessiner(); volet(); }
  }, () => dire('La synchronisation ne répond pas. Tout reste gardé sur cet appareil.'));
  try { depot = await window.claude.use('assets'); } catch (e) {}
}
const url = id => TEL ? photoUrl(id) : '/_blob/' + encodeURIComponent(id);

/* ── où en est chaque objectif ── */
const nbParts = x => x.parts || (x.fmt === 'roman' ? 2 : 1), finiL = x => !!(x.t || [])[0];
/* un livre en plusieurs parties continue la semaine suivante ; une partie pas encore lue attend, elle ne se perd pas */
const lect = n => { const x = S.sem[n]?.l; if (x && x.fmt) return x; const p = n > 1 ? lect(n - 1) : null; if (!p?.titre || nbParts(p) < 2) return x || {}; const part = (p.part || 1) + (finiL(p) || n > ceSemaine() ? 1 : 0); return part > nbParts(p) ? x || {} : { fmt: p.fmt, titre: p.titre, par: p.par, part, parts: nbParts(p), t: [] }; };
const attendu = (n, p) => { const m = S.sem[n]?.mini; return p === 'l' ? lect(n).fmt === 'manga' && !m ? 2 : 1 : p === 'd' ? m ? 1 : 3 : p === 'e' ? m ? 1 : 3 : 1; };
const faites = (n, p) => { const s = S.sem[n] || {}; if ((s.joker || []).includes(p) || (s.bonus || []).includes(p)) return attendu(n, p); const t = p === 'f' ? s.f?.vu ? [1] : [] : p === 'l' ? lect(n).t || [] : p === 'e' ? [s.e?.t?.[0], s.e?.t?.[1], (s.e?.np || 0) >= mission(progE(n)).parties] : s[p]?.t || []; return Math.min(attendu(n, p), t.filter(Boolean).length); };
const finie = (n, p) => faites(n, p) >= attendu(n, p);
const pleine = n => ORDRE.every(p => finie(n, p));
const total = p => Array.from({ length: 52 }, (_, i) => i + 1).filter(n => finie(n, p)).length;
const SEM = () => Object.keys(S.sem).map(Number).sort((a, b) => a - b);
/* ── où en est le programme : on avance quand c'est appris, pas quand la semaine est passée. Une semaine ratée se retrouve la semaine d'après.
   Pour rattraper, on saute les bilans et les étapes qui peuvent l'être ; le grand dessin commence toujours semaine 48. Une fois au bout, on refait une page et un grand dessin. ── */
const SAUTE = { d: [13, 24, 26, 39, 43], e: [13, 26, 39, 49, 51] }, FIXE = { d: 48, e: 52 };
const etapeDe = (n, p) => { const x = S.sem[n]?.[p]; return !x ? 0 : x.k || x.w || ((x.t || []).some(Boolean) || x.np ? n : 0); };
/* les leçons d'une même étape s'additionnent d'une semaine à l'autre : deux sur trois, et on avance */
const appris = (n, p) => { const k = etapeDe(n, p), F = new Set(); let np = 0; if (!k) return false; for (let m = n; m > 0; m--) { const e = etapeDe(m, p), x = S.sem[m]?.[p]; if (e && e !== k) break; if (!e) continue; (x.t || []).slice(0, p === 'e' ? 2 : 3).forEach((v, i) => v && F.add(i)); np += x.np || 0; } return F.size + (p === 'e' && np > 2 ? 1 : 0) > 1; };
const rang = (n, p = 'd') => {
  const fige = etapeDe(n, p); if (fige) return fige; const c = ceSemaine(); let m = n - 1, k = 1; while (m > 0 && !etapeDe(m, p)) m--;
  if (m) k = etapeDe(m, p) + (appris(m, p) || m >= c ? 1 : 0);
  for (let j = m + 1; ; j++) { while (k < j && SAUTE[p].includes(k)) k++; if (j >= FIXE[p]) k = Math.max(k, j); if (j === n) return k; if (j >= c) k++; }
};
const boucle = (n, k) => n === 52 ? 52 : k <= 51 ? k : 44 + (k - 52) % 8, prog = n => boucle(n, rang(n)), progE = n => n === 52 ? 52 : Math.min(51, rang(n, 'e'));
const figer = (n, p) => { const x = S.sem[n][p]; if (!x.k) x.k = rang(n, p); return x; };
const dejaFaite = (n, i) => SEM().some(m => m < n && S.sem[m].d?.t?.[i] && etapeDe(m, 'd') === rang(n)), suivanteD = n => { const T = S.sem[n]?.d?.t || [], L = [0, 1, 2].filter(k => !T[k]); return L.find(k => !dejaFaite(n, k)) ?? L[0]; };
const sujet = n => DESSIN[prog(n) - 1];
/* ── les bonus et les jetons : tout se recompte depuis les semaines, rien à tenir à jour ── */
const PLUS = () => SEM().flatMap(n => (S.sem[n].plus || []).map((x, i) => ({ ...x, n, i })));
const reserve = () => PLUS().filter(x => x.fait).length - SEM().reduce((t, n) => t + (S.sem[n].bonus || []).length, 0);
const gagnes = () => SEM().reduce((t, n) => t + ORDRE.filter(p => finie(n, p)).length + (pleine(n) ? 1 : 0), 0) + PLUS().filter(x => x.fait).length;
const GAINS = [{ t: 'Un jeu vidéo en promo', prix: 15 }, { t: 'Un beau carnet et de bons crayons', prix: 25 }, { t: 'Le jeu que j\'attends', prix: 60 }];
const gains = () => S.moi.gains || GAINS, jetons = () => gagnes() - (S.moi.recus || []).reduce((t, x) => t + x.prix, 0);
/* ── l'évolution : un palier gagné reste gagné ; V.apercu sert à essayer les suivants ── */
const acquis = () => Math.max(S.moi.niv || 0, niveau(gagnes())), niv = () => V.apercu ?? acquis();
/* plusieurs photos par semaine, une par feuille ; d.photo reste la première */
const photos = n => { const d = S.sem[n]?.d; return d?.photos || (d?.photo ? [d.photo] : []); }, poserPhotos = (n, L) => { const d = S.sem[n].d; d.photos = L; if (L.length) d.photo = L[0]; else delete d.photo; };
const choisie = n => { const L = photos(n); return L.includes(V.ph) ? V.ph : L.at(-1); };
const auMur = () => SEM().flatMap(photos).slice(-4).map(i => esc(url(i)));
const reste = () => { const k = acquis(), p = ETATS[k + 1]; return p ? Math.max(1, p[0] - gagnes()) : 0; };
const mot1 = (k, t) => `${k} ${t}${k > 1 ? 's' : ''}`;
const rappels = () => Object.fromEntries(ORDRE.map(p => [p, [S.moi.rap?.[p]?.j || RAPPELS[p][0], S.moi.rap?.[p]?.h || RAPPELS[p][1], RAPPELS[p][2]]]));
const profil = type => {
  const film = type === 'film', avis = [], ponts = []; for (const n of SEM()) { const f = S.sem[n].f, l = S.sem[n].l; const un = x => ({ titre: x.titre, note: x.note, aime: x.aime, pas: x.pas, mot: x.mot }); if (f?.vu && f.titre) (film ? avis : ponts).push(un(f)); if (l?.titre && l.note) (film ? ponts : avis).push(un(l)); }
  return { debut: (film ? S.moi.films : S.moi.livres) || [], non: [...(S.moi.non || []), ...SEM().flatMap(n => [S.sem[n].l?.titre].filter(Boolean)), ...PLUS().filter(x => 'fl'.includes(x.p)).map(x => x.t)], avis, ponts };
};

/* ── état de l'écran ── */
const V = { page: 'semaine', n: ceSemaine(), p: null, humeur: {}, tirage: {}, occupe: '', msg: '' };
const son = f => { if (S.moi.muet) return; try { const a = new Audio('son/' + f + '.mp3'); a.volume = .5; a.play().catch(() => {}); } catch (e) {} };
/* ── les livres : choisis et commandés à l'avance ── */
const DELAI = 10, libreL = de => { for (let k = de; k <= 52; k++) if (!lect(k).titre) return k; return 0; };
const numeros = (x, n) => x.fmt === 'manga' ? S.sem[n]?.mini ? [x.tome || 1] : [x.tome || 1, (x.tome || 1) + 1] : x.tome > 1 ? [x.tome] : [];
const nomL = (x, n) => { const t = numeros(x, n); return x.titre + (t.length > 1 ? `, tomes ${t[0]} et ${t[1]}` : t.length && !/tome/i.test(x.titre) ? `, tome ${t[0]}` : ''); };
const auteur = x => String(x.par || '').split(/,| et /)[0].trim();
const BOUTIQUES = [['Fnac', q => 'https://www.fnac.com/SearchResult/ResultList.aspx?Search=' + q], ['Amazon', q => 'https://www.amazon.fr/s?k=' + q], ['Place des libraires', q => 'https://www.placedeslibraires.fr/listeliv.php?base=paper&mots_recherche=' + q]];
const limite = n => { const d = lundi(n); d.setDate(d.getDate() - DELAI); return d; };
const avant = n => { const d = limite(n), j = new Date(); return d <= j ? 'aujourd\'hui' : 'avant le ' + jm(d); };
const debutL = n => { let k = n; while (k > 1 && !S.sem[k]?.l?.titre) k--; return S.sem[k]?.l?.titre ? k : n; };
function achatHtml(n) {
  const x = lect(n), t = numeros(x, n), L = (t.length ? t : [0]).map(k => [k ? `Tome ${k}` : '', encodeURIComponent([x.titre, k ? 'tome ' + k : '', auteur(x)].filter(Boolean).join(' '))]);
  return `${x.achat ? '' : `<p class="petit">À commander ${avant(n)}, pour l'avoir à temps. Regarde d'abord à ta médiathèque : sur l'année, ça change tout pour le budget.</p>${L.map(([k, q]) => `<div class="achat">${k ? `<b>${k}</b>` : ''}${BOUTIQUES.map(([nom, u]) => `<a class="bt clair" href="${esc(u(q))}" target="_blank" rel="noopener">${nom}</a>`).join('')}</div>`).join('')}`}<div class="seg" role="group" aria-label="Où en est le livre">${['À commander', 'Commandé', 'Chez moi'].map((m, i) => `<button data-a="achat" data-v="${i}" data-n="${n}" aria-pressed="${(x.achat || 0) === i}">${m}</button>`).join('')}</div>`;
}
/* Ce qui presse côté livres : choisir, ou commander */
function alerteL() {
  const c = ceSemaine(), k = libreL(c + 1), acheter = [0, 1, 2, 3].map(i => c + i).find(n => n <= 52 && S.sem[n]?.l?.titre && !S.sem[n].l.achat && !finie(n, 'l'));
  if (acheter) return [nomL(lect(acheter), acheter), `À commander ${avant(acheter)}`, 'Commander']; if (k && k <= c + 2) return ['Choisis ta prochaine lecture', `Pour la semaine du ${jm(lundi(k))}. Il faut le temps de la recevoir.`, 'Choisir']; return null;
}

/* ── la semaine ── */
const OBJ = (p, c = '') => `<img class="objet ${c}" src="objets/${p}.webp" alt="">`;
function recit(n, p) {
  const s = S.sem[n] || {}, l = lect(n);
  if ((s.joker || []).includes(p)) return ['Offert par ta carte', '']; if ((s.bonus || []).includes(p)) return ['Validé avec un bonus', ''];
  if (p === 'f') return s.f?.vu ? [s.f.titre, s.f.note ? s.f.note + ' sur 5' : 'Vu'] : s.f?.titre ? [s.f.titre, 'À regarder'] : ['À choisir', 'Trois idées t\'attendent'];
  if (p === 'l') return l.titre ? [nomL(l, n), finie(n, 'l') ? 'Lu' : nbParts(l) > 1 ? `Partie ${l.part || 1} sur ${nbParts(l)}` : ['À commander', 'Commandé', 'À lire'][S.sem[debutL(n)]?.l?.achat || 0]] : ['À choisir', 'Comics, mangas ou roman'];
  if (p === 'd') return [sujet(n).titre, s.mini ? 'Une leçon suffit' : 'Trois leçons sur papier'];
  const M = mission(progE(n)); return [ECHECS[progE(n) - 1].titre, `${s.e?.np || 0} partie${(s.e?.np || 0) > 1 ? 's' : ''} sur ${M.parties}`];
}
const jour = (n, p) => n === ceSemaine() && !!S.moi.rap && rappels()[p][0].includes(new Date().getDay() || 7) ? 1 : 0;
function prochaine(n) {
  const R = ORDRE.filter(p => !finie(n, p)).sort((x, y) => jour(n, y) - jour(n, x) || faites(n, x) / attendu(n, x) - faites(n, y) / attendu(n, y)); if (!R.length) return null; const p = R[(V.saut || 0) % R.length], [t, u] = recit(n, p), T = S.sem[n]?.[p]?.t || [];
  if (p === 'd') { const i = suivanteD(n); return { p, t: Dessin.nomSeance(prog(n), i), u: `Leçon ${i + 1} sur 3. Vingt minutes, une feuille, un crayon.`, b: 'Commencer', a: `data-a="cours" data-v="${i}"`, R }; }
  if (p === 'e') { const M = mission(progE(n)); return { p, t: !T[0] ? M.liens[0][0] : !T[1] ? `${M.problemes} ${M.nom}` : `${M.parties} parties cette semaine`, u: !T[0] ? `Sur ${M.liens[0][1]}. Un quart d'heure.` : !T[1] ? 'Sur Lichess. Un quart d\'heure.' : `Tu en es à ${S.sem[n]?.e?.np || 0}.`, b: 'Voir la mission', R }; }
  return { p, t: t === 'À choisir' ? p === 'f' ? 'Choisis ton film' : 'Choisis ta lecture' : t, u, b: t === 'À choisir' ? 'Choisir' : 'Ouvrir', R };
}
function suiteHtml(n) {
  const k = jetons(), G = gains().filter(g => g.t), g = G[S.moi.gv] || [...G].sort((x, y) => x.prix - y.prix)[0], L = PLUS().filter(x => !x.fait), x = L.at(-1);
  return `<div class="duo"><button class="large-carte" data-a="gains"><span class="jeton">${k}</span><span><b>${g ? k >= g.prix ? 'À toi : ' + esc(g.t) : esc(g.t) : 'Tes récompenses'}</b><small>${g ? k >= g.prix ? 'Tu l\'as gagné. Touche pour le prendre.' : `Encore ${mot1(g.prix - k, 'jeton')}` : 'Choisis pour quoi tu joues.'}</small>${g ? `<i class="barre"><i style="width:${Math.min(100, k / g.prix * 100)}%"></i></i>` : ''}</span></button>
  <button class="large-carte" data-a="plus"><span><b>${x ? esc(x.t) : 'J\'ai plus de temps'}</b><small>${x ? 'Ton bonus en cours' : 'Un bonus tout de suite, pour un jeton de plus.'}</small></span>${ico('droite')}</button></div>`;
}
function semaine() {
  const n = V.n, s = S.sem[n] || {}, c = ceSemaine(), creux = n === c && c > 2 && !s.mini && !s.pause && ORDRE.every(p => !faites(n, p)) && [c - 1, c - 2].reduce((t, k) => t + (S.sem[k]?.pause ? 2 : ORDRE.filter(p => finie(k, p)).length), 0) < 3;
  const d = lundi(n), fin = new Date(d); fin.setDate(d.getDate() + 6); const ok = ORDRE.reduce((t, p) => t + faites(n, p) / attendu(n, p), 0) / 4, h = s.pause ? null : prochaine(n), al = n === c ? alerteL() : null;
  const k = niv(), suite = ETATS[acquis() + 1];
  return `<section class="ma-piece"><button class="vue" data-a="evo" aria-label="Voir comment ton appli évolue">${k < 9 ? vue(k, auMur()) : ''}</button><div class="tete"><div><p>${d.getMonth() === fin.getMonth() ? jm(d).split(' ')[0] : jm(d)} au ${jm(fin)}${n === c ? '' : n < c ? ', à compléter' : ', en avance'}</p><h2>Semaine ${n}</h2></div><div class="fleches"><button class="rond" data-a="avant" aria-label="Semaine précédente" ${n < 2 ? 'disabled' : ''}>${ico('gauche')}</button><button class="rond" data-a="apres" aria-label="Semaine suivante" ${n > 51 ? 'disabled' : ''}>${ico('droite')}</button></div><svg class="anneau" viewBox="0 0 64 64" role="img" aria-label="${Math.round(ok * 100)} % de la semaine"><circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="27" pathLength="100" style="stroke-dasharray:${ok * 100} 101" class="${ok ? '' : 'nul'}"/><text x="32" y="37.5">${Math.round(ok * 100)}%</text></svg></div><button class="puce" data-a="evo"><span><b>${esc(ETATS[k][1])}</b><small>${suite ? `Encore ${mot1(reste(), 'jeton')} avant « ${esc(suite[1])} »` : 'Dernier palier atteint'}</small><i class="barre"><i style="width:${suite ? Math.max(4, (gagnes() - ETATS[acquis()][0]) / (suite[0] - ETATS[acquis()][0]) * 100) : 100}%"></i></i></span>${ico('droite')}</button></section>
  ${creux ? `<div class="bande"><p><b>Te revoilà</b>Rien à rattraper. Cette semaine, une version courte suffit.</p><button class="bt clair" data-a="mini">Version courte</button></div>` : ''}
  <div class="accueil">${h ? `<section class="hero" data-p="${h.p}"><div><p>${jour(n, h.p) ? 'Prévu aujourd\'hui' : h.R.length > 1 ? 'Et maintenant' : 'Dernier objectif'}</p><h3>${esc(h.t)}</h3><p class="u">${esc(h.u)}</p><div class="rangee"><button class="bt" ${h.a || 'data-a="ouvre"'} data-p="${h.p}">${h.b}</button>${h.R.length > 1 ? '<button class="lien" data-a="saut">Autre chose</button>' : ''}</div></div>${OBJ(h.p)}</section>` : `<section class="hero fini"><div><p>${s.pause ? 'Semaine de pause' : 'Semaine réussie'}</p><h3>${s.pause ? 'On souffle' : 'Les quatre sont faits'}</h3><p class="u">${s.pause ? 'Elle ne compte pas contre toi.' : s.carte ? 'Profite. La suite arrive lundi.' : 'Tu as gagné une carte surprise.'}</p>${s.pause || s.carte ? '' : '<div class="rangee"><button class="bt" data-a="pioche">Piocher ma carte</button></div>'}</div><span class="tas">${ORDRE.map(p => OBJ(p)).join('')}</span></section>`}
  ${al ? `<div class="bande" data-p="l">${OBJ('l')}<p><b>${esc(al[0])}</b>${esc(al[1])}</p><button class="bt clair" data-a="ouvre" data-p="l">${al[2]}</button></div>` : ''}
  <div class="tuiles">${ORDRE.map(p => { const [t, u] = recit(n, p), N = attendu(n, p), f = s.pause ? 0 : faites(n, p); return `<button class="tuile${f >= N ? ' ok' : ''}" data-p="${p}" data-a="case"><span class="nom">${PIL[p]}</span>${OBJ(p)}<b>${esc(t)}</b><small>${esc(f >= N ? 'Terminé' : u)}</small><span class="pas">${Array.from({ length: N }, (_, i) => `<i class="${i < f ? 'ok' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div></div>
  ${n === c ? suiteHtml(n) : ''}<button class="lien centre" data-a="envie">Pas envie cette semaine ?</button>`;
}

/* ── volets ── */
const chips = (liste, pris, a, multi) => `<div class="chips">${liste.map(([k, t]) => `<button type="button" data-a="${a}" data-v="${esc(k)}" aria-pressed="${multi ? (pris || []).includes(k) : pris === k}">${esc(t)}</button>`).join('')}</div>`;
const cours = (i, t, mot, f) => `<li><button class="cours" data-a="cours" data-v="${i}" ${(f || [])[i] ? 'data-ok' : ''}><i></i><span>${esc(t)}<small>${(f || [])[i] ? 'Fait. ' : ''}${esc(mot)}</small></span></button></li>`;
const taches = (p, L, t) => `<ul class="taches">${L.map((x, i) => `<li><button role="checkbox" aria-checked="${!!(t || [])[i]}" data-a="tache" data-v="${i}"><i></i><span>${x}</span></button></li>`).join('')}</ul>`;
const AIME = [['histoire', 'L\'histoire'], ['personnages', 'Les personnages'], ['ambiance', 'L\'ambiance'], ['image', 'Le dessin, l\'image'], ['humour', 'L\'humour'], ['surprise', 'Les surprises'], ['rythme', 'Le rythme']], PAS = [['lent', 'Trop lent'], ['long', 'Trop long'], ['previsible', 'Prévisible'], ['froid', 'Pas touché'], ['confus', 'Trop confus'], ['sombre', 'Trop sombre']];
function avisHtml(x) { return `<h3>Ta note</h3><div class="etoiles" role="group" aria-label="Note">${[1, 2, 3, 4, 5].map(i => `<button data-a="note" data-v="${i}" class="${i <= (x.note || 0) ? 'ok' : ''}" aria-label="${i} sur 5">${ico('etoile')}</button>`).join('')}</div>${x.note ? `<h3>Ce que tu as aimé</h3>${chips(AIME, x.aime, 'aime', 1)}<h3>Ce qui t'a gêné</h3>${chips(PAS, x.pas, 'pas', 1)}<label class="ch">Un mot pour t'en souvenir<textarea id="mot" data-champ="mot" maxlength="400">${esc(x.mot)}</textarea></label><p class="petit">Mes prochains conseils partiront de là.</p>` : ''}`; }
function tirageHtml(type) {
  const T = V.tirage[type]; if (V.occupe === type) return `<p class="gout">Je relis tes avis et je cherche…</p>`; if (!T) return '';
  return `${T.gout ? `<p class="gout">${esc(T.gout)}</p>` : ''}<div class="cartes">${T.choix.map((c, i) => `<div class="choix"><em>${ROLES[c.role]}</em><b>${esc(c.titre)}</b><small>${esc([c.par, c.an || '', c.min ? c.min + ' min' : ''].filter(Boolean).join(', '))}</small><p>${esc(c.mot)}</p><div class="rang"><button class="bt c" data-a="prendre" data-v="${i}">Je prends</button><button class="lien" data-a="connu" data-v="${i}">Déjà ${type === 'film' ? 'vu' : 'lu'}</button><button class="lien" data-a="bof" data-v="${i}">Pas pour moi</button></div></div>`).join('')}</div>${T.par === 'liste' ? `<p class="petit">${T.rate ? 'Claude n\'a pas répondu : ' : ''}Ces idées viennent de ma liste, triée selon tes goûts.</p>` : ''}${TEL ? `<button class="bt clair large" data-a="claude" data-v="${type}" style="margin-top:12px">En parler avec Claude</button>` : ''}`;
}
const HUM = [['leger', 'Léger'], ['captivant', 'Captivant'], ['beau', 'Beau à voir'], ['drole', 'Drôle'], ['malin', 'Qui fait réfléchir'], ['surprise', 'Surprends-moi']];
const libre = t => `<label class="ch">J'ai déjà mon idée<input type="text" id="libre" maxlength="90" placeholder="${t}"></label><button class="lien" data-a="libre">Prendre ce titre</button>`;
const aide = p => { const k = p + V.n, r = V.aide && V.aide.k === k ? V.aide.t : ''; return `<div class="rangee"><button class="bt clair" data-a="aide" ${V.occupe ? 'disabled' : ''}>${V.occupe === 'aide' ? 'J\'écris…' : 'Je bloque, explique-moi'}</button></div>${r ? `<p class="avis">${esc(r)}</p>` : ''}`; };
const vers = () => { const c = ceSemaine(); return V.n > c && !lect(V.n).titre ? V.n : libreL(Math.max(V.n, c) + 1); };
const derniere = k => [...SEM()].reverse().filter(n => n < k).map(n => S.sem[n].l).find(l => l && l.titre && l.fmt !== 'roman' && !(l.part > 1) && (l.note || 3) >= 4) || [...SEM()].reverse().filter(n => n < k).map(n => S.sem[n].l).find(l => l && l.titre && l.fmt === 'manga' && !l.note);
const formats = f => `<div class="seg" role="group" aria-label="Format">${[['comics', 'Un comics'], ['manga', 'Deux mangas'], ['roman', 'Un roman']].map(([k, t]) => `<button data-a="fmt" data-v="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>`;
const textePalier = k => { const P = ETATS[k], f = P[0] - gagnes(); return `<h3>${esc(P[1])}</h3><p class="petit">${k === acquis() ? 'Tu es ici.' : k < acquis() ? 'Déjà gagné.' : `Encore ${mot1(Math.max(1, f), 'jeton')}.`}</p><ul class="lignes"><li>${esc(P[2])}</li><li>${esc(P[3])}</li></ul><div class="rangee"><button class="bt" data-a="essayer">${k === acquis() ? 'Revenir à l\'appli' : 'Essayer ce palier'}</button></div>`; };
const VOLETS = {
  f() {
    const x = S.sem[V.n]?.f || {}; if (x.titre) return `<h2>${esc(x.titre)}</h2><p class="petit">${esc([x.par, x.an || '', x.min ? x.min + ' min' : ''].filter(Boolean).join(', '))}</p>${x.idee ? `<p class="mot">${esc(x.idee)}</p>` : ''}${x.vu ? avisHtml(x) : `<div class="rangee"><button class="bt c" data-a="vu">Je l'ai vu</button></div>`}<div class="rangee"><button class="lien" data-a="changer">${x.vu ? 'Je me suis trompé' : 'Changer de film'}</button></div>`;
    return `<h2>Ton film de la semaine</h2><p class="mot">${profil('film').avis.length ? 'Je pars de ce que tu as aimé, et de ce qui t\'a ennuyé.' : 'Plus tu me donnes ton avis, mieux je tombe.'}</p><h3>Ce soir, plutôt…</h3>${chips(HUM, V.humeur.k, 'humeur')}<h3>Tu as combien de temps ?</h3>${chips([['95', 'Moins de 1 h 35'], ['125', 'Environ 2 h'], ['0', 'Toute la soirée']], String(V.humeur.max ?? ''), 'duree')}<div class="rangee"><button class="bt c large" data-a="tirer" data-v="film" ${V.occupe ? 'disabled' : ''}>${V.tirage.film ? 'Trois autres films' : 'Pioche-moi trois films'}</button></div>${tirageHtml('film')}${libre('Titre du film')}`;
  },
  l() {
    const n = V.n, c = ceSemaine(), x = lect(n), m = S.sem[n]?.mini; let h = '';
    if (x.titre) {
      const N = nbParts(x), roman = N > 1, fin = finie(n, 'l') && !(roman && (x.part || 1) < N), T = roman ? [(x.part || 1) < N ? (x.part || 1) === 1 && N === 2 ? 'Je suis arrivé à la moitié' : `J'ai lu la partie ${x.part || 1} sur ${N}` : 'Je l\'ai terminé'] : x.fmt === 'manga' ? numeros(x, n).map(k => `Tome ${k} lu`) : ['Je l\'ai lu'];
      h = `<h2>${esc(nomL(x, n))}</h2><p class="petit">${esc([x.par, x.an || ''].filter(Boolean).join(', '))}</p>${x.idee ? `<p class="mot">${esc(x.idee)}</p>` : ''}${finie(n, 'l') || (x.part || 1) > 1 ? '' : achatHtml(n)}${n > c + 1 ? '' : taches('l', T, x.t)}${fin ? avisHtml(x) : ''}${x.fmt !== 'manga' && (x.part || 1) === 1 ? `<h3>Un gros livre ?</h3>${chips([...(x.fmt === 'roman' ? [] : [['1', 'Une semaine']]), ['2', 'Deux semaines'], ['3', 'Trois'], ['4', 'Quatre']], String(N), 'parts')}` : ''}<button class="lien" data-a="changer">Changer de lecture</button>`;
    } else if (n <= c) h = `<h2>Ta lecture de la semaine</h2><p class="mot">Un livre commandé aujourd'hui arriverait trop tard. As-tu déjà quelque chose chez toi, même à relire ?</p>${formats(V.fmt || S.moi.fmt || 'comics')}<label class="ch">Son titre<input type="text" id="libre" maxlength="90"></label><div class="rangee"><button class="bt c" data-a="libre" data-v="${n}">Je lis celui-là</button></div>`;
    const k = vers(), pret = [1, 2, 3].map(i => n + i).filter(q => q <= 52 && S.sem[q]?.l?.titre); if (n >= c) h += pret.map(q => `<section class="suite"><p class="petit">Semaine du ${jm(lundi(q))}</p><h3>${esc(nomL(S.sem[q].l, q))}</h3>${achatHtml(q)}</section>`).join('');
    if (!k || n < c) return h; if (k > c + 3 && k !== n) return h + `<p class="petit">Tu as trois semaines d'avance : rien d'autre à choisir pour l'instant.</p>`;
    const f = V.fmt || S.moi.fmt || 'comics', suite = derniere(k);
    return h + `<section class="suite"><p class="petit">À choisir maintenant</p><h2>Ta lecture du ${jm(lundi(k))}</h2>${x.titre || n > c ? formats(f) : ''}${suite ? `<div class="rangee"><button class="bt clair large" data-a="suite">Continuer ${esc(suite.titre)}</button></div>` : ''}<h3>Plutôt…</h3>${chips(HUM, V.humeur.k, 'humeur')}<div class="rangee"><button class="bt c large" data-a="tirer" data-v="${f}" ${V.occupe ? 'disabled' : ''}>${V.tirage[f] ? 'Trois autres idées' : 'Propose-moi trois idées'}</button></div>${tirageHtml(f)}<label class="ch">J'ai déjà mon idée<input type="text" id="libre2" maxlength="90" placeholder="Titre"></label><button class="lien" data-a="libre" data-v="${k}">Prendre ce titre</button></section>`;
  },
  d() {
    const n = V.n, x = S.sem[n]?.d || {}, D = sujet(n), q = prog(n), P = photos(n), F = choisie(n), suiv = n >= ceSemaine() && n < 47 && rang(n) < 47, m = S.sem[n]?.mini;
    const L = [0, 1, 2].map(i => cours(i, Dessin.nomSeance(q, i), dejaFaite(n, i) && !x.t?.[i] ? 'Déjà vue, à refaire sans regarder' : 'Sur ta feuille, téléphone à côté', x.t)).join('');
    return `<h2>${esc(D.titre)}</h2><p class="mot">${esc(D.mot)}</p>${m ? '<p class="petit">Version courte : une seule leçon suffit.</p>' : ''}<ul class="taches">${L}</ul>${aide('d')}${suiv || x.av ? `<div class="rangee">${suiv && !(finie(n, 'd') && S.sem[n + 1]?.d?.k) ? `<button class="lien" data-a="facile">Trop facile ? Passer à l'étape suivante</button>` : ''}${x.av ? '<button class="lien" data-a="revenir">Revenir à l\'étape d\'avant</button>' : ''}</div>` : ''}
    <h3>${P.length > 1 ? `Tes ${P.length} feuilles de la semaine` : 'Ton dessin de la semaine'}</h3>${F ? `<img class="photo" src="${url(F)}" alt="Ton dessin de la semaine ${n}">` : ''}${P.length > 1 ? `<div class="vignettes">${P.map((k, i) => `<button data-a="voirPhoto" data-v="${esc(k)}" aria-label="Feuille ${i + 1}" aria-pressed="${k === F}"><img src="${url(k)}" alt=""></button>`).join('')}</div>` : ''}${depot ? `<div class="rangee"><label class="bt ${F ? 'clair' : 'c'}" for="photo">${V.occupe === 'photo' ? 'J\'enregistre…' : F ? 'Ajouter une autre photo' : 'Ajouter mes photos'}</label><input type="file" id="photo" accept="image/*" multiple hidden>${F ? `<button class="bt c" data-a="regard" ${V.occupe ? 'disabled' : ''}>${V.occupe === 'regard' ? 'Je regarde…' : TEL ? 'Le montrer à Claude' : 'Qu\'en penses-tu ?'}</button><button class="lien" data-a="retirerPhoto">${V.sur === F ? 'Touche encore pour la retirer' : 'Retirer cette photo'}</button>` : ''}</div>${F ? '' : '<p class="petit">Une photo par feuille si tu veux. Tu peux en choisir plusieurs d\'un coup.</p>'}` : `<p class="petit">L'ajout de photo n'est pas disponible ici. Garde ta feuille datée.</p>`}${V.msg ? `<p class="petit">${esc(V.msg)}</p>` : ''}${x.avis && (!x.avisDe || x.avisDe === F) ? `<p class="avis">${esc(x.avis)}</p>` : ''}${programmeD()}`;
  },
  e() {
    const n = V.n, x = S.sem[n]?.e || {}, q0 = progE(n), E = ECHECS[q0 - 1], M = mission(q0), m = S.sem[n]?.mini, t = x.t || [], np = x.np || 0, k = CAUSES[S.sem[n - 1]?.e?.cause], elo = [...SEM()].reverse().map(q => q <= n && S.sem[q].e?.elo).find(Boolean), b = vise(n), pal = PALIERS.find(q => n <= q[0]), avance = b > prevu(n), dur = ECHECS[Math.min(52, q0 + 13) - 1];
    const lien = (u, nom, o) => `<a class="bt ${o ? 'clair' : 'c'}" href="${u}" target="_blank" rel="noopener">${nom}</a>`, coche = (i, mot) => `<button class="lien" data-a="tache" data-v="${i}" role="checkbox" aria-checked="${!!t[i]}">${t[i] ? 'Fait' : mot}</button>`;
    return `<h2>${esc(E.titre)}</h2><p class="mot">${esc(E.mot)}</p>${m ? '<p class="petit">Version courte : une seule des trois missions suffit.</p>' : ''}
    <section class="mission${t[0] ? ' ok' : ''}"><p>Apprendre</p>${M.liens.map(l => `<h3>${esc(l[0])}</h3><div class="rangee">${lien(l[2], 'Ouvrir ' + l[1])}</div>`).join('')}<p class="petit">La page te demande de payer, ou ne s'ouvre pas ? <a href="https://lichess.org/practice" target="_blank" rel="noopener">Les exercices de Lichess</a> sont tous gratuits.</p>${coche(0, 'C\'est fait')}</section>
    <section class="mission${t[1] ? ' ok' : ''}"><p>S'entraîner</p><h3>${M.problemes} ${esc(M.nom)}</h3><p class="petit">${q0 < 5 ? 'Prends ton temps : trouve le coup avant de toucher une pièce.' : 'Dix un jour, dix un autre. Puis cinq mélangés, sans connaître le thème, comme dans une vraie partie.'}</p><div class="rangee">${lien(entrainer(M.theme), 'Ouvrir Lichess')}${q0 > 4 && M.theme !== 'mix' ? lien(entrainer('mix'), 'Cinq mélangés', 1) : ''}${k && k[1] && k[1] !== M.theme ? lien(entrainer(k[1]), 'Réparer : ' + k[2], 1) : ''}${avance && dur.theme !== M.theme ? lien(entrainer(dur.theme), 'Plus dur : ' + dur.nom, 1) : ''}</div>${coche(1, 'C\'est fait')}</section>
    <section class="mission${np >= M.parties ? ' ok' : ''}"><p>Jouer</p><h3>${M.parties} parties de dix minutes</h3><p class="petit">Une idée en tête : ${esc(E.titre.toLowerCase())}. Après chaque défaite, deux minutes : retrouve le coup où tout a basculé. C'est là que tu progresses le plus.</p><div class="compte"><button class="rond" data-a="partie" data-v="-1" aria-label="Une partie de moins" ${np ? '' : 'disabled'}>−</button><b aria-live="polite">${np}<small> sur ${M.parties}</small></b><button class="rond plein" data-a="partie" data-v="1" aria-label="Une partie de plus">+</button></div><div class="rangee">${lien('https://www.chess.com/play/online', 'Jouer sur chess.com')}</div></section>
    <section class="mission"><p>Ton Elo</p><h3>${avance ? `Prochain palier : ${b}` : `Atteindre ${b} avant le ${jm(new Date(lundi(pal[0] + 1) - 864e5))}`}</h3><p class="petit">${elo ? `${avance ? `Tu as déjà passé les ${prevu(n)} prévus : tu es en avance. ` : ''}Tu es à ${elo}. Il te manque ${b - elo} points.` : 'À l\'inscription, choisis le niveau débutant. Joue tes premières parties, puis note ton classement ici. Il va sûrement baisser au début : c\'est le site qui te cherche des adversaires.'}</p>${plat(n) ? '<p class="gout">Ton classement ne bouge plus depuis un mois. Ça arrive à tout le monde. Cette semaine, joue moins mais relis toutes tes parties, et refais les problèmes de ce qui te coûte le plus.</p>' : ''}<label class="ch">Mon classement cette semaine<input type="number" id="elo" data-champ="elo" inputmode="numeric" min="100" max="3000" value="${x.elo || ''}"></label></section>
    <h3>Ce qui t'a fait perdre le plus souvent</h3>${chips(Object.entries(CAUSES).map(([p, q]) => [p, q[0]]), x.cause, 'cause')}<p class="petit">La mission de la semaine prochaine s'adapte à ta réponse.</p>${aide('e')}`;
  },
  plus() {
    const p = V.plus, L = PLUS().filter(x => !x.fait), R = reserve(), n = ceSemaine();
    const enCours = L.length ? `<h3>En cours</h3><div class="cartes">${L.map(x => `<div class="choix" data-p="${x.p}"><em>${PIL[x.p]}</em><b>${esc(x.t)}</b>${x.m ? `<p>${esc(x.m)}</p>` : ''}<div class="rang"><button class="bt c" data-a="bonusFait" data-v="${x.n}-${x.i}">${{ f: 'Je l\'ai vu', l: 'Je l\'ai lu' }[x.p] || 'C\'est fait'}</button>${x.u ? `<a class="lien" href="${esc(x.u)}" target="_blank" rel="noopener">Ouvrir ${esc(x.s)}</a>` : ''}<button class="lien" data-a="bonusNon" data-v="${x.n}-${x.i}">Retirer</button></div></div>`).join('')}</div>` : '';
    let h = ''; if (p === 'd' || p === 'e') { const I = idees(p, p === 'd' ? prog(n) : progE(n)), x = I[(V.tourne || 0) % I.length]; h = `<div class="cartes"><div class="choix" data-p="${p}"><em>${PIL[p]}</em><b>${esc(x[1])}</b><p>${esc(x[2])}</p><div class="rang"><button class="bt c" data-a="bonus" data-v="${p}">Je le fais</button><button class="lien" data-a="tourne">Autre idée</button></div></div></div>${p === 'd' && n < 52 ? `<button class="lien" data-a="avanceD">Ou prendre une leçon d'avance</button>` : ''}`; }
    if (p === 'f') h = `<div data-p="f"><div class="rangee"><button class="bt c large" data-a="tirer" data-v="film" ${V.occupe ? 'disabled' : ''}>${V.tirage.film ? 'Trois autres films' : 'Pioche-moi trois films'}</button></div>${tirageHtml('film')}<label class="ch">J'ai déjà mon idée<input type="text" id="bonusTitre" maxlength="90" placeholder="Titre du film"></label><button class="lien" data-a="bonus" data-v="f">Prendre ce titre</button></div>`;
    if (p === 'l') { const d = lect(n); h = `<div data-p="l"><p class="mot">Un tome ou un album que tu as déjà chez toi, pour commencer tout de suite.</p><label class="ch">Son titre<input type="text" id="bonusTitre" maxlength="90" value="${d.titre && d.fmt !== 'roman' ? esc(`${d.titre}, tome ${(numeros(d, n).at(-1) || 1) + 1}`) : ''}"></label><div class="rangee"><button class="bt c" data-a="bonus" data-v="l">Je le lis</button></div></div>`; }
    return `<h2>Plus de temps ?</h2><p class="mot">Chaque bonus te donne un jeton. Et il se met de côté : une semaine chargée, il peut remplacer un objectif.</p>${R > 0 ? `<p class="gout">${R} bonus de côté</p>` : ''}${enCours}<h3>De quoi as-tu envie ?</h3><div class="quoi">${ORDRE.map(q => `<button data-a="quoi" data-v="${q}" data-p="${q}" aria-pressed="${p === q}">${OBJ(q)}${PIL[q]}</button>`).join('')}</div>${h}`;
  },
  evo() {
    const k = V.vu ?? niv();
    return `<h2>Ton appli évolue</h2><p>Chaque objectif réussi te donne un jeton. Chaque palier embellit ta pièce, et toute l'appli avec elle. Ce qui est gagné reste gagné.</p><div class="apercu">${vue(k, auMur())}</div><input type="range" id="palierVu" min="0" max="${ETATS.length - 1}" value="${k}" aria-label="Palier"><div id="palierTexte">${textePalier(k)}</div>`;
  },
  gains() {
    const k = jetons(), G = gains(), R = S.moi.recus || [];
    return `<h2>Tes récompenses</h2><p class="mot">Un objectif réussi, un jeton. Une semaine complète ou un bonus, un jeton de plus. Une semaine parfaite en rapporte cinq.</p><div class="solde"><span class="jeton">${k}</span><b>${k > 1 ? 'jetons à dépenser' : 'jeton à dépenser'}</b></div>
    <div class="cartes">${G.map((g, i) => `<div class="choix"><b>${esc(g.t)}</b><small>${k >= g.prix ? 'Tu peux te l\'offrir.' : `${g.prix} jetons, encore ${g.prix - k}`}</small><i class="barre"><i style="width:${Math.min(100, k / g.prix * 100)}%"></i></i><div class="rang">${k >= g.prix ? `<button class="bt" data-a="offrir" data-v="${i}">Je me l'offre</button>` : `<button class="lien" data-a="viser" data-v="${i}">${S.moi.gv === i ? 'C\'est mon objectif' : 'Viser celle-là'}</button>`}<button class="lien" data-a="oterGain" data-v="${i}">Retirer</button></div></div>`).join('')}</div>
    <h3>La tienne</h3><p>Quelque chose dont tu as vraiment envie, et que tu ne t'offres pas autrement.</p><label class="ch">Ma récompense<input type="text" id="gain" maxlength="80" value="${esc(V.gain)}"></label>${chips([['10', '10 jetons, deux semaines'], ['25', '25, cinq semaines'], ['60', '60, trois mois'], ['120', '120, six mois']], String(V.prix || 25), 'prix')}<div class="rangee"><button class="bt clair" data-a="ajouterGain">Ajouter</button></div>${R.length ? `<h3>Déjà gagné</h3><ul class="lignes">${R.map(x => `<li>${esc(x.t)}<span>${jm(new Date(x.d))}</span></li>`).join('')}</ul>` : ''}`;
  },
  rappels() {
    const R = rappels(), J = [['1', 'L'], ['2', 'M'], ['3', 'M'], ['4', 'J'], ['5', 'V'], ['6', 'S'], ['7', 'D']], N = ['', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
    return `<h2>Tes rappels</h2><p class="mot">Choisis tes jours et tes heures. Ton agenda t'enverra une notification, même si Cap 2027 est fermé.</p>${ORDRE.map(p => `<section class="mission" data-p="${p}"><p>${PIL[p]}</p><div class="jours" role="group" aria-label="Jours">${J.map(([k, t]) => `<button data-a="jour" data-v="${p}${k}" aria-label="${N[k]}" aria-pressed="${R[p][0].includes(+k)}">${t}</button>`).join('')}</div><div class="rangee"><input type="time" class="heure" data-champ="rap-${p}" aria-label="Heure" value="${R[p][1]}">${R[p][0].length ? `<a class="bt clair" href="${esc(googleAgenda(R[p], R[p][2]))}" target="_blank" rel="noopener" data-rap="${p}">Google Agenda</a>` : ''}</div></section>`).join('')}${TEL ? '<div class="rangee"><button class="bt large" data-a="agenda">Tout mettre dans mon agenda</button></div>' : ''}<p class="petit">Dans Google Agenda, il reste à toucher « Enregistrer », une fois par objectif. L'appli te proposera aussi en premier ce qui est prévu le jour même.</p>`;
  },
  envie() {
    const s = S.sem[V.n] || {}, ph = SEM().filter(n => S.sem[n].d?.photo), faits = ORDRE.reduce((t, p) => t + total(p), 0), P = SEM().filter(n => S.sem[n].pause).length;
    return `<h2>Ça arrive à tout le monde</h2>${S.moi.pourquoi ? `<p class="mot">En janvier, tu m'as écrit : « ${esc(S.moi.pourquoi)} »</p>` : ''}${faits ? `<p class="mot">Depuis, tu as validé ${faits} objectif${faits > 1 ? 's' : ''}. Ils restent à toi.</p>` : ''}${ph.length > 1 ? `<div class="avap" style="margin-top:14px"><div><img src="${url(photos(ph[0])[0])}" alt=""><p>Semaine ${ph[0]}</p></div><div><img src="${url(photos(ph.at(-1)).at(-1))}" alt=""><p>Semaine ${ph.at(-1)}</p></div></div>` : ''}
    ${reserve() > 0 && V.n >= ceSemaine() - 1 && !pleine(V.n) ? `<h3>Tu as ${reserve()} bonus de côté</h3><p>Utilise-en un : l'objectif compte comme fait.</p><div class="chips">${ORDRE.filter(p => !finie(V.n, p)).map(p => `<button data-a="utiliser" data-v="${p}">${PIL[p]}</button>`).join('')}</div>` : ''}<h3>Je manque de temps</h3><p>Une leçon de dessin, une mission d'échecs, un tome ou un album, un film court. La semaine compte pareil.</p><div class="rangee"><button class="bt clair" data-a="mini">${s.mini ? 'Revenir à la version normale' : 'Passer en version courte'}</button></div>
    <h3>Je m'ennuie</h3><p>On change les règles : je tire un défi au hasard.</p><div class="rangee"><button class="bt clair" data-a="defi">Tirer un défi</button></div>
    <h3>J'ai besoin de souffler</h3><p>Une semaine de pause, sans rien devoir. Tu en as ${PAUSES} dans l'année${P ? `, il en reste ${Math.max(0, PAUSES - P)}` : ''}.</p><div class="rangee"><button class="bt clair" data-a="pause" ${!s.pause && P >= PAUSES ? 'disabled' : ''}>${s.pause ? 'Reprendre cette semaine' : 'Faire une pause'}</button></div>`;
  },
  depart() {
    const e = V.etape || 0, suiv = t => `<div class="rangee"><button class="bt" data-a="etape">${t}</button></div>`;
    if (e === 0) return `<span class="tas">${ORDRE.map(p => OBJ(p)).join('')}</span><h2>Ton année commence</h2><p class="mot">Chaque semaine, quatre objectifs : dessiner, progresser aux échecs, lire, voir un film.</p><p class="mot">Compte six à sept heures par semaine, film et lecture compris. Le but : ${BUT} semaines sur 52, parce qu'une année a aussi des trous.</p><p class="mot">Trois questions, et on commence. Le dessin et les échecs partent de zéro : rien à savoir avant.</p>${suiv('C\'est parti')}`;
    if (e === 1) return `<h2>Quels films as-tu adorés ?</h2><p class="mot">Trois ou plus. Je partirai de là.</p>${chips(['Retour vers le futur', 'Interstellar', 'The Truman Show', 'Matrix', 'Premier Contact', 'À couteaux tirés', 'Le Prestige', 'Arrête-moi si tu peux', 'The Social Network', 'La La Land', 'Intouchables', 'Spider-Man : New Generation', 'Princesse Mononoké', 'Your Name.', 'Douze hommes en colère', 'Le Parrain', 'Jurassic Park', 'Le Seigneur des anneaux : La Communauté de l\'anneau', 'Mad Max: Fury Road', 'Princess Bride'].map(t => [t, t]), S.moi.films, 'films', 1)}<label class="ch">D'autres, séparés par des virgules<input type="text" id="films2" data-champ="films2" value="${esc(S.moi.films2)}"></label>${suiv('Suite')}`;
    if (e === 2) return `<h2>Et côté lecture ?</h2><p class="mot">Ce que tu as déjà aimé.</p>${chips(['Life is Strange', 'Batman : Année Un', 'Watchmen', 'Invincible', 'Saga', 'Blacksad', 'Scott Pilgrim', 'Walking Dead', 'One Piece', 'Fullmetal Alchemist', 'Monster', 'Dragon Ball', 'Frieren', 'Akira', 'Le Hobbit', 'Fondation', '1984', 'Le Crime de l\'Orient-Express'].map(t => [t, t]), S.moi.livres, 'livres', 1)}<label class="ch">D'autres, séparés par des virgules<input type="text" id="livres2" data-champ="livres2" value="${esc(S.moi.livres2)}"></label>${suiv('Suite')}`;
    return `<h2>Pourquoi tu te lances ?</h2><p class="mot">Une phrase pour toi. Je te la redonnerai le jour où l'envie manquera.</p><label class="ch">En décembre, j'aimerais…<textarea id="pourquoi" data-champ="pourquoi" maxlength="300">${esc(S.moi.pourquoi)}</textarea></label><div class="rangee"><button class="bt" data-a="fini">Commencer</button></div>`;
  }
};
const plat = n => { const L = SEM().filter(q => q <= n && q > n - 7 && S.sem[q].e?.elo).map(q => +S.sem[q].e.elo); return L.length > 3 && L.at(-1) - L.at(-4) < 15; };
const record = n => Math.max(0, ...SEM().filter(q => q <= n).map(q => +S.sem[q].e?.elo || 0));
const prevu = n => Math.max(200, (S.moi.but || 800) - 800 + PALIERS.find(p => n <= p[0])[1]);
const vise = n => { let v = prevu(n); const r = record(n); if (r >= v) v = (Math.floor(r / 100) + 1) * 100; return v; }; // palier passé : le suivant s'ouvre
function volet() {
  const v = $('#volet'), on = (V.page === 'semaine' || V.p === 'rappels') && V.p; $('#voile').hidden = !on || V.p === 'depart'; v.hidden = !on; if (!on) { v.dataset.vu = ''; return; } v.style.animation = v.dataset.vu === V.p ? 'none' : ''; v.dataset.vu = V.p; const y = v.dataset.k === V.p + V.n + (V.etape || 0) ? v.scrollTop : 0;
  v.dataset.p = V.p; v.dataset.k = V.p + V.n + (V.etape || 0); v.innerHTML = (V.p === 'depart' ? '' : `<button class="rond ferme" data-a="ferme" aria-label="Fermer">${ico('ferme')}</button>`) + VOLETS[V.p](); v.scrollTop = y; marquer();
}

/* ── album, dessins, bilan ── */
function annee() {
  const c = ceSemaine(), M = {}; for (let n = 1; n <= 52; n++) (M[moisDe(n)] = M[moisDe(n)] || []).push(n);
  return `<div class="large"><h2>Ton année</h2><p class="sous">Une colonne par semaine, une couleur par objectif. Touche une semaine pour l'ouvrir.</p><div class="legende">${ORDRE.map(p => `<span data-p="${p}"><i></i>${PIL[p]} <b>${total(p)}</b></span>`).join('')}</div><div class="mois">${Object.entries(M).map(([m, L]) => `<section><h3>${MOIS[m]}</h3><div class="sems">${L.map(n => `<button class="${n === c ? 'ici' : ''}${S.sem[n]?.pause ? ' pause' : ''}" data-a="ouvrir" data-v="${n}" aria-label="Semaine ${n}, ${ORDRE.filter(p => finie(n, p)).length} objectifs sur 4">${ORDRE.map(p => `<i data-p="${p}" style="--x:${Math.round(faites(n, p) / attendu(n, p) * 100)}%"></i>`).join('')}<span>${n}</span></button>`).join('')}</div></section>`).join('')}</div></div>`;
}
const avap = ph => `<div class="avap"><div><img src="${url(photos(ph[0])[0])}" alt="Ton premier dessin"><p>Semaine ${ph[0]}</p></div><div><img src="${url(photos(ph.at(-1)).at(-1))}" alt="Ton dernier dessin"><p>Semaine ${ph.at(-1)}</p></div></div>`;
const programmeD = () => { const c = ceSemaine(), F = new Set(Array.from({ length: 52 }, (_, i) => i + 1).filter(n => appris(n, 'd')).map(prog)); return `<details><summary>Voir tout le programme de dessin</summary><ul class="plan">${DESSIN.map((d, i) => { const t = TEMPS_DESSIN.find(x => x[0] === i + 1); return (t ? `<li class="t">${t[1]}</li>` : '') + `<li class="${F.has(i + 1) ? 'ok' : ''}${i + 1 === prog(c) ? ' ici' : ''}">${i + 1}. ${esc(d.titre)}</li>`; }).join('')}</ul></details>`; };
function courbe() {
  const P = SEM().filter(n => S.sem[n].e?.elo).map(n => [n, +S.sem[n].e.elo]); if (!P.length) return '<p>Note ton classement dans Échecs : la courbe commencera ici.</p>';
  const b = Math.max(S.moi.but || 800, vise(52)), W = 340, H = 220, v = P.map(p => p[1]), lo = Math.min(...v, b) - 60, hi = Math.max(...v, b) + 60, X = n => 8 + n / 52 * (W - 70), Y = e => H - 26 - (e - lo) / (hi - lo) * (H - 52), d = P.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(''), z = P.at(-1);
  return `<svg class="courbe" viewBox="0 0 ${W} ${H}" role="img" aria-label="Classement, de ${v[0]} à ${z[1]}, but ${b}"><path d="M8 ${Y(b)}H${W - 62}" stroke="currentColor" opacity=".5" stroke-width="2.5" stroke-dasharray="7 6"/><text x="${W - 56}" y="${Y(b) + 5}">but ${b}</text><path d="${d}" fill="none" stroke="var(--te)" stroke-width="4" stroke-linejoin="round"/><circle cx="${X(z[0])}" cy="${Y(z[1])}" r="7" fill="var(--te)"/><text x="${Math.min(X(z[0]) + 12, W - 60)}" y="${Y(z[1]) + (Math.abs(Y(z[1]) - Y(b)) < 20 ? 24 : 5)}">${z[1]}</text><text x="8" y="${H - 5}">janvier</text><text x="${W - 62}" y="${H - 5}" text-anchor="end">décembre</text></svg>`;
}
function bilan() {
  const T = (k) => SEM().map(n => [n, S.sem[n][k]]).filter(([n, x]) => x?.titre && x.note).sort((a, b) => b[1].note - a[1].note).slice(0, 5), ph = SEM().filter(n => S.sem[n].d?.photo), main = SEM().filter(n => S.sem[n].carte && !S.sem[n].jouee);
  const lus = { comics: 0, manga: 0, roman: 0 }; SEM().forEach(n => { const l = S.sem[n].l; if (l?.fmt && finie(n, 'l')) lus[l.fmt] += l.fmt === 'manga' ? (l.t || []).filter(Boolean).length : l.fmt === 'roman' ? (l.part || 1) >= (l.parts || 2) ? 1 : 0 : 1; });
  const det = { f: 'films vus', l: [lus.comics && lus.comics + ' comics', lus.manga && lus.manga + ' tomes de manga', lus.roman && lus.roman + ' romans'].filter(Boolean).join(', ') || 'semaines de lecture', d: 'semaines de dessin', e: 'semaines d\'échecs' };
  const top = (k, t) => { const L = T(k); return `<div class="bloc"><h3>${t}</h3>${L.length ? `<ul class="lignes">${L.map(([n, x]) => `<li>${esc(x.titre)}<span>${x.note} sur 5</span></li>`).join('')}</ul>` : '<p>Tes préférés s\'afficheront ici dès ta première note.</p>'}</div>`; };
  return `<div class="large"><h2>Où tu en es</h2>${S.moi.pourquoi ? `<p>« ${esc(S.moi.pourquoi)} »</p>` : ''}<div class="quatre">${ORDRE.map(p => `<div data-p="${p}"><b>${total(p)} <span>sur ${BUT}</span></b><p>${det[p]}${(k => k ? `, et ${k} en bonus` : '')(PLUS().filter(x => x.fait && x.p === p).length)}</p><div class="jauge"><i style="width:${Math.min(100, total(p) / BUT * 100)}%"></i></div></div>`).join('')}</div>
  <div class="cols"><div class="bloc"><h3>Tes cartes</h3>${main.length ? `<div class="main">${main.map(n => { const c = CARTES.find(x => x.id === S.sem[n].carte); return c ? `<button data-a="carte" data-v="${n}"><b>${esc(c.nom)}</b>${esc(c.mot)}</button>` : ''; }).join('')}</div>` : '<p>Une semaine réussie te donne une carte : un défi, ou un joker qui valide un objectif à ta place.</p>'}</div><div class="bloc"><h3>Ton classement aux échecs</h3>${courbe()}</div>${top('f', 'Tes films préférés')}${top('l', 'Tes lectures préférées')}</div><div class="bloc"><h3>Tes dessins</h3>${ph.length > 1 ? avap(ph) : ''}${ph.length ? `<div class="galerie">${ph.flatMap(n => photos(n).map(k => [n, k])).map(([n, k]) => `<button data-a="ouvrir" data-v="${n}" data-c="d" data-ph="${esc(k)}"><img src="${url(k)}" alt="" loading="lazy">Semaine ${n}, ${esc(sujet(n).titre.toLowerCase())}</button>`).join('')}</div>` : '<p>Chaque photo de ta feuille viendra ici. Les premiers seront ratés, c\'est prévu : c\'est à eux que tu compareras ceux de décembre.</p>'}</div>
  ${TEL ? `<div class="bloc"><h3>Sur ce téléphone</h3><p>Tout est gardé ici, et seulement ici. Fais une sauvegarde de temps en temps : c'est le seul moyen de tout retrouver si tu changes de téléphone.</p><p class="petit">${S.moi.sauve ? 'Dernière sauvegarde le ' + jm(new Date(S.moi.sauve)) + '.' : 'Aucune sauvegarde pour l\'instant.'}</p><div class="rangee"><button class="bt" data-a="sauver">Sauvegarder</button><label class="bt clair" for="reprise">Reprendre une sauvegarde</label><input type="file" id="reprise" accept=".json,application/json" hidden></div></div>` : ''}<div class="bloc"><h3>Tes rappels</h3><p>Une notification pour ton film, tes leçons, tes parties et tes livres, aux jours que tu choisis.</p><div class="rangee"><button class="bt clair" data-a="rappels">Régler mes rappels</button></div></div><div class="bloc"><h3>Réglages</h3><label class="ch">Mon but aux échecs<input type="number" id="but" data-champ="but" min="100" max="3000" value="${S.moi.but || ''}"></label><label class="ch">Pourquoi je me suis lancé<textarea id="pourquoi" data-champ="pourquoi" maxlength="300">${esc(S.moi.pourquoi)}</textarea></label><div class="rangee"><button class="bt clair" data-a="muet">${S.moi.muet ? 'Remettre les sons' : 'Couper les sons'}</button><button class="lien" data-a="refaire">Revoir les questions du début</button></div><p class="petit">Cavalier et pion : Poly Haven (CC0). Icônes : Phosphor (MIT). Sons : Kenney (CC0).</p></div></div>`;
}
const PAGES = { semaine: ['Semaine', semaine, 'maison'], annee: ['Année', annee, 'semaine'], bilan: ['Bilan', bilan, 'recap'] };
function dessiner() {
  if (TEL && V.page === 'bilan' && !V.pers) { V.pers = 1; navigator.storage?.persist?.(); }
  $('#onglets').innerHTML = Object.entries(PAGES).map(([k, [t, , i]]) => `<button data-a="page" data-v="${k}" ${k === V.page ? 'aria-current="page"' : ''}>${ico(i)}<span>${t}</span></button>`).join('');
  const k = niv(), d = document.documentElement; d.className = Array.from({ length: k }, (_, i) => 'n' + (i + 1)).join(' '); d.dataset.page = V.page;
  const f = $('#fond'), cle = k > 8 ? k + auMur().join() : ''; if (f.dataset.cle !== cle) { f.dataset.cle = cle; f.innerHTML = cle ? vue(k, auMur()) : ''; }
  $('#essai').hidden = V.apercu == null; if (V.apercu != null) $('#essai b').textContent = `Aperçu : ${ETATS[k][1]}`;
  const neuve = V.entree !== V.page + k; V.entree = V.page + k; $('#page').classList.toggle('entree', neuve);
  $('#page').innerHTML = PAGES[V.page][1](); reveler();
}
/* un nouveau palier : l'ancienne pièce, puis la nouvelle */
function reveler() {
  const k = niveau(gagnes()), av = S.moi.niv || 0; if (!S.moi.pret || k <= av || V.cours || V.palier || V.apercu != null || !$('#scene').hidden) return;
  V.palier = k; S.moi.niv = k; garder(0); const P = ETATS[k], b = $('#palier'); b.innerHTML = `<div class="av">${vue(av, auMur())}</div><div class="ap">${vue(k, auMur())}</div><div class="mots"><p>Nouveau palier</p><h2>${esc(P[1])}</h2><p>${esc(P[2])} ${esc(P[3])}</p><button class="bt" data-a="palier">Voir mon appli</button></div>`;
  b.hidden = false; son('magic'); dessiner(); marquer(); b.querySelector('.bt').focus({ preventScroll: true });
}

/* ── gestes ── */
function montrerCarte(id, html) { const c = CARTES.find(x => x.id === id), p = { film: 'f', lecture: 'l', dessin: 'd', echecs: 'e' }[c.sorte] || ''; const s = $('#scene'); s.innerHTML = `<div class="carte" role="dialog" aria-modal="true" aria-label="${esc(c.nom)}" data-p="${p}"><div class="haut">${p ? OBJ(p) : ORDRE.map(q => OBJ(q)).join('')}</div><h2>${esc(c.nom)}</h2><p>${esc(c.mot)}</p>${html}</div>`; s.hidden = false;  s.querySelector('button')?.focus(); marquer(); }
let minut; const annonce = t => { dire(t); clearTimeout(minut); minut = setTimeout(() => dire(''), 2600); };
function apres(n, p, avait) { garder(n); const ok = finie(n, p); if (ok && !avait) { son(pleine(n) ? 'magic' : 'coin'); annonce(pleine(n) ? `Semaine complète : deux jetons` : `Un jeton de plus`); } else son('select'); dessiner(); volet(); }
const cible = () => V.p === 'f' ? (sem(V.n).f = S.sem[V.n].f || {}) : (sem(V.n).l = { ...lect(V.n) });
const A = {
  page(v) { V.page = v; V.p = null; if (v === 'semaine') V.n = ceSemaine(); scrollTo(0, 0); }, avant() { V.n--; V.tirage = {}; V.msg = ''; }, apres() { V.n++; V.tirage = {}; V.msg = ''; },
  case(v, b) { V.p = V.p === b.dataset.p ? null : b.dataset.p; V.msg = ''; }, ferme() { V.p = null; }, envie() { V.p = 'envie'; }, ouvrir(v, b) { V.n = +v; V.page = 'semaine'; V.p = b.dataset.c || null; V.ph = b.dataset.ph || null; V.tirage = {}; },
  tache(i) { const p = V.p, av = finie(V.n, p), x = p === 'l' ? cible() : (sem(V.n)[p] = S.sem[V.n][p] || {}); if (p !== 'l') figer(V.n, p); x.t = [...(x.t || [])]; for (let k = 0; k <= i; k++) x.t[k] = x.t[k] || false; x.t[i] = !x.t[i]; apres(V.n, p, av); return 1; },
  cours(v) {
    const n = V.n, ctx = { S, son, garder, fini: i => { const av = finie(n, 'd'), x = sem(n).d = S.sem[n].d || {}; figer(n, 'd'); x.t = [0, 1, 2].map(j => j === i || !!(x.t || [])[j]); garder(n); if (finie(n, 'd') && !av) annonce(pleine(n) ? `Semaine complète : deux jetons` : `Un jeton de plus`); son(finie(n, 'd') && !av ? 'coin' : 'select'); if (finie(n, 'd')) V.p = 'd'; }, ferme: () => { V.cours = null; dessiner(); volet(); } };
    V.cours = Dessin; Dessin.lancer(prog(n), +v, ctx); marquer(); return 1; },
  ouvre(v, b) { V.p = b.dataset.p; }, saut() { V.saut = (V.saut || 0) + 1; }, achat(v, b) { const n = +b.dataset.n; sem(n).l.achat = +v; garder(n); son(v === '2' ? 'coin' : 'select'); },
  partie(v) { const n = V.n, av = finie(n, 'e'), x = sem(n).e = S.sem[n].e || {}; figer(n, 'e'); x.np = Math.max(0, (x.np || 0) + +v); apres(n, 'e', av); return 1; },
  evo() { V.p = 'evo'; V.vu = niv(); }, essayer() { V.apercu = V.vu === acquis() ? null : V.vu; V.p = null; scrollTo(0, 0); }, retour() { V.apercu = null; scrollTo(0, 0); }, palier() { V.palier = null; $('#palier').hidden = true; $('#palier').innerHTML = ''; },
  plus() { V.p = 'plus'; V.tirage = {}; }, gains() { V.p = 'gains'; }, rappels() { V.p = 'rappels'; }, quoi(v) { V.plus = V.plus === v ? '' : v; V.tourne = Math.floor(Math.random() * 20); V.tirage = {}; }, tourne() { V.tourne = (V.tourne || 0) + 1; },
  bonus(p) { const n = ceSemaine(); let x; if (p === 'd' || p === 'e') { const I = idees(p, p === 'd' ? prog(n) : progE(n)), y = I[(V.tourne || 0) % I.length]; x = { p, t: y[1], m: y[2], ...(y[4] ? { s: y[3], u: y[4] } : {}) }; } else { const c = $('#bonusTitre'), t = c.value.trim(); if (!t) { c.focus(); return 1; } x = { p, t }; } A.noter(x); },
  noter(x) { const n = ceSemaine(); sem(n).plus = [...(S.sem[n].plus || []), x]; garder(n); V.plus = ''; V.tirage = {}; son('select'); $('#volet').scrollTop = 0; },
  bonusFait(v) { const [n, i] = v.split('-').map(Number); S.sem[n].plus[i].fait = Date.now(); garder(n); son('coin'); annonce('Un jeton de plus'); }, bonusNon(v) { const [n, i] = v.split('-').map(Number); S.sem[n].plus.splice(i, 1); garder(n); },
  utiliser(p) { const n = V.n, s = sem(n); if (reserve() < 1) return; s.bonus = [...(s.bonus || []), p]; garder(n); V.p = null; son('coin'); }, avanceD() { V.n = ceSemaine() + 1; V.p = 'd'; },
  facile() { const n = V.n; if (finie(n, 'd')) { const s = sem(n + 1); s.d = { ...(s.d || {}), k: rang(n) + 2, t: [] }; garder(n + 1); annonce('C\'est noté : tu sautes une étape la semaine prochaine.'); return; } const d = S.sem[n]?.d || {}; sem(n).d = { ...d, k: rang(n) + 1, t: [], av: { r: rang(n), t: d.t || [] } }; garder(n); son('bump'); },
  revenir() { const d = S.sem[V.n].d; d.k = d.av.r; delete d.w; d.t = d.av.t; delete d.av; garder(V.n); },
  prix(v) { V.gain = $('#gain').value; V.prix = +v; }, ajouterGain() { const c = $('#gain'), t = c.value.trim(); if (!t) { c.focus(); return 1; } S.moi.gains = [...gains(), { t, prix: V.prix || 25 }]; S.moi.gv = S.moi.gains.length - 1; V.gain = ''; garder(0); son('select'); },
  oterGain(v) { S.moi.gains = gains().filter((_, i) => i !== +v); S.moi.gv = null; garder(0); }, viser(v) { S.moi.gv = +v; garder(0); son('select'); },
  offrir(v) { const g = gains()[+v]; if (jetons() < g.prix) return; S.moi.recus = [...(S.moi.recus || []), { ...g, d: Date.now() }]; S.moi.gains = gains().filter((_, i) => i !== +v); S.moi.gv = null; garder(0); son('magic'); annonce('Bien mérité. Fais-toi plaisir.'); },
  jour(v) { const p = v[0], k = +v[1], j = rappels()[p][0]; S.moi.rap = { ...(S.moi.rap || {}), [p]: { ...(S.moi.rap?.[p] || {}), j: j.includes(k) ? j.filter(x => x !== k) : [...j, k].sort() } }; garder(0); },
  humeur(v) { V.humeur.k = V.humeur.k === v ? '' : v; }, duree(v) { V.humeur.max = +v; }, fmt(v) { V.fmt = v; },
  async tirer(type) { V.occupe = type; volet(); const h = { max: type === 'film' ? S.sem[V.n]?.mini ? 95 : V.humeur.max : 0, mot: (HUM.find(x => x[0] === V.humeur.k) || [])[1] }, P = profil(type), deja = V.tirage[type]; if (deja) P.non.push(...deja.choix.map(c => c.titre)); P.debut = [...P.debut, ...String((type === 'film' ? S.moi.films2 : S.moi.livres2) || '').split(',').map(x => x.trim()).filter(Boolean)]; V.tirage[type] = await conseiller(type, P, h); V.occupe = ''; son('bump'); },
  prendre(i) { if (V.p === 'plus') { const c = V.tirage.film.choix[i]; A.noter({ p: 'f', t: c.titre, m: c.mot }); return; } const type = V.p === 'f' ? 'film' : V.fmt || S.moi.fmt || 'comics', c = V.tirage[type].choix[i], x = { titre: c.titre, par: c.par, an: c.an, min: c.min, idee: c.mot }; if (V.p === 'f') { sem(V.n).f = x; garder(V.n); } else { const k = vers(); sem(k).l = { ...x, fmt: type, t: [], achat: 0, ...(type === 'roman' ? { part: 1, parts: 2 } : {}) }; S.moi.fmt = type; garder(0); garder(k); } V.tirage = {}; son('select'); },
  connu(i) { A.ecarter(i); }, bof(i) { A.ecarter(i); },
  ecarter(i) { const type = V.p === 'f' || V.p === 'plus' ? 'film' : V.fmt || S.moi.fmt || 'comics', T = V.tirage[type]; S.moi.non = [...(S.moi.non || []), T.choix[i].titre].slice(-300); garder(0); T.choix.splice(i, 1); if (!T.choix.length) delete V.tirage[type]; },
  libre(v) { const n = +v || V.n, c = V.p === 'f' || n <= ceSemaine() ? $('#libre') : $('#libre2'), t = c.value.trim(); if (!t) { c.focus(); return 1; } const f = V.fmt || S.moi.fmt || 'comics'; if (V.p === 'f') sem(n).f = { titre: t }; else { sem(n).l = { titre: t, fmt: f, t: [], achat: n <= ceSemaine() ? 2 : 0, ...(f === 'roman' ? { part: 1, parts: 2 } : {}) }; S.moi.fmt = f; garder(0); } garder(n); V.tirage = {}; },
  suite() { const k = vers(), l = derniere(k); sem(k).l = { titre: l.titre, par: l.par, fmt: l.fmt, tome: (l.tome || 1) + (l.fmt === 'manga' ? 2 : 1), t: [], achat: 0 }; garder(k); },
  vu() { const av = finie(V.n, 'f'); sem(V.n).f.vu = true; apres(V.n, 'f', av); return 1; }, changer() { if (V.p === 'f') { if (S.sem[V.n].f.vu) S.sem[V.n].f.vu = false; else delete S.sem[V.n].f; } else sem(debutL(V.n)).l = { change: 1 }; garder(V.n); garder(debutL(V.n)); },
  note(v) { cible().note = +v; garder(V.n); son('select'); }, aime(v) { const x = cible(); x.aime = (x.aime || []).includes(v) ? x.aime.filter(k => k !== v) : [...(x.aime || []), v]; garder(V.n); }, pas(v) { const x = cible(); x.pas = (x.pas || []).includes(v) ? x.pas.filter(k => k !== v) : [...(x.pas || []), v]; garder(V.n); },
  parts(v) { const x = cible(); x.parts = +v; garder(V.n); }, cause(v) { const e = sem(V.n).e = S.sem[V.n].e || {}; e.cause = e.cause === v ? '' : v; garder(V.n); },
  async claude(type) { const P = profil(type); V.msg = ''; await versClaude(question(type, P, { mot: (HUM.find(x => x[0] === V.humeur.k) || [])[1], max: type === 'film' ? V.humeur.max : 0 }, 1)); return 1; },
  sauver() { return sauver(S).then(() => { S.moi.sauve = Date.now(); garder(0); }, () => {}); }, agenda() { S.moi.rap = S.moi.rap || {}; garder(0); agenda(fichierAgenda(rappels())); return 1; },
  voirPhoto(v) { V.ph = v; V.sur = ''; },
  async retirerPhoto() { const n = V.n, k = choisie(n); if (V.sur !== k) { V.sur = k; return; } V.sur = ''; V.ph = null; poserPhotos(n, photos(n).filter(x => x !== k)); if (S.sem[n].d.avisDe === k) { delete S.sem[n].d.avis; delete S.sem[n].d.avisDe; } garder(n); if (TEL) await jeterPhoto(k).catch(() => {}); },
  async regard() { const d = S.sem[V.n].d, n = V.n; if (TEL) { await versClaude(questionDessin(prog(n), sujet(n).s[2]), await (await fetch(url(choisie(n)))).blob()); return 1; } V.occupe = 'regard'; V.msg = ''; volet(); try { const r = await regarder(await (await fetch(url(choisie(n)))).blob(), prog(n), sujet(n).s[2]); if (r) { d.avis = r; d.avisDe = choisie(n); garder(n); } else V.msg = 'Je ne peux pas regarder les images ici.'; } catch (e) { V.msg = e && e.code === 'rate_limited' ? 'Trop de demandes pour le moment. Réessaie plus tard.' : 'Je n\'ai pas pu regarder ton dessin. Réessaie dans un moment.'; } V.occupe = ''; },
  async aide() { const p = V.p, n = V.n, X = p === 'd' ? sujet(n) : ECHECS[progE(n) - 1]; if (TEL) { await versClaude(questionAide(p, n, X)); return 1; } V.occupe = 'aide'; volet(); let t = ''; try { t = await expliquer(p, n, X); } catch (e) {} V.aide = { k: p + n, t: t || 'Je ne peux pas répondre ici pour le moment. Saute ce point et passe au suivant : tu y reviendras.' }; V.occupe = ''; },
  mini() { const s = sem(V.n); s.mini = !s.mini; if (s.mini) s.pause = false; garder(V.n); V.p = null; }, pause() { const s = sem(V.n); s.pause = !s.pause; garder(V.n); V.p = null; },
  defi() { const r = ORDRE.map(p => [p, total(p)]).sort((a, b) => a[1] - b[1])[0][0], so = { f: 'film', l: 'lecture', d: 'dessin', e: 'echecs' }[r], L = CARTES.filter(c => c.sorte === so); son('bump'); montrerCarte(L[Math.floor(Math.random() * L.length)].id, `<button class="bt" data-a="fermeCarte">Je le tente</button>`); return 1; },
  pioche() { const pris = new Set(SEM().map(n => S.sem[n].carte)), L = CARTES.filter(c => !pris.has(c.id)), c = (L.length ? L : CARTES)[Math.floor(Math.random() * (L.length || CARTES.length))]; sem(V.n).carte = c.id; if (!L.length) sem(V.n).carte = c.id; garder(V.n); son('magic'); dessiner(); montrerCarte(c.id, `<button class="bt" data-a="fermeCarte">Je la garde</button>`); return 1; },
  carte(v) { const n = +v, c = CARTES.find(x => x.id === S.sem[n].carte); V.carte = n; montrerCarte(c.id, c.sorte === 'joker' ? `<p class="petit">Quel objectif de la semaine ${ceSemaine()} ?</p><div class="chips" style="justify-content:center;padding:0 16px">${ORDRE.filter(p => !finie(ceSemaine(), p)).map(p => `<button data-a="joker" data-v="${p}">${PIL[p]}</button>`).join('') || 'Tout est déjà fait.'}</div><button class="lien" data-a="fermeCarte">Plus tard</button>` : `<button class="bt" data-a="jouee">C'est fait</button><br><button class="lien" data-a="fermeCarte">Plus tard</button>`); return 1; },
  joker(p) { const n = ceSemaine(), s = sem(n); s.joker = [...(s.joker || []), p]; S.sem[V.carte].jouee = true; garder(n); garder(V.carte); A.fermeCarte(); V.page = 'semaine'; V.n = n; son('coin'); }, jouee() { S.sem[V.carte].jouee = true; garder(V.carte); A.fermeCarte(); son('coin'); }, fermeCarte() { $('#scene').hidden = true; $('#scene').innerHTML = ''; },
  films(v) { const L = S.moi.films || []; S.moi.films = L.includes(v) ? L.filter(x => x !== v) : [...L, v]; garder(0); }, livres(v) { const L = S.moi.livres || []; S.moi.livres = L.includes(v) ? L.filter(x => x !== v) : [...L, v]; garder(0); },
  etape() { V.etape = (V.etape || 0) + 1; }, fini() { S.moi.pret = true; S.moi.but = S.moi.but || 800; garder(0); V.p = null; son('magic'); }, refaire() { V.page = 'semaine'; V.etape = 1; V.p = 'depart'; }, muet() { S.moi.muet = !S.moi.muet; garder(0); }
};
document.addEventListener('click', async e => { if (e.target.closest('[data-rap]') && !S.moi.rap) { S.moi.rap = {}; garder(0); } if (e.target.id === 'voile') { V.p = null; volet(); return; } const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const r = await A[b.dataset.a](b.dataset.v, b); if (!r) { dessiner(); volet(); } });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (V.palier) A.palier(); else if (V.cours) V.cours.fermer(); else if (!$('#scene').hidden) A.fermeCarte(); else if (V.p && V.p !== 'depart') { V.p = null; dessiner(); volet(); } } });
document.addEventListener('input', e => {
  if (e.target.id === 'palierVu') { V.vu = +e.target.value; $('.apercu').innerHTML = vue(V.vu, auMur()); $('#palierTexte').innerHTML = textePalier(V.vu); return; }
  const c = e.target.dataset?.champ; if (!c) return; const v = e.target.value; clearTimeout(V.frappe);
  if (c.startsWith('rap-')) { const p = c[4]; if (!v) return; S.moi.rap = { ...(S.moi.rap || {}), [p]: { ...(S.moi.rap?.[p] || {}), h: v } }; const l = document.querySelector(`[data-rap=${p}]`); if (l) l.href = googleAgenda(rappels()[p], RAPPELS[p][2]); V.frappe = setTimeout(() => garder(0), 500); return; }
  if (c === 'mot') { const x = cible(); x.mot = v; } else if (c === 'elo') { (sem(V.n).e = S.sem[V.n].e || {}).elo = +v || ''; } else S.moi[c] = c === 'but' ? +v || '' : v;
  const n = ['mot', 'elo'].includes(c) ? V.n : 0; V.frappe = setTimeout(() => garder(n), 500);
});
document.addEventListener('change', async e => {
  if (e.target.id === 'reprise' && e.target.files[0]) { try { const d = await reprendre(e.target.files[0]); S.moi = d.moi; S.sem = d.sem; local(); dire('Sauvegarde reprise.'); } catch (x) { dire('Ce fichier n\'est pas une sauvegarde de Cap 2027. Rien n\'a changé.'); } dessiner(); volet(); return; }
  if (e.target.id !== 'photo' || !e.target.files[0]) return; const n = V.n, L = [...e.target.files]; V.occupe = 'photo'; V.msg = ''; V.sur = ''; volet(); let rate = 0;
  for (const f of L) try { const im = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)), a = await depot.upload(b); sem(n).d = S.sem[n].d || {}; figer(n, 'd'); poserPhotos(n, [...photos(n), a.id]); V.ph = a.id; garder(n); } catch (x) { rate++; }
  if (rate) V.msg = `${rate > 1 ? rate + ' photos ne sont pas passées' : 'Une photo n\'est pas passée'}. Essaie en JPEG ou en PNG.`; if (rate < L.length) son('coin'); V.occupe = ''; dessiner(); volet();
});
if (!S.moi.pret) V.p = 'depart';
dessiner(); volet(); brancher().then(() => { if (S.moi.pret && V.p === 'depart' && !V.etape) V.p = null; volet(); });
function ouvert() { return !!V.palier || !!V.cours || !$('#scene').hidden || (V.p && V.p !== 'depart' ); }
function marquer() { if (ouvert() && !(history.state && history.state.v)) history.pushState({ v: 1 }, ''); }
addEventListener('popstate', () => { if (V.palier) A.palier(); else if (V.cours) { V.cours.fermer(); marquer(); } else if (!$('#scene').hidden) A.fermeCarte(); else if (V.p && V.p !== 'depart') { V.p = null; dessiner(); volet(); } });
/* palier 10 : les cartes suivent le pointeur ; palier 11 : la vue bouge avec la page */
document.addEventListener('pointermove', e => { if (niv() < 10 || e.pointerType === 'touch') return; const c = e.target.closest?.('.hero,.tuile,.large-carte'); document.querySelectorAll('.penche').forEach(x => x !== c && (x.classList.remove('penche'), x.style.transform = '')); if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.classList.add('penche'); c.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) scale(1.012)`; });
window.__cap = { S, V, A, dessiner, volet };
