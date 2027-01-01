/* evolution.js : l'appli s'embellit avec les jetons gagnés. Treize états de la même pièce (piece/0 à 12.webp) et treize façons d'habiller l'appli (classes n1 à n12 dans style.css). */
export const ETATS = [
  [0, 'Point de départ', 'Une pièce vide, des cartons, la ville au loin.', 'Le strict minimum.'],
  [1, 'La lampe', 'Un meuble et une première lumière.', 'La couleur arrive.'],
  [4, 'Au mur', 'Quatre cadres. Tes vrais dessins s\'y accrochent.', 'Les cartes prennent du relief.'],
  [9, 'Soirée film', 'La télé et la console s\'allument.', 'Les objets se mettent à bouger.'],
  [16, 'L\'échiquier', 'Une table basse, une partie en cours.', 'Des couleurs plus profondes.'],
  [28, 'Le fauteuil', 'Un tapis, et de quoi t\'installer pour lire.', 'Chaque page s\'ouvre en mouvement.'],
  [42, 'La bibliothèque', 'Des livres, des films, de la musique.', 'Une lumière d\'ambiance derrière les pages.'],
  [58, 'Ça pousse', 'Des plantes des deux côtés.', 'Le menu et les cartes passent en verre.'],
  [76, 'Néon', 'Un trait de lumière fait le tour du plafond.', 'Les contours s\'éclairent.'],
  [98, 'Les matières', 'Parquet à chevrons et mur en bois.', 'Ta pièce devient le fond de toute l\'appli.'],
  [124, 'Sous les lampes', 'Trois suspensions, un coussin, un chat.', 'Les cartes s\'inclinent en 3D.'],
  [154, 'Panorama', 'La fenêtre s\'ouvre sur toute la ville.', 'La vue s\'agrandit et bouge lentement.'],
  [190, 'Le jour se lève', 'La nuit est finie. Tout est là.', 'L\'appli entière passe en pleine lumière.']
];
export const niveau = j => ETATS.reduce((k, p, i) => j >= p[0] ? i : k, 0);
export const src = k => `piece/${k}.webp`;
/* la vue garde toujours le format de l'image, pour que les dessins tombent pile dans les cadres */
export const vue = (k, photos = []) => { const [x, dx, y, l, h] = k < 9 ? [46.78, 7.86, 31.87, 5.77, 12.71] : [46.75, 7.94, 31.68, 5.83, 12.85]; return `<span class="plan"><img src="${src(k)}" alt="">${k > 1 ? photos.slice(0, 4).map((u, i) => `<img class="cadre" src="${u}" alt="" style="left:${x + i * dx}%;top:${y}%;width:${l}%;height:${h}%">`).join('') : ''}</span>`; };
