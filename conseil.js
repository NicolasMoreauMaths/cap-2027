/* conseil.js : choisir la suite d'après les avis. Claude si la page peut l'appeler, sinon le catalogue trié par goûts. */
import { FILMS, LIVRES } from './catalogue.js';

export const ROLES = { sure: 'Valeur sûre', decouverte: 'Découverte', pari: 'Pari' };
const cle = t => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const tous = [...FILMS, ...Object.values(LIVRES).flat()], fiche = t => tous.find(x => cle(x.titre) === cle(t));
let sample;
export async function claude() { if (sample === undefined) { try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; } } return sample; }

/* Le tri sans connexion : chaque envie et chaque auteur gagnent ou perdent des points selon les notes */
function local(type, P, humeur) {
  const pts = {}, plus = (k, n) => { pts[k] = (pts[k] || 0) + n; };
  P.debut.forEach(t => { const f = fiche(t); if (f) { plus(f.envie, 1.5); plus(f.par, 1); } });
  P.avis.forEach(a => { const f = fiche(a.titre), n = (a.note || 3) - 3; if (f) { plus(f.envie, n); plus(f.par, n * 1.5); } });
  const vus = new Set([...P.debut, ...P.avis.map(a => a.titre), ...P.non].map(cle)), base = (type === 'film' ? FILMS : LIVRES[type]).filter(x => !vus.has(cle(x.titre)) && (!humeur.max || !x.min || x.min <= humeur.max));
  const tri = base.map(x => ({ x, s: (pts[x.envie] || 0) + (pts[x.par] || 0) + Math.random() * 1.2 })).sort((a, b) => b.s - a.s).map(o => o.x); if (!tri.length) return [];
  const sure = tri[0], dec = tri.slice(1).find(x => x.envie !== sure.envie) || tri[1], pari = [...tri].reverse().find(x => x !== sure && x !== dec);
  return [['sure', sure], ['decouverte', dec], ['pari', pari]].filter(o => o[1]).map(([role, x]) => ({ role, titre: x.titre, par: x.par, an: x.an, min: x.min || 0, mot: x.mot }));
}

const MOTS = { film: 'films', comics: 'comics ou BD (un album ou un premier tome)', manga: 'séries de manga (on commence aux tomes 1 et 2)', roman: 'romans lisibles en deux semaines' };
export const question = (type, P, humeur, lisible) => `Tu es un conseiller passionné, précis et complice. Propose trois ${MOTS[type]} à une personne adulte, en français, en t'appuyant d'abord sur ses avis.
Ce qu'elle aimait déjà : ${P.debut.join(' ; ') || 'non précisé'}.
Ses avis, du plus ancien au plus récent (note sur 5) : ${JSON.stringify(P.avis.slice(-30))}.
Ses autres avis de l'année, utiles pour faire des ponts : ${JSON.stringify((P.ponts || []).slice(-10))}.
Ne propose aucun de ces titres, déjà connus ou refusés : ${[...P.avis.map(a => a.titre), ...P.non, ...P.debut].join(' ; ') || 'aucun'}.
Envie du moment : ${humeur.mot || 'pas de préférence'}.${humeur.max ? ` Durée maximale : ${humeur.max} minutes.` : ''}
Règles : des œuvres réelles, connues sous leur titre français, disponibles en France. Une "sure" (très proche de ses goûts), une "decouverte" (un pas de côté qui part d'un goût précis), un "pari" (surprenant, mais défendable). Trois genres différents si possible. Préfère des œuvres stimulantes ou lumineuses ; pas de récit centré sur la maladie ou la détresse. ${lisible ? 'Tutoie-moi, sois bref : pour chaque idée, le titre, l\'auteur et deux phrases qui partent de mes avis. Ne raconte pas l\'intrigue.' : `Le champ "mot" tutoie, tient en deux phrases courtes et s'appuie sur un avis précis quand il y en a. Ne raconte pas l'intrigue. Le champ "gout" dit en une phrase courte ce que tu as compris de ses goûts ; laisse-le vide s'il y a moins de deux avis.
Réponds uniquement en JSON : {"gout":"","choix":[{"role":"sure","titre":"","par":"","an":0,"min":0,"mot":""},{"role":"decouverte",...},{"role":"pari",...}]}`}`;
export async function conseiller(type, P, humeur) {
  const s = await claude(); if (!s) return { choix: local(type, P, humeur), par: 'liste' };
  try {
    const r = await s.json(question(type, P, humeur)), vus = new Set([...P.avis.map(a => a.titre), ...P.non].map(cle));
    const choix = (r.choix || []).filter(c => c && c.titre && ROLES[c.role] && !vus.has(cle(c.titre))).slice(0, 3).map(c => ({ role: c.role, titre: String(c.titre).slice(0, 90), par: String(c.par || '').slice(0, 90), an: +c.an || 0, min: type === 'film' ? +c.min || 0 : 0, mot: String(c.mot || '').slice(0, 260) }));
    if (choix.length) return { choix, gout: String(r.gout || '').slice(0, 200), par: 'claude' };
  } catch (e) { return { choix: local(type, P, humeur), par: 'liste', rate: 1 }; }
  return { choix: local(type, P, humeur), par: 'liste' };
}

