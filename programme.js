import { FIG, SEANCES } from './traits.js';
import { EXOS } from './suite.js';
/* programme.js : les 52 semaines de dessin et d'échecs, et les cartes à piocher. Aucun affichage ici. */

/* Dessin : titre | à quoi ça sert | séance 1 | séance 2 | séance 3 (le dessin de la semaine). Quinze à vingt minutes par séance. */
const D = `Le point de départ|Trois dessins sans aide, pour voir d'où tu pars. Puis tes deux premières vraies leçons : le trait droit et la courbe.|Dessine ta main gauche, cinq minutes, sans gommer.|Dessine ta tasse, ou un objet posé devant toi.|Dessine un bonhomme debout, comme il vient. Date les trois et garde-les.
Ronds, carrés, triangles|Presque tout se dessine avec ces trois formes.|Deux points, un trait entre les deux. Une demi-page. Bouge le bras, pas seulement les doigts.|La même chose avec des courbes : trois points, un seul geste.|Dessine une lampe ou une plante en peu de traits, sans repasser dessus.
Dessiner avec des formes|Un objet, ce sont deux ou trois formes simples assemblées dans le bon ordre.|Une page de ronds, de carrés et de triangles, de toutes les tailles.|Un poisson, une maison, une fusée, un champignon : seulement avec ces formes.|Choisis ton préféré, dessine-le en grand et ajoute trois détails.
Ton premier personnage|Une tête ronde, un corps simple, deux yeux : il existe déjà.|Suis le pas à pas ci-dessous, trois fois.|Le même avec trois expressions : content, surpris, fâché.|Donne-lui une coiffure, un vêtement et un nom.
Un chat en formes|Un animal, c'est quelques ronds reliés entre eux.|Suis le pas à pas ci-dessous, trois fois.|Le même principe pour un chien et un oiseau.|Dessine ton animal préféré, d'après une photo.
Copier pour apprendre|Tous les dessinateurs ont commencé en copiant. Ce n'est pas tricher.|Choisis une case simple de ta lecture. Trace seulement ses grandes formes.|Recopie-la en entier, sans te presser.|Une deuxième copie, d'un autre personnage.
Les ronds penchés|Un rond vu de côté s'aplatit : c'est l'ellipse. Tasses, roues et chapeaux en sont faits.|Une demi-page d'ellipses, chacune tracée deux fois sans s'arrêter.|Un verre et un bol, avec le pas à pas.|Redessine ta tasse de la semaine 1.
La boîte|Un carré est plat. Une boîte a du volume, et elle sert partout.|Suis le pas à pas ci-dessous, cinq fois.|Cinq boîtes de formes différentes : longue, plate, haute.|Transforme deux boîtes : un livre, une console, un cadeau.
Le tube et la boule|Avec la boîte, tu as maintenant les trois briques de tout le reste.|Une demi-page de tubes, debout et couchés.|Une demi-page de boules, avec une ligne qui en fait le tour.|Un robot, fait de boîtes, de tubes et de boules.
La lumière|C'est elle qui fait sortir l'objet de la feuille.|Une bande qui va du blanc au noir en cinq cases.|Suis le pas à pas de la boule, deux fois.|Éclaire un fruit avec une lampe. Dessine-le avec son ombre.
L'ombre au sol|Une ombre, et l'objet est posé quelque part.|Trois boîtes et leurs ombres, avec une lampe à gauche.|Ton robot, avec son ombre.|Trois objets de ton bureau, posés ensemble.
Le couloir|Les choses rétrécissent en s'éloignant, toujours vers un même point.|Suis le pas à pas du couloir, deux fois.|Ajoute des portes et un tapis.|Dessine une pièce simple : un fond, un sol, un meuble.
Premier bilan|Tu refais les dessins de la semaine 1. Compare seulement après.|Regarde tous tes dessins et choisis celui qui te plaît le plus.|Redessine ta main gauche.|Redessine ton bonhomme debout. Mets les deux versions côte à côte.
Regarder vraiment|On dessine ce qu'on croit voir. Il faut apprendre à voir.|Dessine ta main sans regarder la feuille une seule fois.|Copie une image posée à l'envers.|Dessine une chaussure en regardant plus l'objet que la feuille.
Les vides|Dessiner ce qui est autour de l'objet corrige les proportions.|Dessine une chaise en ne traçant que les trous entre ses barreaux.|Dessine une plante par les vides entre ses feuilles.|Dessine un vélo, ou une paire de ciseaux ouverte.
Mesurer|Un crayon tendu à bout de bras est une règle.|Mesure trois objets : combien de fois la largeur tient dans la hauteur ?|Dessine une bouteille et un livre en vérifiant chaque hauteur.|Installe trois objets et dessine-les avec les bonnes tailles entre eux.
Les matières|Le métal, le bois et le tissu ne se dessinent pas pareil.|Six carrés, six matières : bois, pierre, métal, verre, tissu, feuille.|Un drap ou un sweat jeté sur une chaise : suis les plis.|Dessine un objet en métal et un objet en tissu, ensemble.
Nature morte|Ton premier dessin de peintre.|Choisis quatre objets qui te racontent. Place-les, éclaire-les.|Pose les volumes et les proportions.|Ombres, matières, puis signe-le.
Les plantes|Rien n'est droit : c'est libérateur.|Trois feuilles vues de face, de côté et pliées.|Une branche : d'abord le fil, puis les volumes.|Dessine une plante entière, en pot ou dehors.
Les arbres|Une silhouette d'abord, des feuilles ensuite, jamais l'inverse.|Cinq silhouettes d'arbres, remplies en noir.|Un tronc avec ses branches, en cylindres.|Dessine un arbre que tu vois vraiment.
Les animaux, la charpente|Une tête, une cage, un bassin : trois boules suffisent.|Chat, chien, cheval : trois boules et un fil pour chacun.|Ajoute les pattes en cylindres.|Dessine un animal d'après une photo.
Les animaux, le caractère|Ce qui compte : l'attitude.|Six poses d'un même animal, trente secondes chacune.|Une tête d'animal de près, avec le regard.|Dessine un animal qui fait quelque chose.
L'encre|On ne gomme plus. On décide.|Repasse un ancien dessin au stylo : trait épais dehors, fin dedans.|Une page de hachures croisées, du clair au foncé.|Un petit dessin directement au stylo.
Dehors|Sortir avec un carnet, même dix minutes.|Assieds-toi quelque part et dessine une porte ou une façade.|Un passant, un banc, un arbre : trois croquis de trois minutes.|Un lieu entier, sur une demi-page.
Composer une image|Où poser le regard ?|Cinq cadrages d'une même scène, en timbres-poste.|Un premier plan sombre, un fond clair, sur deux timbres.|Agrandis ton meilleur timbre.
Bilan de mi-année|La moitié du chemin est derrière toi.|Feuillette tout depuis janvier. Choisis tes trois préférés.|Redessine ton premier personnage.|Dessine ce que tu n'aurais pas osé en janvier.
Le geste|Un personnage vivant commence par une seule ligne.|Dix poses de trente secondes : une ligne pour le corps entier.|Dix poses d'une minute, avec tête et épaules.|Choisis la plus vivante et pousse-la dix minutes.
Le bonhomme articulé|Les bonnes proportions, une fois pour toutes.|La taille du corps vaut environ sept têtes et demie : trace l'échelle.|Un bonhomme de boîtes et de cylindres, de face et de profil.|Le même, assis.
L'équilibre|Pourquoi certains dessins ont l'air de tomber.|Trace une verticale du cou au sol sur cinq photos de sportifs.|Un personnage appuyé sur une jambe.|Un personnage qui court ou qui saute.
Le torse et les épaules|Deux blocs qui tournent l'un contre l'autre.|La cage et le bassin en boîtes, sous six angles.|Ajoute le cou, les épaules et les bras.|Un buste de trois quarts.
Bras et jambes|Des cylindres, avec un os dedans.|Un bras tendu, un bras plié.|Une jambe de face et de profil.|Un personnage entier qui porte quelque chose.
Les mains, la structure|La bête noire de tout le monde. On la découpe.|La paume est une boîte, les doigts des cylindres. Cinq mains.|Le poing et la main ouverte.|Ta main qui tient un crayon.
Les mains, la vie|Une main raconte autant qu'un visage.|Six mains en trente secondes.|Une main qui tient une tasse ou une manette.|Redessine ta main gauche, comme en janvier.
Les vêtements|Les plis partent toujours d'un point tendu.|Un tissu accroché par un point, puis par deux.|Une manche pliée au coude.|Un personnage en manteau ou en sweat.
Un personnage dans un lieu|Il doit marcher sur le même sol que la table.|L'horizon passe à la même hauteur pour tous les personnages : place-en trois.|Un personnage assis dans ta pièce.|Une scène simple : quelqu'un fait quelque chose quelque part.
La tête|Une boule, une mâchoire, une croix pour viser.|Dix têtes construites, sous dix angles.|Place les yeux, le nez et la bouche avec les lignes de repère.|Une tête de face et de trois quarts.
Yeux, nez, bouche|Des volumes, pas des symboles.|Quatre yeux : la boule est dessous.|Trois nez et trois bouches, en plans d'ombre et de lumière.|Un visage complet, sans cheveux.
Les cheveux et le portrait|Des masses, pas des fils.|Trois coiffures en grandes mèches.|Pose un portrait d'après photo, seulement les volumes.|Termine-le avec lumière et ombre.
Troisième bilan|Tu as tous les outils. Il reste à t'en servir.|Refais le portrait de quelqu'un que tu aimes bien.|Regarde ce qui bloque encore, et refais l'exercice qui va avec.|Dessine ce que tu veux, en prenant ton temps.
Les expressions|Les sourcils font la moitié du travail.|Un visage simple, six émotions.|Exagère : pousse-les deux fois plus loin.|Un même personnage surpris, puis ravi.
Inventer un personnage|Une silhouette qu'on reconnaît en noir.|Dix silhouettes remplies en noir. Garde la meilleure.|Cherche son visage et ses vêtements.|Dessine-le de face, entier.
Ton personnage sous tous les angles|S'il tient sous trois angles, il existe.|De profil.|De dos, ou de trois quarts.|En pleine action.
Ton style|On apprend en copiant ceux qu'on admire, puis on mélange.|Copie une case d'un comics ou d'un manga lu cette année.|Copie une case d'un autre auteur, très différent.|Dessine ton personnage dans les deux styles.
Raconter en cases|Trois cases suffisent pour faire rire ou frissonner.|Une action en trois cases, en bonshommes bâtons.|Choisis les cadrages : loin, moyen, tout près.|Dessine le strip au propre.
La page de BD|Le regard doit glisser d'une case à l'autre.|Prends une page que tu aimes et dessine seulement ses cases.|Prépare ta page : quatre à six cases, en brouillon.|Place les bulles avant les décors.
Ta page, au crayon|Une page entière, à toi.|Les personnages.|Les décors.|Les détails qui manquent.
Ta page, à l'encre|Le moment où ça devient une vraie BD.|Encre les contours.|Encre les noirs et les ombres.|Une touche de gris ou de couleur, puis signe.
Le grand dessin : l'idée|Ta dernière image de l'année. Elle te prendra quatre semaines.|Écris trois idées. Choisis celle qui te fait envie.|Dix timbres-poste de cette idée.|Cherche des photos de référence et fais trois études.
Le grand dessin : la construction|On pose tout, rien de fini.|La perspective et les grandes masses.|Les personnages ou le sujet.|Vérifie en regardant dans un miroir. Corrige.
Le grand dessin : le trait|Lentement.|Le sujet principal.|Le décor.|Les petits détails, seulement là où l'œil se pose.
Le grand dessin : la lumière|Le contraste fait l'image.|Choisis d'où vient la lumière et pose les grandes ombres.|Les matières.|Les noirs les plus forts, tout à la fin. Signe.
Le dernier bilan|Les trois dessins de la semaine 1, un an après.|Ta main gauche.|Ta tasse.|Le bonhomme debout. Maintenant, compare.`;
export const DESSIN = D.split('\n').map((l, i) => { const p = l.split('|'), g = SEANCES[i + 1] || []; return { titre: p[0], mot: p[1], s: p.slice(2).map((x, k) => g[k] ? (FIG[g[k]] || EXOS[g[k]])[3] : x) }; });
export const TEMPS_DESSIN = [[1, 'Les tout premiers traits'], [7, 'Le volume'], [10, 'La lumière et l\'espace'], [14, 'L\'œil'], [19, 'La nature'], [23, 'L\'encre et le cadre'], [27, 'Le corps'], [32, 'Les mains et les vêtements'], [36, 'Le visage'], [40, 'Ton personnage'], [44, 'Ta page de BD'], [48, 'Ton grand dessin']];

