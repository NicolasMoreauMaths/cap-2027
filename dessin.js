/* dessin.js : le professeur posé à côté de la feuille. Il montre un geste en boucle, tu le fais sur papier, puis on cherche ensemble ce qui cloche.
   On ne dessine jamais sur l'écran. */
import { FIG, SEANCES } from './traits.js';
import { FAUTES } from './fautes.js';
import { EXOS } from './suite.js';
import { ico } from './icones.js';
const NS = 'http://www.w3.org/2000/svg', dodo = ms => new Promise(r => setTimeout(r, ms));
let R, ctx, vie = 0, boucle = 0, fin = null, calme = false, lent = false, verrou = null;
const el = (d, c) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); return p; };
const G = k => R.querySelector('.g' + k), vide = (...K) => K.forEach(k => { G(k).innerHTML = ''; }), mort = v => v !== vie, traits = e => e.slice(2), tout = E => E.flatMap(traits);
const dire = h => { const d = R.querySelector('.dit'); d.onclick = null; d.innerHTML = h; d.scrollTop = 0; }, jauge = (i, n) => { R.querySelector('.fil').innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'ok' : k === i ? 'ici' : ''}"></i>`).join(''); };
const boutons = L => new Promise(r => { const z = R.querySelector('.gestes'); z.innerHTML = L.map((t, i) => `<button class="bt ${i ? 'clair' : 'c'}" data-k="${i}">${t}</button>`).join(''); z.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { z.innerHTML = ''; z.onclick = null; r(+b.dataset.k); } }; });
const veiller = async () => { try { verrou = await navigator.wakeLock?.request('screen'); } catch (e) {} };
document.addEventListener?.('visibilitychange', () => { if (R && !R.hidden && !document.hidden) veiller(); });
function cadre() {
  R.innerHTML = `<header><button class="rond" data-sortir aria-label="Quitter">${ico('ferme')}</button><div class="fil"></div></header><div class="scene"><div class="feuille"><svg viewBox="0 0 100 100" role="img" aria-label="Le modèle"><path class="repere" d="M50 0V100M0 50H100"/><g class="g1"></g><g class="g2"></g></svg></div><div class="cote"><div class="dit" aria-live="polite"></div><div class="gestes"></div></div></div>`;
  R.hidden = false; document.body.style.overflow = 'hidden'; R.querySelector('[data-sortir]').onclick = fermer; veiller();
}
export function fermer() { vie++; boucle++; verrou?.release?.().catch(() => {}); verrou = null; R.hidden = true; R.innerHTML = ''; document.body.style.overflow = ''; const f = fin; fin = null; if (f) f(); }

/* Le geste, rejoué en boucle : un point vert marque le départ, la pointe avance à la vitesse de la main */
async function rejouer(D) {
  const b = ++boucle, stop = () => b !== boucle;
  for (;;) {
    vide(2); const P = D.map(d => { const p = el(d, 'geste'), L = p.getTotalLength(), q = p.getPointAtLength(0), c = document.createElementNS(NS, 'circle'); G(2).append(p); c.setAttribute('r', 2); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); c.setAttribute('class', 'debut'); if (!calme) { p.style.strokeDasharray = L + ' ' + (L + 9); p.style.strokeDashoffset = L; c.style.opacity = 0; } G(2).append(c); return [p, L, c]; });
    if (calme) return;
    for (const [p, L, c] of P) { c.style.opacity = 1; await dodo(260); if (stop()) return; const ms = (420 + L * 13) * (lent ? 2.4 : 1), t0 = performance.now(), m = document.createElementNS(NS, 'circle'); m.setAttribute('r', 2.5); m.setAttribute('class', 'pointe'); G(2).append(m); await new Promise(r => { const f = t => { if (stop()) return r(); const x = Math.min(1, (t - t0) / ms), k = x * x * (3 - 2 * x), q = p.getPointAtLength(L * k); p.style.strokeDashoffset = L * (1 - k); m.setAttribute('cx', q.x); m.setAttribute('cy', q.y); x < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }); m.remove(); if (stop()) return; }
    await dodo(2200); if (stop()) return;
  }
}
const arret = () => { boucle++; vide(2); }, pose = D => D.forEach(d => G(1).append(el(d, 'pose')));
const vitesse = () => `<button class="lien" data-vit>${lent ? 'Vitesse normale' : 'Montrer plus lentement'}</button>`;

