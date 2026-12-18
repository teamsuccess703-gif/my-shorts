# Spécification du décor — le verger glacé (à construire complète, en une fois)

Règles : `references/look_and_light.md`. Base : la copie de `examples/pirate_ship/` dans ce dossier ; `kit/` n'est pas modifié.
Tout ce qui est mesurable va dans `layout.ts` (le décor et les vérificateurs lisent les mêmes nombres).
À réutiliser depuis `shorts/et_si/` : le sol enneigé/givré et ses matériaux (`village.ts`, `snow.ts`), la fumée de pipe du kit
(`kit/character/build.ts`) pour la fumée des feux de paille.

## 1. Lumière : deux préréglages (nouveaux, dans `lights.ts`)
- **« Gel de nuit »** (phrases 1-17) : nuit **bleu-argent, claire, jamais noire**, ciel dégagé et étoilé, **pas de vent**.
  L50 visé 18-27, pixels quasi noirs ≤ 3 %.
  Sources visibles : **la pleine lune** (clé froide, ombre nette), **la lanterne** posée sur la margelle du puits (chaude, près du paysan),
  **les 3 feux de paille** du voisin (orange, vacillants) jusqu'à la phrase 12.
  Le givre et la glace prennent des reflets bleu-blanc ; les fleurs restent roses même sous la glace (c'est le message).
- **« Aube dorée »** (phrases 18-19) : soleil bas et chaud par la gauche, ciel rose-orangé, ombres longues ; la glace devient dorée et scintille.
- Phrase 20 (printemps suivant) : de nouveau « gel de nuit », même cadre qu'en f0.
- Visage du paysan : L* 86-92, teinté vers la lanterne ; c'est la chose la plus claire du plan hors reflets de glace.

## 2. Les pommiers (nouvelle pièce, `trees.ts`)
- Fonction réutilisable `appleTree(seed, { iced })` : tronc tordu et branches en bois peint (`paintedWood`),
  **fleurs roses et blanches en grappes** (cartes plates à 5 pétales, cœur jaune), quelques jeunes feuilles vert tendre.
- Taille : ≈ 2,5 × le personnage ; rangées de 4 × 3 arbres côté paysan, 3 × 2 côté voisin.
- **Version glacée** : une carapace translucide (matériau verre bleuté, réfraction légère, reflets de lune) qui épouse branches et
  fleurs, avec des **stalactites** sous les branches. Elle pousse arbre par arbre (phrase 8) : un paramètre `ice` de 0 à 1 par arbre.
- **Version gelée** (verger du voisin, phrase 19) : mêmes fleurs, teinte brune-noire, pétales recroquevillés.
- Fonte (phrase 18) : la carapace se fend et tombe en éclats (particules) qui rebondissent sur l'herbe.

## 3. Le sol et la colline
- Herbe de printemps couverte de **givre** qui pousse (phrase 2) puis **galope** sur toute la colline (phrase 11).
- Colline douce, une **barrière en bois** sépare les deux vergers (panneaux « VERGER » côté paysan, caisse « POMMES » côté voisin).
- Au loin : collines bleues, une ferme avec une fenêtre allumée, brume basse au ras du sol.

## 4. L'eau (nouvelles pièces, `water.ts`)
- **Puits** en pierre avec **pompe à bras** en fonte, **seau** « EAU ».
- **Tuyau d'arrosage** (le `Ropes` du kit pour la courbe du tuyau) et **jet** : un filet d'eau en arc + gouttes (particules) qui,
  à l'impact, deviennent des perles de glace (passage du bleu transparent au blanc brillant en 6 images).
- **Seau qui éclate** (phrase 11) : l'eau devient un bloc de glace, le bois des douelles s'écarte, les cercles sautent.

## 5. Le voisin : ses 3 feux de paille
- Petits tas de paille avec flammes en cartes animées et **fumée qui monte droite** (pas de vent) ; étincelles.
- Phrase 12 : les flammes rétrécissent et s'éteignent en un filet de fumée.
- Le **chapeau** qui tombe dans un feu (phrase 5) et ressort roussi (accessoire du voisin pour la suite).

## 6. Choses vivantes (≥ 4-6 par plan de nuit en extérieur)
Étoiles qui scintillent, une étoile filante (phrase 11), buée des souffles, givre qui pousse, gouttes qui gèlent,
flammes et étincelles, **une chouette** sur un piquet, **un chat** sur la brouette ; à l'aube : **une abeille**, un oiseau, éclats de glace qui tombent.

## 7. La vue en coupe du mécanisme (phrases 14-17, lieu E)
Un petit décor « schéma » à part : une fleur de pommier en tranche dans sa carapace de glace, une goutte qui arrive et gèle en
relâchant des **flèches de chaleur orange**, un **thermomètre** dans la fleur bloqué sur **0 °C**, une ligne rouge **−2 °C**
(mort de la fleur) juste en dessous, et l'incrustation d'une petite **bouillotte**.

## 8. Les personnages (`cast.ts`, données seulement)
- **Le paysan** : veste de laine rouge brique, bonnet vert, moustache grise (un seul signe sur le visage : la moustache), bottes.
  Variante « givré » : glaçon dans la moustache, mains bleuies (phrases 9-13).
- **Le voisin** : manteau moutarde à boutons, grand chapeau brun à large bord, joues rouges.
  Variante « chapeau roussi » (à partir de la phrase 6, et en phrase 20).
- 2-4 grandes formes saturées par personnage, designs inventés (`references/character_sheet.md`).