/* Échecs : titre | le conseil de la semaine | thème des problèmes sur Lichess | son nom */
const E = `Ce que valent les pièces|Pion 1, cavalier 3, fou 3, tour 5, dame 9. Avant un échange, compte.|hangingPiece|pièces à prendre
Ne rien donner|Avant chaque coup, demande-toi : est-ce qu'on peut me prendre quelque chose ? Cette question suffit à gagner beaucoup de parties.|hangingPiece|pièces à prendre
Prendre ce qui traîne|Après chaque coup adverse : a-t-il laissé une pièce sans défense ?|hangingPiece|pièces à prendre
Mater en un coup|Regarde d'abord tous les échecs possibles, même les bizarres.|mateIn1|mats en un coup
Mater avec deux tours|Une tour coupe la route au roi, l'autre donne échec. Elles avancent comme un escalier.|mateIn1|mats en un coup
Mater avec la dame|La dame enferme le roi au bord, ton roi vient l'aider. Attention au pat.|mateIn1|mats en un coup
Ton système de Londres|Tu en connais le début. On ajoute le pourquoi de chaque coup.|opening|débuts de partie
Ta Scandinave|Ta réponse contre e4, et où ranger la dame pour ne pas perdre de temps.|opening|débuts de partie
Le coup du berger|Dame et fou visent f7 dès les premiers coups. Apprends à l'arrêter, tu le verras souvent.|attackingF2F7|attaques sur f7
La fourchette|Un seul coup, deux pièces attaquées. Le cavalier adore ça.|fork|fourchettes
La fourchette, encore|Cherche-la à chaque coup de cavalier, pour toi et contre toi.|fork|fourchettes
Le mat du couloir|Ton roi coincé derrière ses pions peut être maté par une tour. Avance un pion pour lui faire une sortie.|backRankMate|mats du couloir
Premier bilan|Relis tes trois dernières défaites. Combien viennent d'une pièce oubliée ?|hangingPiece|pièces à prendre
Le clouage|Une pièce ne peut pas bouger, car elle protège plus gros qu'elle. Attaque-la encore.|pin|clouages
Le clouage, encore|Un fou qui cloue un cavalier devant la dame : cherche cette image.|pin|clouages
L'enfilade|La grosse pièce est devant. Elle s'enfuit, tu prends celle de derrière.|skewer|enfilades
Le Londres, et après ?|L'ouverture est finie, et maintenant ? Roque, puis un cavalier en e5.|opening|débuts de partie
Contre d4|La Scandinave ne marche pas contre d4. Voici un mur presque identique.|opening|débuts de partie
Compter les échanges|Combien d'attaquants, combien de défenseurs ? Prends seulement si tu en as plus.|hangingPiece|pièces à prendre
Les mats qui reviennent|Dame soutenue par une autre pièce, juste devant le roi : c'est le plus fréquent.|mateIn1|mats en un coup
Mater en deux coups|Échec, réponse forcée, mat. Cherche d'abord les échecs.|mateIn2|mats en deux coups
Un pion qui court|Un pion sans personne devant lui peut devenir une dame. Pousse-le.|promotion|promotions
Le roi et le pion|Quand il reste peu de pièces, le roi passe devant son pion pour l'aider.|pawnEndgame|finales de pions
Gagner quand on est devant|Tu as une pièce de plus ? Échange les pièces, une contre une.|endgame|fins de partie
Gérer la pendule|Ne joue pas vite sans raison. Garde deux minutes pour la fin.|short|problèmes courts
Bilan de mi-année|Compare ton classement à ta première note. Rejoue une vieille défaite : trouves-tu mieux ?|mix|problèmes variés
L'attaque à la découverte|Une pièce s'écarte, celle de derrière attaque.|discoveredAttack|attaques à la découverte
L'échec double|Deux pièces donnent échec ensemble : le roi doit bouger.|doubleCheck|échecs doubles
Enlever le défenseur|Une pièce protège tout ? Prends-la d'abord.|capturingDefender|défenseurs à prendre
La pièce piégée|Une pièce sans case de fuite est presque déjà prise.|trappedPiece|pièces piégées
Échecs, prises, menaces|À chaque coup, regarde ces trois choses, dans cet ordre.|mix|problèmes variés
Mater en deux, plus vite|Les mêmes mats qu'il y a quelques mois. Tu vas voir la différence.|mateIn2|mats en deux coups
Tes pièces au travail|Quelle pièce ne fait rien ? Donne-lui une meilleure case.|middlegame|milieux de partie
Attaquer le roi|Il faut plusieurs pièces. Une dame seule n'y arrive pas.|kingsideAttack|attaques du roi
Défendre|Une mauvaise position n'est pas une partie perdue. Cherche le coup têtu.|defensiveMove|coups de défense
Les tours en jeu|Mets tes tours sur les colonnes sans pions.|middlegame|milieux de partie
Finale de tours|La tour se place derrière le pion qui avance.|rookEndgame|finales de tours
Réviser tes ouvertures|Londres, Scandinave et réponse contre d4, de mémoire.|opening|débuts de partie
Bilan d'automne|Relis ta meilleure victoire et ta pire défaite.|mix|problèmes variés
Le petit sacrifice|Donner une pièce pour en gagner une plus grosse, ou mater. Compte jusqu'au bout.|sacrifice|sacrifices
Attirer ou éloigner|Force une pièce à quitter son poste, puis profites-en.|deflection|déviations
Un plan simple|Au quinzième coup, écris ton idée en une phrase.|middlegame|milieux de partie
Calculer deux coups|Je joue, il répond, je joue. Vérifie avant de toucher la pièce.|short|problèmes courts
Le roi en fin de partie|Plus de dames ? Ton roi devient une pièce d'attaque.|endgame|fins de partie
Deux rois face à face|Celui qui doit jouer recule. On appelle ça l'opposition.|pawnEndgame|finales de pions
Gagner les parties gagnées|Avec une pièce de plus : du calme, des échanges, un pion qui court.|advantage|avantages à garder
Sauver les parties perdues|Joue jusqu'au bout. Cherche le pat, et laisse l'autre se tromper.|equality|égalités à trouver
Une fourchette par partie|Cherche-en une dans chacune de tes parties.|fork|fourchettes
Jouer plus fort que soi|Affronte quelqu'un de mieux classé et relis la partie.|mix|problèmes variés
Ta plus belle partie|Choisis-la dans toute l'année et rejoue-la.|middlegame|milieux de partie
Tenir ton niveau|Trois parties au calme, et on s'arrête après deux défaites.|mix|problèmes variés
Dernière ligne droite|Une dernière série. Puis regarde le chemin depuis janvier.|mix|problèmes variés`;
export const ECHECS = E.split('\n').map(l => { const p = l.split('|'); return { titre: p[0], mot: p[1], theme: p[2], nom: p[3] }; });
/* Ce qui coûte des points, et le thème qui le répare la semaine suivante */
export const CAUSES = { piece: ['J\'ai oublié une pièce', 'hangingPiece', 'pièces à prendre'], tactique: ['Une attaque double', 'fork', 'fourchettes'], debut: ['J\'étais mal dès le début', 'opening', 'débuts de partie'], temps: ['J\'ai manqué de temps', 'short', 'problèmes courts'], fin: ['J\'ai raté la fin', 'endgame', 'fins de partie'], mat: ['J\'ai pris un mat bête', 'backRankMate', 'mats du couloir'], rien: ['Rien, j\'ai bien joué', '', ''] };