async function etape(v, E, k, n) {
  const e = E[k]; vide(1); pose(tout(E.slice(0, k))); rejouer(traits(e)); dire(`<h2>${e[0]}</h2><p>${e[1]}</p>${calme ? '' : vitesse()}`);
  R.querySelector('.dit').onclick = x => { const b = x.target.closest('[data-vit]'); if (b) { lent = !lent; b.textContent = lent ? 'Vitesse normale' : 'Montrer plus lentement'; rejouer(traits(e)); } };
  const r = await boutons(k ? [n || 'C\'est tracé', 'Étape d\'avant'] : [n || 'C\'est tracé']); arret(); return r;
}
async function verifier(v, id, E) { // le modèle complet, puis les erreurs habituelles de ce dessin
  for (;;) { vide(1, 2); pose(tout(E)); dire(`<h2>Pose ta feuille à côté</h2><p>Recule un peu et compare. Qu'est-ce qui cloche ?</p><div class="soucis">${FAUTES[id].map((f, i) => `<button data-f="${i}">${f[0]}</button>`).join('')}<button data-f="ok">Rien, ça lui ressemble</button></div>`);
    R.querySelector('.gestes').innerHTML = ''; const q = await new Promise(r => { R.querySelector('.dit').onclick = e => { const b = e.target.closest('[data-f]'); if (b) r(b.dataset.f); }; }); if (mort(v)) return; if (q === 'ok') return;
    const [t, c, k] = FAUTES[id][+q]; vide(1); pose(tout(E.filter((_, i) => i !== k))); rejouer(traits(E[k])); dire(`<h2>${t}</h2><p>${c}</p><p class="petit">En bleu, le geste à refaire. Reprends-le à côté, sans gommer.</p>`); ctx.son('select'); const r = await boutons(['C\'est mieux', 'Autre chose cloche']); arret(); if (mort(v) || !r) return; }
}
async function deMemoire(v, E) {
  vide(1, 2); R.querySelector('.feuille').classList.add('cache'); dire(`<h2>Maintenant, sans modèle</h2><p>Refais-le à côté, de mémoire. Dans l'ordre : ${E.map(e => e[0].toLowerCase()).join(', ')}.</p><p class="petit">C'est le moment où ça rentre vraiment. Il sera moins beau, c'est normal.</p>`);
  const r = await boutons(['J\'ai fini, montre', 'Passer']); R.querySelector('.feuille')?.classList.remove('cache'); if (mort(v) || r) return; pose(tout(E)); dire('<h2>Compare les deux</h2><p>Cherche une seule différence, la plus grosse. C\'est elle que tu surveilleras la prochaine fois.</p>'); await boutons(['Continuer']);
}
/* Deux minutes pour réveiller la main : c'est aussi la révision de tout ce qui précède */
const REVEIL = [[3, 'Dix traits droits', 'Deux points, un trait. D\'un coup, sans repasser.'], [3, 'Une page de courbes', 'Trois points au hasard, une seule courbe qui passe par les trois.'], [4, 'Une ligne de ronds', 'Chacun tourné deux fois, tous de la même taille.'], [8, 'Une rangée d\'ellipses', 'De la plus plate à la plus ronde.'], [9, 'Trois boîtes', 'Trois positions différentes, de mémoire.'], [10, 'Un tube, une boule, une boîte', 'Ils se touchent, et ils regardent du même côté.'], [11, 'Du blanc au noir', 'Cinq cases de hachures, de plus en plus serrées.'], [13, 'Un couloir express', 'Un point de fuite, quatre lignes, une porte.'], [22, 'Trois boules, un animal', 'Tête, cage, bassin. Une minute par animal.'], [28, 'Cinq poses', 'Une seule ligne par corps, puis la tête.'], [33, 'Deux mains en moufle', 'La paume, l\'éventail, le pouce.'], [37, 'Trois têtes', 'Boule, mâchoire, croix. Trois directions.']];
const duree = s => s < 60 ? `${s} secondes` : `${Math.round(s / 60)} minute${s >= 90 ? 's' : ''}`, horloge = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
/* Une consigne avec son minuteur. Les poses très courtes s'enchaînent toutes seules. */
async function minuter(v, s, L, court) {
  const z = R.querySelector('.dit'), c = document.createElement('button'); c.className = 'minuteur'; c.innerHTML = `<b>${horloge(s)}</b><span>Lancer le minuteur</span>`; z.append(c); let fini = null, bat = 0;
  c.onclick = () => { if (bat) { clearInterval(bat); bat = 0; c.classList.remove('va'); c.innerHTML = `<b>${horloge(s)}</b><span>Relancer</span>`; return; } const t = Date.now() + s * 1000; c.classList.add('va'); const f = () => { const r = Math.max(0, Math.ceil((t - Date.now()) / 1000)); if (mort(v)) return clearInterval(bat); c.innerHTML = `<b>${horloge(r)}</b><span>${r ? 'Recommencer' : 'C\'est l\'heure. Termine ton geste.'}</span>`; if (!r) { clearInterval(bat); bat = 0; c.classList.remove('va'); ctx.son('magic'); if (court && fini) fini(0); } }; bat = setInterval(f, 250); f(); };
  const r = await Promise.race([boutons(L), new Promise(o => { fini = o; })]); clearInterval(bat); return r;
}
async function reveil(v, n, i) {
  const L = REVEIL.filter(x => x[0] <= n); if (!L.length) return; const [, t, x] = L.at(-1)[0] === n && i === 0 ? L.at(-1) : L[(n * 3 + i) % L.length]; R.querySelector('.scene').classList.add('texte');
  dire(`<p class="petit">Échauffement</p><h2>${t}</h2><p>${x}</p>`); await minuter(v, 120, ['Ma main est prête', 'Passer']); if (!mort(v)) R.querySelector('.scene').classList.remove('texte');
}
async function exercice(v, id, i) {
  const [titre, idee, E, papier, V] = EXOS[id], T = E.length + 2, tot = Math.round(E.reduce((t, e) => t + e[2], 0) / 60); R.querySelector('.scene').classList.add('texte'); jauge(0, T);
  dire(`<h2>${titre}</h2><p>${idee}</p><p class="petit">${E.length} étape${E.length > 1 ? 's' : ''}, environ ${Math.max(5, tot)} minutes, plus le dernier dessin. Tu peux t'arrêter avant la fin et reprendre demain.</p>`); await boutons(['Je suis prêt']); if (mort(v)) return;
  for (let k = 0; k < E.length;) { const e = E[k]; jauge(k + 1, T); dire(`<p class="petit">${k + 1} sur ${E.length}, ${duree(e[2])}</p><h2>${e[0]}</h2><p>${e[1]}</p>`); const r = await minuter(v, e[2], k ? ['C\'est fait', 'Étape d\'avant'] : ['C\'est fait'], e[2] === 30); if (mort(v)) return; k += r ? -1 : 1; }
  jauge(E.length + 1, T); dire(`<h2>Pour finir</h2><p>${papier}</p><ul class="verif">${V.map(x => `<li>${x}</li>`).join('')}</ul>`); await boutons(['C\'est terminé']); if (mort(v)) return; ctx.fini(i); fermer();
}
async function lecon(v, n, i) {
  await reveil(v, n, i); if (mort(v)) return; if (EXOS[SEANCES[n][i]]) return exercice(v, SEANCES[n][i], i);
  const id = SEANCES[n][i], [titre, idee, E, papier, V] = FIG[id], T = E.length + 4; jauge(0, T); pose(tout(E)); dire(`<h2>${titre}</h2><p>${idee}</p><p class="petit">Prends une feuille et un crayon, et pose le téléphone à côté. Trace une croix très légère au milieu de ta feuille : c'est la même que sur le modèle, elle t'aide à tout placer.</p>`); await boutons(['Je suis prêt']); if (mort(v)) return;
  for (let k = 0; k < E.length;) { jauge(k + 1, T); const r = await etape(v, E, k); if (mort(v)) return; k += r ? -1 : 1; }
  jauge(E.length + 1, T); await verifier(v, id, E); if (mort(v)) return; jauge(E.length + 2, T); await deMemoire(v, E); if (mort(v)) return;
  jauge(E.length + 3, T); vide(1, 2); pose(tout(E)); dire(`<h2>À toi de jouer</h2><p>${papier}</p><ul class="verif">${V.map(x => `<li>${x}</li>`).join('')}</ul>`); await boutons(['Mon dessin est fait']); if (mort(v)) return; ctx.fini(i); fermer();
}
async function depart(v) {
  const P = [['Ta main gauche', 'Pose-la sur la table et dessine-la, cinq minutes. Pas de gomme.'], ['Ta tasse', 'Ou un objet posé devant toi. Cinq minutes.'], ['Un bonhomme debout', 'Comme il vient. Trois minutes.']]; R.querySelector('.scene').classList.add('texte'); jauge(0, 5); dire('<h2>Le point de départ</h2><p>Prends une feuille. Trois dessins, sans leçon et sans aide. Ils seront ratés, et c\'est voulu : dans un an tu referas les mêmes, et tu verras le chemin.</p>'); await boutons(['Je suis prêt']); if (mort(v)) return;
  for (const [k, [t, x]] of P.entries()) { jauge(k + 1, 5); dire(`<h2>${t}</h2><p>${x}</p>`); await boutons(['C\'est fait']); if (mort(v)) return; } jauge(4, 5); dire('<h2>Garde cette feuille</h2><p>Écris la date dessus, puis prends-la en photo dans l\'appli. Les vraies leçons commencent juste après.</p>'); await boutons(['Terminer']); if (mort(v)) return; ctx.fini(0); fermer();
}
export const existe = (n, i) => !!(SEANCES[n] && SEANCES[n][i]) || (n === 1 && i === 0), nomSeance = (n, i) => n === 1 && !i ? 'Le point de départ' : (FIG[SEANCES[n][i]] || EXOS[SEANCES[n][i]])[0];
export function lancer(n, i, c) { ctx = c; calme = matchMedia('(prefers-reduced-motion:reduce)').matches; R = document.querySelector('#cours'); fin = c.ferme; const v = ++vie; cadre(); (n === 1 && !i ? depart(v) : lecon(v, n, i)).catch(e => console.error(e)); }
