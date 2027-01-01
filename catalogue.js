/* catalogue.js : de quoi démarrer sans connexion. Les conseils viennent ensuite de tes avis (voir conseil.js).
   film : titre | réalisation | année | minutes | envie | pourquoi ; lectures : titre | auteurs | année | envie | pourquoi */
const F = `Retour vers le futur|Robert Zemeckis|1985|116|sf|Un scénario réglé comme une horloge : chaque détail du début ressert à la fin.
The Truman Show|Peter Weir|1998|103|sf|Un homme découvre que toute sa vie est une émission.
Premier Contact|Denis Villeneuve|2016|116|sf|Comment parler à quelqu'un qui ne pense pas comme nous ?
Edge of Tomorrow|Doug Liman|2014|113|sf|Mourir, recommencer, progresser : un jeu vidéo devenu film.
Interstellar|Christopher Nolan|2014|169|sf|Une famille, un trou noir, et une musique qu'on n'oublie pas.
Blade Runner|Ridley Scott|1982|117|sf|La ville du futur que tout le monde a copiée ensuite.
Matrix|Lana et Lilly Wachowski|1999|136|sf|Une idée folle et une mise en scène qui a changé le film d'action.
Source Code|Duncan Jones|2011|93|sf|Huit minutes pour trouver un coupable, en boucle.
Minority Report|Steven Spielberg|2002|145|sf|Arrêter les crimes avant qu'ils arrivent, est-ce juste ?
Gravity|Alfonso Cuarón|2013|91|sf|Une heure et demie en apnée. À voir dans le noir.
E.T., l'extra-terrestre|Steven Spielberg|1982|115|sf|L'enfance filmée à hauteur d'enfant.
Dune|Denis Villeneuve|2021|155|sf|Un monde entier, du son jusqu'au sable.
Ready Player One|Steven Spielberg|2018|140|sf|Des centaines de clins d'œil aux jeux vidéo à repérer.
Free Guy|Shawn Levy|2021|115|sf|Un personnage de fond de jeu décide de vivre sa vie.
Tron|Steven Lisberger|1982|96|sf|L'un des premiers films à entrer dans la machine.
Zodiac|David Fincher|2007|157|enquete|Une enquête qui dévore ceux qui la mènent.
À couteaux tirés|Rian Johnson|2019|130|enquete|Un vrai jeu de détective, drôle et bien construit.
Le Prestige|Christopher Nolan|2006|130|enquete|Deux magiciens rivaux. Le film lui-même est un tour.
Memento|Christopher Nolan|2000|113|enquete|L'histoire se raconte à l'envers, comme la mémoire du héros.
Arrête-moi si tu peux|Steven Spielberg|2002|141|enquete|Une course-poursuite légère et élégante.
Fenêtre sur cour|Alfred Hitchcock|1954|112|enquete|Un seul décor, et pourtant on ne respire plus.
Ocean's Eleven|Steven Soderbergh|2001|116|enquete|Un casse, onze caractères, aucun temps mort.
Le Crime de l'Orient-Express|Sidney Lumet|1974|128|enquete|Hercule Poirot, un train bloqué par la neige, douze suspects.
La Nuit du 12|Dominik Moll|2022|115|enquete|Une enquête française sobre, sans tricherie.
Memories of Murder|Bong Joon-ho|2003|132|enquete|Un polar coréen qui passe du rire à l'effroi.
Les Figures de l'ombre|Theodore Melfi|2016|127|vie|Trois mathématiciennes de la NASA. Tu en connais déjà une.
Le Stratège|Bennett Miller|2011|133|vie|Quand les statistiques changent un sport.
The Social Network|David Fincher|2010|120|vie|Des dialogues à toute vitesse, sans une seconde d'ennui.
Will Hunting|Gus Van Sant|1997|126|vie|Un génie des maths, et surtout une rencontre.
Billy Elliot|Stephen Daldry|2000|110|vie|Un garçon, la danse, et un père qui apprend à le voir.
La La Land|Damien Chazelle|2016|128|vie|Deux rêves en même temps, est-ce que ça tient ?
Intouchables|Olivier Nakache et Éric Toledano|2011|112|vie|Pour les soirs où il faut rire.
Boyhood|Richard Linklater|2014|165|vie|Tourné sur douze ans avec le même acteur, qui grandit.
Before Sunrise|Richard Linklater|1995|101|vie|Deux inconnus parlent toute une nuit. Un film fait de choix.
Lost in Translation|Sofia Coppola|2003|102|vie|Deux solitudes dans un hôtel de Tokyo.
Moonrise Kingdom|Wes Anderson|2012|94|vie|Une fugue d'enfants, rangée comme une maison de poupée.
Juno|Jason Reitman|2007|96|vie|Une héroïne à la langue bien pendue.
Perfect Days|Wim Wenders|2023|124|vie|La beauté d'une journée ordinaire bien faite.
Tetris|Jon S. Baird|2023|118|vie|La bataille, très romancée, pour les droits du jeu.
À la recherche de Bobby Fischer|Steven Zaillian|1993|109|vie|Un enfant surdoué des échecs, et la question du plaisir.
Le Géant de fer|Brad Bird|1999|86|anime|Court, simple, bouleversant.
Princesse Mononoké|Hayao Miyazaki|1997|134|anime|Une guerre où personne n'a tout à fait tort.
Your Name.|Makoto Shinkai|2016|107|anime|Deux ados échangent leurs vies. Le ciel y est magnifique.
Spider-Man : New Generation|Bob Persichetti, Peter Ramsey et Rodney Rothman|2018|117|anime|Une page de comics qui bouge.
Vice-versa|Pete Docter|2015|95|anime|Ce qui se passe dans une tête, expliqué à tous.
Klaus|Sergio Pablos|2019|96|anime|Une lumière dessinée à la main comme on n'en voit plus.
Les Mitchell contre les machines|Michael Rianda|2021|113|anime|Une famille bancale contre des robots.
Le Château ambulant|Hayao Miyazaki|2004|119|anime|Une maison qui marche, et une héroïne qui change d'âge.
Flow|Gints Zilbalodis|2024|85|anime|Un chat, une inondation, pas un seul mot.
Dragons|Chris Sanders et Dean DeBlois|2010|98|anime|La plus belle première rencontre de l'animation récente.
Persepolis|Marjane Satrapi et Vincent Paronnaud|2007|95|anime|Grandir à Téhéran, en noir et blanc.
Le Mécano de la General|Buster Keaton|1926|78|classique|Un siècle plus tard, les cascades impressionnent encore.
Douze hommes en colère|Sidney Lumet|1957|96|classique|Une table, douze jurés, et le doute qui avance.
Casablanca|Michael Curtiz|1942|102|classique|Tu en connais déjà les répliques sans le savoir.
Chantons sous la pluie|Stanley Donen et Gene Kelly|1952|103|classique|La bonne humeur, réglée au millimètre.
La Mort aux trousses|Alfred Hitchcock|1959|136|classique|Le grand-père de tous les films d'espionnage.
Les Sept Samouraïs|Akira Kurosawa|1954|207|classique|À couper en deux soirs. Presque tous les films d'équipe viennent de là.
Les Quatre Cents Coups|François Truffaut|1959|99|classique|Un collégien qui n'entre pas dans les cases.
Certains l'aiment chaud|Billy Wilder|1959|121|classique|Une comédie sans une ride.
Le Bon, la Brute et le Truand|Sergio Leone|1966|161|classique|Trois regards, une musique, un duel.
2001, l'Odyssée de l'espace|Stanley Kubrick|1968|149|classique|Lent, étrange, immense. À voir bien réveillé.
Le Parrain|Francis Ford Coppola|1972|175|classique|Une histoire de famille avant tout.
Metropolis|Fritz Lang|1927|153|classique|Toute la science-fiction est déjà là.
Les Aventuriers de l'arche perdue|Steven Spielberg|1981|115|aventure|Le modèle du film d'aventure, et de bien des jeux.
Jurassic Park|Steven Spielberg|1993|127|aventure|Regarde tout ce qu'il ne montre pas.
Mad Max: Fury Road|George Miller|2015|120|aventure|Deux heures de poursuite, toujours lisibles.
Pirates des Caraïbes : La Malédiction du Black Pearl|Gore Verbinski|2003|143|aventure|Un héros imprévisible et de vrais bateaux.
Princess Bride|Rob Reiner|1987|98|aventure|Un conte qui se moque des contes.
Les Goonies|Richard Donner|1985|114|aventure|Une carte au trésor et une bande de copains.
Le Seigneur des anneaux : La Communauté de l'anneau|Peter Jackson|2001|178|aventure|Un long week-end, et le départ d'un grand voyage.
Master and Commander|Peter Weir|2003|138|aventure|La vie à bord, comme si on y était.
Le Masque de Zorro|Martin Campbell|1998|136|aventure|De la cape, de l'épée, et du sourire.
La Vie rêvée de Walter Mitty|Ben Stiller|2013|114|aventure|Un rêveur casanier qui finit par partir.
Toy Story|John Lasseter|1995|81|anime|Trente ans après, le scénario reste un modèle.
Mon voisin Totoro|Hayao Miyazaki|1988|86|anime|Un été à la campagne, et un ami immense.
Fantastic Mr. Fox|Wes Anderson|2009|87|anime|Image par image, chaque plan est un tableau.
Ernest et Célestine|Benjamin Renner, Vincent Patar et Stéphane Aubier|2012|80|anime|De l'aquarelle qui bouge. Parfait pour qui apprend à dessiner.
L'Étrange Noël de monsieur Jack|Henry Selick|1993|76|anime|Un décor dont on a envie de copier chaque coin.
Shaun le mouton, le film|Mark Burton et Richard Starzak|2015|85|anime|Pas un mot, et on comprend tout.
Cours, Lola, cours|Tom Tykwer|1998|81|enquete|Vingt minutes pour tout sauver, trois essais. Un vrai jeu vidéo.
La Corde|Alfred Hitchcock|1948|80|enquete|Une seule pièce, presque sans coupure.
Les Temps modernes|Charlie Chaplin|1936|87|classique|Le rire le plus précis du cinéma.
Le Kid|Charlie Chaplin|1921|68|classique|Une heure, et tout y est.
Un jour sans fin|Harold Ramis|1993|101|vie|Recommencer la même journée jusqu'à la réussir.`;
const C = `Batman : Année Un|Frank Miller et David Mazzucchelli|1987|heros|Les débuts de Batman et de Gordon. La porte d'entrée idéale.
Batman : Un long Halloween|Jeph Loeb et Tim Sale|1996|heros|Une enquête sur un an, un meurtre par fête.
Batman : La Cour des hiboux|Scott Snyder et Greg Capullo|2011|heros|Gotham cache un secret que Batman ignorait.
Superman : Red Son|Mark Millar et Dave Johnson|2003|heros|Et si sa capsule était tombée en URSS ?
All-Star Superman|Grant Morrison et Frank Quitely|2005|heros|Le plus lumineux des Superman.
Watchmen|Alan Moore et Dave Gibbons|1986|heros|Sombre et dense : prends deux ou trois semaines si besoin.
Marvels|Kurt Busiek et Alex Ross|1994|heros|Les super-héros vus par un photographe, peints à la gouache.
Kingdom Come|Mark Waid et Alex Ross|1996|heros|Les anciens héros face à la relève.
Daredevil : Renaissance|Frank Miller et David Mazzucchelli|1986|heros|Tout perdre, puis se relever.
Spider-Man : Bleu|Jeph Loeb et Tim Sale|2002|heros|Peter se souvient de Gwen. Doux et triste.
Hawkeye|Matt Fraction et David Aja|2012|heros|La vie d'un Avenger les jours sans mission.
Miss Marvel|G. Willow Wilson et Adrian Alphona|2014|heros|Une lycéenne fan de héros en devient une.
Miles Morales : Ultimate Spider-Man|Brian Michael Bendis et Sara Pichelli|2011|heros|L'autre Spider-Man, depuis le début.
Vision|Tom King et Gabriel Hernandez Walta|2015|heros|Un androïde veut une famille normale. Inquiétant.
Invincible|Robert Kirkman et Cory Walker|2003|heros|Un fils de super-héros découvre ses pouvoirs, puis le reste.
X-Men : Dieu crée, l'homme détruit|Chris Claremont et Brent Anderson|1982|heros|Court, et toujours d'actualité.
Black Hammer|Jeff Lemire et Dean Ormston|2016|heros|De vieux héros coincés dans une ferme. Mystère.
Astro City|Kurt Busiek et Brent Anderson|1995|heros|Une ville de héros racontée par ses habitants.
Wonder Woman : Dead Earth|Daniel Warren Johnson|2019|heros|Un dessin d'une énergie folle.
V pour Vendetta|Alan Moore et David Lloyd|1982|sf|Un masque que tout le monde connaît.
Saga|Brian K. Vaughan et Fiona Staples|2012|sf|Deux ennemis, un bébé, une galaxie à leurs trousses. Pour adultes.
Paper Girls|Brian K. Vaughan et Cliff Chiang|2015|sf|Quatre livreuses de journaux, 1988, du temps qui déraille.
Y, le dernier homme|Brian K. Vaughan et Pia Guerra|2002|sf|Un seul homme a survécu. Et son singe.
Descender|Jeff Lemire et Dustin Nguyen|2015|sf|Un petit robot à l'aquarelle.
Black Science|Rick Remender et Matteo Scalera|2013|sf|Perdu de dimension en dimension.
East of West|Jonathan Hickman et Nick Dragotta|2013|sf|Un western de fin du monde.
L'Incal|Alejandro Jodorowsky et Moebius|1980|sf|La source d'une grande partie de la SF dessinée.
Universal War One|Denis Bajram|1998|sf|Une guerre spatiale, des paradoxes, un plan parfait.
Shangri-La|Mathieu Bablet|2016|sf|Une station spatiale tenue par une seule entreprise.
Sentient|Jeff Lemire et Gabriel Hernandez Walta|2019|sf|Un vaisseau doit élever des enfants.
Locke & Key|Joe Hill et Gabriel Rodríguez|2008|fantastique|Une maison, des clés, chacune avec son pouvoir. Très jeu vidéo.
Hellboy|Mike Mignola|1994|fantastique|Des ombres, du folklore, un démon sympathique.
Fables|Bill Willingham et Mark Buckingham|2002|fantastique|Les personnages de contes vivent cachés à New York.
Something is Killing the Children|James Tynion IV et Werther Dell'Edera|2019|fantastique|Une chasseuse de monstres arrive en ville. Ça fait peur.
Bone|Jeff Smith|1991|fantastique|Commence comme un gag, finit comme une épopée.
The Department of Truth|James Tynion IV et Martin Simmonds|2020|fantastique|Et si croire à un complot le rendait vrai ?
Gideon Falls|Jeff Lemire et Andrea Sorrentino|2018|fantastique|Une grange noire qui apparaît. Des pages à tourner dans tous les sens.
Middlewest|Skottie Young et Jorge Corona|2018|fantastique|Un garçon fuit la colère de son père, devenue tempête.
The Nice House on the Lake|James Tynion IV et Álvaro Martínez Bueno|2021|fantastique|Des amis invités pour le week-end. Le monde finit ce soir-là.
Walking Dead|Robert Kirkman et Tony Moore|2003|fantastique|Le début, avant la série.
Harrow County|Cullen Bunn et Tyler Crook|2015|fantastique|Une sorcière de campagne à l'aquarelle.
Head Lopper|Andrew MacLean|2015|fantastique|Un guerrier et une tête coupée bavarde. Comme un bon jeu d'action.
Life is Strange|Emma Vieceli et Claudia Leonardi|2018|vie|La suite de Max et Chloé, en comics. Tu sais pourquoi il est là.
Blacksad|Juan Díaz Canales et Juanjo Guarnido|2000|polar|Un chat détective et des dessins à tomber.
Criminal|Ed Brubaker et Sean Phillips|2006|polar|Le polar noir, sans gras.
Gotham Central|Ed Brubaker, Greg Rucka et Michael Lark|2003|polar|La police de Gotham, quand Batman n'est pas là.
100 Bullets|Brian Azzarello et Eduardo Risso|1999|polar|Une valise, une arme, cent balles intraçables. Que fais-tu ?
Sin City|Frank Miller|1991|polar|Du noir, du blanc, rien d'autre.
Stumptown|Greg Rucka et Matthew Southworth|2009|polar|Une détective de Portland qui encaisse.
Friday|Ed Brubaker et Marcos Martín|2020|polar|Une enfant détective a grandi. Un mystère sous la neige.
Parker : Le Chasseur|Darwyn Cooke|2009|polar|Un cambrioleur, deux couleurs, une leçon de mise en page.
Persepolis|Marjane Satrapi|2000|vie|Une enfance en Iran, drôle et dure.
L'Arabe du futur|Riad Sattouf|2014|vie|Une enfance au Moyen-Orient, d'une mémoire incroyable.
Asterios Polyp|David Mazzucchelli|2009|vie|Chaque personnage a son propre trait. Une leçon de dessin à lui seul.
Essex County|Jeff Lemire|2008|vie|Une campagne canadienne, des liens de famille.
Le Photographe|Emmanuel Guibert, Didier Lefèvre et Frédéric Lemercier|2003|vie|Dessin et photos mêlés, en Afghanistan.
L'Art invisible|Scott McCloud|1993|vie|Comment marche la bande dessinée, expliqué en bande dessinée.
Scott Pilgrim|Bryan Lee O'Malley|2004|vie|Une histoire d'amour avec des combats de boss.`;
const M = `One Piece|Eiichirō Oda|1997|aventure|Le grand large, et une bande qu'on ne quitte plus.
Fullmetal Alchemist|Hiromu Arakawa|2001|fantastique|Une histoire complète, sans un tome de trop.
Hunter x Hunter|Yoshihiro Togashi|1998|aventure|Des combats qui se gagnent en réfléchissant.
Monster|Naoki Urasawa|1994|enquete|Un médecin traque l'homme qu'il a sauvé. Impossible à poser.
20th Century Boys|Naoki Urasawa|1999|enquete|Un jeu d'enfants devient un plan réel.
Pluto|Naoki Urasawa et Osamu Tezuka|2003|sf|Une enquête chez les robots, en huit tomes.
Vinland Saga|Makoto Yukimura|2005|aventure|Des Vikings, puis bien plus que des batailles.
Planètes|Makoto Yukimura|1999|sf|Les éboueurs de l'espace. Court et superbe.
Blue Period|Tsubasa Yamaguchi|2017|vie|Un lycéen découvre le dessin. Parfait pour ton année.
Bakuman|Tsugumi Ōba et Takeshi Obata|2008|vie|Deux amis veulent vivre du manga : les coulisses du métier.
L'Atelier des sorciers|Kamome Shirahama|2016|fantastique|Ici, la magie se dessine. Chaque page est un modèle.
Haikyu!!|Haruichi Furudate|2012|vie|Du volley, et une envie folle de progresser.
Slam Dunk|Takehiko Inoue|1990|vie|Le manga de sport qui a converti tout le monde.
Blue Lock|Muneyuki Kaneshiro et Yusuke Nomura|2018|aventure|Le football comme un jeu de survie.
Hikaru no Go|Yumi Hotta et Takeshi Obata|1998|vie|Apprendre le go depuis zéro : ça donne envie de jouer.
Ping Pong|Taiyō Matsumoto|1996|vie|Un trait tordu et génial, en peu de tomes.
Frieren|Kanehito Yamada et Tsukasa Abe|2020|fantastique|Ce qui reste après la grande aventure. Tout en douceur.
Dandadan|Yukinobu Tatsu|2021|fantastique|Fantômes, extraterrestres et pages explosives.
Spy x Family|Tatsuya Endo|2019|enquete|Une fausse famille très drôle.
Dr. Stone|Riichirō Inagaki et Boichi|2017|sf|Reconstruire la civilisation avec la science.
Akira|Katsuhiro Ōtomo|1982|sf|Un choc de dessin à chaque page.
Ghost in the Shell|Masamune Shirow|1989|sf|La police du futur, très dense.
Gunnm|Yukito Kishiro|1990|sf|Une cyborg cherche qui elle est.
Erased|Kei Sanbe|2012|enquete|Revenir en arrière pour empêcher un crime.
Summer Time Rendering|Yasuki Tanaka|2017|enquete|Une île, des ombres, une boucle dans le temps.
Dragon Ball|Akira Toriyama|1984|aventure|Le mouvement dessiné à la perfection.
Kaiju n° 8|Naoya Matsumoto|2020|aventure|Nettoyeur de monstres, puis bien plus.
Bride Stories|Kaoru Mori|2008|vie|Chaque tissu, chaque cheval est dessiné avec amour.
Quartier lointain|Jirō Taniguchi|1998|vie|Revivre ses quatorze ans. En deux tomes.
Le Sommet des dieux|Jirō Taniguchi et Baku Yumemakura|2000|aventure|L'Everest comme si on y était.
Yotsuba&!|Kiyohiko Azuma|2003|vie|Une petite fille découvre tout. La bonne humeur en livre.`;
const R = `Projet Dernière Chance|Andy Weir|2021|sf|Un prof de sciences seul dans l'espace. Il calcule, et on rit.
Fondation|Isaac Asimov|1951|sf|Prédire l'avenir avec des maths.
Les Robots|Isaac Asimov|1950|sf|Des nouvelles bâties comme des énigmes de logique.
1984|George Orwell|1949|sf|On croit le connaître. Il faut le lire.
Le Guide du voyageur galactique|Douglas Adams|1979|sf|Le livre le plus drôle de la galaxie.
Ready Player One|Ernest Cline|2011|sf|Une chasse au trésor dans un jeu vidéo.
La Stratégie Ender|Orson Scott Card|1985|sf|Apprendre à gagner, et à quel prix.
Des fleurs pour Algernon|Daniel Keyes|1966|sf|Un journal dont l'écriture change avec le héros.
La Horde du Contrevent|Alain Damasio|2004|fantastique|Remonter le vent. Long et unique : prends quatre semaines.
Le Hobbit|J. R. R. Tolkien|1937|fantastique|La meilleure entrée en Terre du Milieu.
L'Assassin royal : L'Apprenti assassin|Robin Hobb|1995|fantastique|Un héros auquel on s'attache pour longtemps.
Le Nom du vent|Patrick Rothfuss|2007|fantastique|Une légende racontée par celui qui l'a vécue. Un gros livre.
De bons présages|Terry Pratchett et Neil Gaiman|1990|fantastique|La fin du monde, en beaucoup plus drôle.
Mortimer|Terry Pratchett|1987|fantastique|La Mort prend un apprenti. Idéal pour découvrir le Disque-monde.
L'Ombre du vent|Carlos Ruiz Zafón|2001|enquete|Un livre oublié, Barcelone, un mystère.
Le Crime de l'Orient-Express|Agatha Christie|1934|enquete|Court, malin, parfait pour reprendre le rythme.
Le Chien des Baskerville|Arthur Conan Doyle|1902|enquete|Sherlock Holmes dans la brume.
La Vérité sur l'affaire Harry Quebert|Joël Dicker|2012|enquete|Un gros pavé qui se lit tout seul.
Le Mystère de la chambre jaune|Gaston Leroux|1907|enquete|Une pièce fermée de l'intérieur. Comment ?
Le Nom de la rose|Umberto Eco|1980|enquete|Une enquête dans une abbaye. Exigeant et superbe.
Le Théorème du perroquet|Denis Guedj|1998|enquete|Un roman policier à travers l'histoire des maths.
Le Joueur d'échecs|Stefan Zweig|1943|vie|Cent pages autour d'un échiquier.
Le Grand Meaulnes|Alain-Fournier|1913|vie|Une fête mystérieuse, qu'on cherche ensuite toute sa vie.
L'Étranger|Albert Camus|1942|vie|Court, sec, éblouissant.
Le Vieux qui ne voulait pas fêter son anniversaire|Jonas Jonasson|2009|aventure|Une fugue à cent ans, et ça dérape.
Le Tour du monde en quatre-vingts jours|Jules Verne|1872|aventure|Un pari, une montre, et un dernier coup de théâtre.
Vingt mille lieues sous les mers|Jules Verne|1870|aventure|Embarquer avec le capitaine Nemo.`;
const lire = (s, type) => s.split('\n').map(l => { const p = l.split('|'); return type === 'film' ? { titre: p[0], par: p[1], an: +p[2], min: +p[3], envie: p[4], mot: p[5], type } : { titre: p[0], par: p[1], an: +p[2], envie: p[3], mot: p[4], type }; });
export const FILMS = lire(F, 'film');
export const LIVRES = { comics: lire(C, 'comics'), manga: lire(M, 'manga'), roman: lire(R, 'roman') };