/* Cartes : id | sorte (joker, film, lecture, dessin, echecs) | nom | texte. On en pioche une par semaine réussie. */
export const CARTES = `j1|joker|La gomme magique|Valide un objectif sans le faire. À garder pour une semaine chargée.
j2|joker|Le coup de main|Valide un objectif sans le faire. Personne ne dira rien.
j3|joker|L'assistant|Ton assistant valide un objectif à ta place.
j4|joker|La nuit blanche|Un objectif se valide tout seul pendant que tu dors.
j5|joker|Le calque|Un objectif validé en un geste.
f1|film|Pile ou face|Choisis deux films. Lance une pièce. Interdit de relancer.
f2|film|Le plus vieux|Regarde un film sorti avant la naissance de tes parents.
f3|film|Version originale|Un film dans une langue que tu n'as jamais entendue au cinéma.
f4|film|La première fois|Le premier film de quelqu'un dont tu aimes déjà le travail.
f5|film|Double séance|Deux films du même réalisateur dans la semaine. Lequel gagne ?
f6|film|Téléphone dehors|Le film en entier avec le téléphone dans une autre pièce.
l1|lecture|La couverture|Choisis ta lecture uniquement sur sa couverture.
l2|lecture|Le libraire|Demande un conseil à un libraire et suis-le sans discuter.
l3|lecture|Autre pays|Lis un auteur d'un pays que tu n'as jamais lu.
l4|lecture|Muet|Une BD presque sans texte. Prends le temps de regarder.
l5|lecture|Relire|Relis un album que tu adorais à quinze ans.
d1|dessin|Mauvaise main|Le dessin de la semaine, mais avec l'autre main.
d2|dessin|Sans lever le crayon|Un dessin en une seule ligne, du début à la fin.
d3|dessin|Une minute|Dix dessins d'une minute. Garde le pire, il est drôle.
d4|dessin|Affiche|Dessine l'affiche du dernier film que tu as vu.
d5|dessin|Fan art|Dessine un personnage de ta lecture du moment.
d6|dessin|Le cadeau|Fais un dessin pour quelqu'un et donne-le.
e1|echecs|Premier coup surprise|Une partie en commençant par un pion que tu n'avances jamais.
e2|echecs|Sans la dame|Échange les dames dès que tu peux et continue sans elle.
e3|echecs|Pour de vrai|Une partie face à quelqu'un, avec un vrai échiquier.
e4|echecs|La revanche|Demande une revanche après une défaite. Une seule.
e5|echecs|Le petit cheval|Gagne une partie en gardant tes deux cavaliers le plus longtemps possible.`.split('\n').map(l => { const p = l.split('|'); return { id: p[0], sorte: p[1], nom: p[2], mot: p[3] }; });
