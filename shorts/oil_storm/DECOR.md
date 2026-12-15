# Spécification du décor — la tempête (à construire complète, en une fois)

Règles : `references/look_and_light.md`. Base : la copie de `examples/pirate_ship/` dans ce dossier ; `kit/` n'est pas modifié.
Tout ce qui est mesurable va dans `layout.ts` (le décor et les vérificateurs lisent les mêmes nombres).

## 1. Lumière : préréglage « tempête de nuit » (nouveau, dans `lights.ts`)
- Nuit **bleu ardoise, claire, jamais noire** : L50 visé 17-26, pixels quasi noirs ≤ 3 %.
- Sources visibles : **la lune** derrière des nuages qui filent (froide), **la lanterne** du pont à hauteur des personnages
  (chaude, intensité fixe, elle se balance donc l'ombre bouge), **les éclairs** (blancs, 4-6 frames, placés sur des mots précis).
- Couleur d'ombre nuit `#2c2d3e` ; écart chaud/froid lumière − ombre b* +10..+15.
- Visage du cuisinier : L* 86-92, teinté vers la lanterne. Le visage reste la chose la plus claire hors éclair.
- Phrase 20 (fin) : même préréglage mais **tempête finie** — ciel étoilé, mer calme, lanterne seule.

## 2. La mer de tempête (`Sea` du kit, avec d'autres vagues)
- `Sea` accepte déjà une liste de vagues : 4 vagues plus hautes et plus courtes que la houle calme de l'exemple
  (point de départ non testé : amplitudes 0,8 / 0,5 / 0,3 / 0,15 m, longueurs 38 / 22 / 13 / 7 m).
- Couleurs : vert-bleu sombre près, bleu nuit au loin, crêtes claires, beaucoup d'écume blanche.
- Zone d'huile : autour du navire, une tache plus lisse et plus brillante (moins de traits peints, reflets de la lune)
  qui s'agrandit à partir de la phrase 7 — c'est ce qui rend le mécanisme **visible** dans le monde.

## 3. La vague géante (nouvelle pièce, `wave.ts`)
- Un maillage à part : une crête noire **≈ 3 × la hauteur du mât** qui monte derrière le navire (phrase 11),
  avec de l'écume sur le dessus et des traits peints comme la mer du kit.
- Phrase 18 : elle arrive **lisse** (pas d'enroulement) et soulève le navire (le navire suit la hauteur de la vague
  comme il suit déjà `sea.height`), puis le redescend.

## 4. Le navire (réutilisé de l'exemple, habillé tempête)
- Même sloop ; voile en partie ferlée qui claque, cordages qui fouettent (le `Ropes` du kit avec plus de mouvement),
  pont mouillé (reflets sur le bois peint).
- **Lanterne** suspendue au mât, qui se balance (source chaude visible).
- Accessoires : le petit bidon « HUILE » (objet héros), 3 sacs « FARINE » à la proue, la pipe du bosco,
  une casserole qui roule, des tonneaux (de l'exemple).

## 5. Choses vivantes (≥ 4-6 par plan de nuit en extérieur)
Pluie en traits fins, embruns, nuages qui filent devant la lune, lanterne qui se balance, voile qui claque,
mouettes ballottées, eau qui coule du pont.

## 6. La vue en coupe du mécanisme (phrases 14-17, lieu E)
Un petit décor « schéma » à part : tranche d'eau bleue, peau d'huile dorée très fine sur le dessus, rides qui s'effacent,
flèches de vent, une bulle de savon pour comparer, puis une main qui glisse sur une table cirée.

## 7. Panneaux (lisibles, émissifs)
« HUILE » sur le bidon, « FARINE » sur chacun des 3 sacs — en français, la vidéo étant en français.

## 8. Ordre de travail et arrêt
1. Lumière de nuit + mer de tempête + navire habillé → **une image fixe à 540x960 rendue sur GitHub**.
2. **Arrêt 3 : tu valides cette image** avant que quoi que ce soit ne bouge.
3. Ensuite seulement : personnages, vague géante, animation, coupe du mécanisme.