/* Un regard sur un dessin : ce qui marche, la chose à travailler, un petit exercice */
export async function regarder(photos, semaine, consignes) {
  const s = await claude(); if (!s) return null; const l = await s.limits(); if (!l || !l.images) return null;
  const r = await s(questionDessin(semaine, consignes, photos.length), { images: photos });
  return String(r.text || '').slice(0, 2400);
}

/* « Je bloque » : la consigne reprise depuis zéro */
export async function expliquer(p, n, X) {
  const s = await claude(); if (!s) return '';
  const r = await s(questionAide(p, n, X));
  return String(r.text || '').replace(/[*#]+/g, '').slice(0, 1600);
}
const FIN = ' Réponds en français, tutoie, 130 mots au plus, sans titre ni mise en forme.';
export const questionDessin = (semaine, consignes, nb = 1) => `Tu es un professeur de dessin bienveillant et exact. Voici ${nb > 1 ? `les ${nb} feuilles` : 'une feuille'} d'un adulte qui ne savait pas dessiner du tout au départ, semaine ${semaine} sur 52 : juge à ce niveau, encourage sans flatter. Consignes de la semaine, une par leçon : ${consignes.map((x, i) => `${i + 1}) « ${x} »`).join(' ')}. Devine ${nb > 1 ? 'à laquelle répond chaque feuille' : 'à laquelle répond la feuille'}. Réponds en français, en tutoyant, ${nb > 1 ? 'sans titre ni mise en forme : une ou deux phrases sur chaque feuille, dans l\'ordre, puis trois courts paragraphes' : 'en trois courts paragraphes sans titre ni mise en forme'} : ce qui marche vraiment (montre où) ; la seule chose à travailler maintenant, et comment la corriger ; un exercice de cinq minutes. Si une image n'est pas un dessin, dis-le simplement.`;
export const questionAide = (p, n, X) => p === 'd' ? `Un adulte qui ne sait pas dessiner du tout suit la semaine ${n} sur 52 d'un programme. Thème : « ${X.titre} ». Séances : ${X.s.join(' / ')}. Il bloque. Explique-lui comment faire en cinq étapes numérotées, très courtes et très concrètes, comme à un vrai débutant, puis dis quel défaut est normal à ce stade.` + FIN : `Un adulte connaît juste les règles des échecs et suit la semaine ${n} sur 52 d'un programme. Thème : « ${X.titre} », conseil : « ${X.mot} ». Il bloque. Explique l'idée avec des mots simples, donne un exemple exact avec des cases (vérifie que la position et les coups sont légaux), puis une question à se poser à chaque coup.` + FIN;
