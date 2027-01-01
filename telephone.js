/* telephone.js : ce qui change quand l'appli est installée sur le téléphone, hors de Claude.
   Photos dans IndexedDB, sauvegarde en un fichier, rappel d'agenda, passage de relais à l'appli Claude. */
export const TEL = true;
let B = null, U = {};
const req = q => new Promise((ok, non) => { q.onsuccess = () => ok(q.result); q.onerror = () => non(q.error); });
const table = m => B.transaction('photos', m).objectStore('photos');
export async function ouvrirPhotos() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const o = indexedDB.open('cap2027', 1); o.onupgradeneeded = () => o.result.createObjectStore('photos'); B = await req(o);
  const K = await req(table('readonly').getAllKeys()), L = await req(table('readonly').getAll()); K.forEach((k, i) => { U[k] = URL.createObjectURL(L[i]); });
}
export async function rangerPhoto(b) { const id = 'p' + Date.now() + Math.random().toString(36).slice(2, 6); await req(table('readwrite').put(b, id)); U[id] = URL.createObjectURL(b); navigator.storage?.persist?.(); return { id }; }
export async function jeterPhoto(id) { await req(table('readwrite').delete(id)); if (U[id]) URL.revokeObjectURL(U[id]); delete U[id]; }
export const photoUrl = id => U[id] || '';
const donner = async (b, nom) => { const f = new File([b], nom, { type: b.type }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) return navigator.share({ files: [f] }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
const enTexte = b => new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = non; r.readAsDataURL(b); });
export async function sauver(S) { const K = await req(table('readonly').getAllKeys()), L = await req(table('readonly').getAll()), photos = {}; for (let i = 0; i < K.length; i++) photos[K[i]] = await enTexte(L[i]); await donner(new Blob([JSON.stringify({ cap: 2027, moi: S.moi, sem: S.sem, photos })], { type: 'application/json' }), 'cap-2027-sauvegarde.json'); }
export async function reprendre(f) { const d = JSON.parse(await f.text()); if (d.cap !== 2027 || !d.moi || !d.sem) throw 0; for (const [k, v] of Object.entries(d.photos || {})) { if (!/^data:image\//.test(v)) continue; const b = await (await fetch(v)).blob(); await req(table('readwrite').put(b, k)); U[k] = URL.createObjectURL(b); } return d; }
export function agenda(t) { donner(new Blob([t], { type: 'text/calendar' }), 'cap-2027.ics'); }
/* Claude : avec une photo on passe par le menu Partager ; sinon la question s'ouvre déjà écrite */
export async function versClaude(t, photos = []) {
  const files = photos.map((b, i) => new File([b], photos.length > 1 ? `feuille-${i + 1}.jpg` : 'mon-dessin.jpg', { type: b.type || 'image/jpeg' }));
  try { if (files.length && navigator.canShare?.({ files, text: t })) return await navigator.share({ files, text: t }); } catch (e) { if (e.name === 'AbortError') return; }
  navigator.clipboard?.writeText(t).catch(() => {}); window.open('https://claude.ai/new?q=' + encodeURIComponent(t.slice(0, 5000)), '_blank', 'noopener');
}
