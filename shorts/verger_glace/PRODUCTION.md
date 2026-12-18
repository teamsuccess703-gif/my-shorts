# Fiche de production — « Le paysan qui arrosa son verger pendant le gel »

Seul document de plan de la vidéo (`references/production_sheet.md`). Une ligne par phrase de `voice_fr.txt`.
La colonne « Mot d'ancrage » est provisoire : les images exactes viendront de `words_fr.json` une fois la voix enregistrée.
Caméra : `fov` de base 87,7° ; « pousser » = avance lente vers le visage. Images à 30 i/s. Format vertical 1080×1920.

## Lieux (une colline de vergers, nuit de gel claire et sans vent, puis l'aube)
| Lieu | Lumière | Objet héros | Panneaux | Choses vivantes |
|---|---|---|---|---|
| A. Verger du paysan (rangées de pommiers en fleurs) | lune pleine froide + lanterne chaude posée sur le puits ; appoint bleu | le tuyau d'arrosage et son jet (≈ 2 × le perso en longueur de jet) | « VERGER » sur la barrière | pétales, givre qui pousse, gouttes qui gèlent, chouette, vapeur de souffle |
| B. Le puits et la pompe à bras | lanterne chaude | la pompe et le seau d'eau | « EAU » sur le seau | eau qui coule, manivelle, chat qui boude |
| C. Verger du voisin (de l'autre côté de la barrière) | lune + **3 petits feux de paille** (orange) | les feux de paille, le chapeau | « POMMES » sur une caisse | flammes, fumée qui monte droite (pas de vent), étincelles |
| D. Vue large de la colline | lune, étoiles, givre bleu au sol | les deux vergers côte à côte, l'un en cristal | — | étoiles qui scintillent, fumée des feux, brume basse |
| E. Coupe d'une fleur sous la glace (mécanisme) | lumière « schéma », franche | une fleur dans sa carapace + thermomètre | « 0 °C », « −2 °C » | gouttes qui arrivent, flèches de chaleur orange |
| F. Verger à l'aube (fin) | soleil bas, doré | les fleurs roses qui réapparaissent | « VERGER » | glace qui tombe en pluie, abeille, oiseau qui chante |

## Distribution
- **Le paysan** (héros, sans nom) : grosse veste de laine rouge brique, bonnet de laine vert, moustache grise, calme et têtu.
- **Le voisin** (moqueur) : manteau moutarde, **grand chapeau** à large bord, joues rouges, rire énorme.
- **Figurants** (facultatif) : une chouette, un chat, une abeille à l'aube.

## Temps réels de la voix (`voice_fr.mp3`, ElevenLabs voix `aQROLel5sQbj1vuIVi6B`, eleven_multilingual_v2, vitesse 1,1 — 65,0 s, 249 mots, 3,83 mots/s)
Généré par `gen_voice.py`. Images à 30 i/s, début → fin de chaque phrase (mot par mot : `words_fr.json` / `words_fr.ts`).
| # | Images | # | Images | # | Images | # | Images |
|---|---|---|---|---|---|---|---|
| 1 | f0 → f99 | 6 | f420 → f462 | 11 | f853 → f972 | 16 | f1413 → f1511 |
| 2 | f103 → f222 | 7 | f469 → f571 | 12 | f980 → f1066 | 17 | f1514 → f1592 |
| 3 | f227 → f274 | 8 | f576 → f676 | 13 | f1076 → f1135 | 18 | f1593 → f1705 |
| 4 | f279 → f323 | 9 | f680 → f740 | 14 | f1141 → f1257 | 19 | f1709 → f1810 |
| 5 | f328 → f416 | 10 | f744 → f850 | 15 | f1262 → f1406 | 20 | f1813 → f1951 |
Vidéo : 1 951 images + coupe sèche 3 à 13 images après le dernier mot → ≈ 1 960 images (65,3 s).

## Fiche
| # | Fonction | Mot d'ancrage | Ce qu'on voit | Plans et échelle | Caméra | Lieu / héros | Transition | Pose et visage | Réaction et monde | Son | Nouveau |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | accroche | « arrosant » | le jet d'eau frappe une fleur qui se fige dans la glace ; derrière, le paysan arrose sous la lune | macro fleur qui gèle (f0) → plan moyen paysan au tuyau → plan large du verger de cristal (avant f40) | 100° sur la macro, puis 87,7° à hauteur de poitrine, pousser | A / jet | coupe franche sur « nuit » | calme, sûr de lui | la glace craque sur f0 ; une chouette tourne la tête à +3 f | craquement de glace sur f0 | fleur qui gèle, jet d'eau |
| 2 | contexte (« Parce que voilà ») | « fleurs » / « tuer » | rangées de pommiers roses sous la lune ; un thermomètre sur un piquet descend vers 0 | plan large du verger → macro thermomètre | 95° en grue lente, puis 100° | A / thermomètre | coupe sur « cette nuit » | paysan qui souffle dans ses mains | le givre pousse sur l'herbe ; vapeur de souffle | tic-tic du mercure | thermomètre sur piquet |
| 3 | retournement | « Mais » | une pile de couvertures sur la brouette ; il passe à côté sans s'arrêter | plan moyen | 87,7°, pousser | B / couvertures | coupe sur « Mais » | refus tranquille | le chat sur les couvertures le suit des yeux | pas dans le givre | brouette + couvertures |
| 4 | — | « tuyau » | il soulève le tuyau d'arrosage comme un trophée, pompe à bras derrière lui | macro main + embout du tuyau | 100°, pousser rapide | B / tuyau | coupe sur « sort » | fierté | le chat cligne deux fois | « clonk » de l'embout | tuyau, pompe à bras |
| 5 | moquerie | « rit » / « chapeau » | par-dessus la barrière, le voisin éclate de rire ; son chapeau tombe dans son feu de paille | plan moyen voisin → macro chapeau qui fume | 87,7° à hauteur du voisin ; 100° sur le chapeau | C / chapeau | coupe sur « voisin » | rire énorme → surprise (chapeau) | étincelles ; la fumée monte droite | rire (sans voix d'effet) + « pfff » de flamme | chapeau, feu de paille, barrière |
| 6 | réplique | « glaçons » | le voisin crie, mains en porte-voix, chapeau roussi sur la tête | gros plan voisin | 87,7°, pousser vers le visage | C | coupe dans le lieu | moqueur, sourcils hauts | une étincelle saute de son chapeau | — | — |
| 7 | pari | « arrose » / « gèle » | le paysan arrose quand même ; l'eau gèle sur chaque fleur | plan moyen → macro des gouttes qui deviennent perles de glace | 87,7° → 100° | A / jet | coupe sur « Alors » | concentré, langue tirée | les fleurs brillent là où l'eau tombe | « pshhh » du jet + petits « tink » | gouttes qui gèlent |
| 8 | insiste | « carapace » / « brille » | arbre par arbre, le verger devient un lustre de cristal sous la lune | 3 plans courts, même cadre, arbres qui se figent un à un → plan large | 87,7° fixe puis pousser | A puis D / arbres de glace | 3 coupes, fondu sur « brille » | efforts, joues gonflées | reflets de lune dans la glace ; la chouette s'envole | 3 craquements cristallins | carapace de glace sur les arbres |
| 9 | creux | « doigts » / « arrête » | ses doigts bleuis sur le tuyau ; ses bottes givrées ; il continue | macro mains → plan moyen | caméra presque immobile (dérive lente) | A | coupe franche | grimace de froid, mâchoire serrée | un glaçon pousse à sa moustache | silence (musique coupée) + vent nul | glaçon à la moustache |
| 10 | moquerie (relance) | « feux » / « moque » | le voisin se chauffe les mains devant ses 3 petits feux et mime le paysan qui arrose | plein pied du voisin → plan large des deux vergers | 87,7°, travelling latéral le long de la barrière | C / 3 feux | coupe sur « Le voisin » | voisin hilare ; paysan impassible au fond | les flammes dansent ; fumée droite | crépitement | 3 feux de paille |
| 11 | **GROSSE EXAGÉRATION** | « éclate » | le froid tombe d'un coup : le givre court sur tout le sol, les étoiles se figent, le seau d'eau éclate en bloc de glace | plan très large de la colline qui blanchit → macro seau qui éclate | 110°, caméra au ras du sol, montée lente ; 100° sur le seau | D puis B / seau | coupe sur « Puis » | — (silhouettes) puis paysan surpris | le ciel et le sol réagissent : givre qui galope, brume qui gèle, étoile filante | grondement sourd + « CRAC » du seau | seau qui éclate, vague de givre |
| 12 | image figée | « éteignent » / « rire » | les 3 feux s'éteignent en fumée ; le voisin se fige, bouche ouverte | macro feux → gros plan voisin | 87,7°, quasi immobile | C | coupe sur « Les feux » | terreur ; voisin bouche bée | un dernier filet de fumée ; son souffle gèle en nuage | « fsss » des feux + battement de cœur | — |
| 13 | question | « comment » | le paysan regarde la caméra, sourcil levé, glace dans la moustache | gros plan paysan | 87,7°, pousser | A | coupe sur « Mais » | complice | — | — | — |
| 14 | mécanisme | « chaleur » | plongée dans une goutte qui gèle sur une fleur : en devenant glace, elle relâche de petites flèches de chaleur orange | coupe de la fleur sous sa carapace (vue en tranche) | 95°, travelling latéral | E / goutte | fondu de forme (la fleur de glace → la coupe) | — | les flèches orange irradient | « bloup » doux + « tink » | vue en coupe fleur + goutte |
| 15 | mécanisme | « zéro » / « bouillotte » | goutte après goutte, un thermomètre dans la fleur reste bloqué sur 0 ; incrustation d'une bouillotte sous la glace | même coupe + petite bouillotte dessinée | 95°, pousser | E | coupe sur « comme » | — | le thermomètre tremble mais ne bouge pas | tic-tic régulier | bouillotte |
| 16 | mécanisme | « deux degrés » | une ligne rouge « −2 °C » sous le thermomètre : la limite de mort de la fleur | coupe + graduation | 95°, pousser | E / ligne −2 °C | coupe dans le lieu | — | la ligne rouge clignote une fois | « bip » grave | graduation −2 °C |
| 17 | mécanisme | « jamais » | nouvelles gouttes, nouvelles flèches : le thermomètre ne descend jamais sous 0 | même coupe, gouttes en boucle | 95°, recul lent | E | coupe dans le lieu | — | les flèches orange se succèdent | « tink » réguliers | — |
| 18 | apogée (1,0) | « soleil » / « cristal » | le soleil se lève ; toute la glace fond et tombe des branches en pluie de cristal | plan large de la colline dorée → plan moyen paysan sous la pluie de glace → macro des éclats | 110° → 87,7°, grue qui descend avec la glace | F / pluie de cristal | fondu de forme (coupe → vrai verger, lumière qui passe à l'aube) | paysan épuisé qui sourit | éclats qui rebondissent ; un oiseau chante ; la buée du sol monte | silence total, puis carillon de glace | lumière d'aube, glace qui tombe |
| 19 | résultat | « vivante » / « noires » | une fleur rose intacte → de l'autre côté de la barrière, les fleurs du voisin brunes et noires | macro fleur rose → panoramique sur la barrière → macro fleur noire | 100°, panoramique | F puis C | coupe sur « Dessous », panoramique sur « chez le voisin » | — | une abeille se pose sur la fleur rose, ignore la noire | bourdonnement | fleurs noires |
| 20 | fin + boucle | « arrose » / « rit » | printemps suivant, nuit de gel : le voisin, chapeau roussi, arrose son verger ; le jet gèle sur une fleur | gros plan fleur qui gèle, même cadre et même taille qu'en f0 ; le paysan rit derrière la barrière | même caméra qu'en f0 | A (verger du voisin) / jet | coupe sèche (pas de fondu) | voisin boudeur ; paysan qui rit | la chouette tourne la tête | « pshhh » + craquement, coupe sèche | — |

## Listes issues de la fiche
- **Lieux :** 6 (A à F) sur une seule colline ; seul E (la coupe) est un décor de « schéma ».
- **Nouveau (le gros du travail) :**
  1. **Pommiers en fleurs** (tronc, branches, fleurs roses) et leur **version sous carapace de glace** — coût élevé.
  2. **Lumières** : « nuit de gel claire » et « aube dorée » — coût moyen.
  3. **Vue en coupe de la fleur** (mécanisme) — coût moyen.
  4. Petits objets : tuyau et jet d'eau, pompe à bras, puits, seau, thermomètre, 3 feux de paille, chapeau, barrière, brouette — coût faible.
- **Panneaux** : en français (« VERGER », « EAU », « POMMES », « 0 °C », « −2 °C »).
- **Plante et retour** : le jet qui gèle sur une fleur (1 → 20) ; le chapeau roussi (5 → 20) ; le rire du voisin (5 → 12 → 20, retourné).

## Vérification de la fiche
- [x] Chaque phrase a sa ligne et chaque action nommée est montrée sur son mot.
- [x] Gros plan dans la première seconde ; f0 déjà en mouvement ; craquement de glace sur f0.
- [x] Une autre échelle avant f40 ; trois échelles par battement.
- [x] 1 vue en coupe sur le mécanisme ; ≥ 2 macros d'objets (fleur, chapeau, seau, thermomètre).
- [x] Une seule grosse exagération (le froid qui tombe, le seau qui éclate), avec le ciel et le sol qui réagissent.
- [x] La dernière ligne rejoint f0 (même cadre sur une fleur qui gèle).
- [ ] Rythme des coupes (10-18/min) et poussées : à vérifier avec les vrais temps de la voix.
