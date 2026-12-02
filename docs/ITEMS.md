# Les objets de Holo Worlds

Ce document est généré : ne pas l'éditer à la main. Après un changement d'objet, de valeur, de boîte ou de description, lancer `bun run items:doc` (`tests/items.test.js` échoue s'il n'est pas à jour).

## Où vit chaque chose

| Quoi | Où |
| --- | --- |
| Valeur (centimes), série, boîtes et chances | `src/lib/game/content/boxes.js` |
| Nom en français, anglais, allemand | `messages/game.fr.json`, `game.en.json`, `game.de.json` (`content.items.<id>`) |
| Description pour générer l'image, gabarit du prompt | `${ITEM_CONTENT}` |
| Image | `art/${ITEM_ART}/<id>.webp` (512 × 512, fond transparent) |
| Rareté | calculée depuis la valeur : moins de 1.- commun, dès 1.- peu commun, 10.- rare, 100.- épique, 500.- légendaire |

248 objets en 20 séries, 10 boîtes. Chaque boîte rend en moyenne 92 % de son prix ; à l'ouverture, la lumière suit la valeur de l'objet comparée au prix de la boîte.

## Les boîtes

| Boîte | Prix | Objets | Valeur moyenne | Plus que le prix |
| --- | ---: | ---: | ---: | ---: |
| Caisse en bois (`wood`) | offerte | 32 | 6.00 | – |
| Coffre à jouets (`toy`) | 20.00 | 75 | 18.40 | 13.2 % |
| Boule à bonbons (`candy`) | 50.00 | 66 | 46.00 | 14.7 % |
| Paquet cadeau (`gift`) | 100.00 | 58 | 92.01 | 13.8 % |
| Coquillage (`ocean`) | 200.00 | 50 | 184.02 | 14.1 % |
| Fusée (`space`) | 350.00 | 45 | 322.03 | 14.8 % |
| Coffre étoilé (`star`) | 500.00 | 45 | 460.07 | 15.9 % |
| Coffre magique (`magic`) | 750.00 | 44 | 690.09 | 16.1 % |
| Coffre d'or (`gold`) | 1000.00 | 44 | 920.07 | 14.3 % |
| Coffre holo (`holo`) | 1500.00 | 44 | 1380.15 | 14.4 % |

## Générer les images

**0 à générer, 0 à refaire** (déjà dessinées dans un ancien style), 248 faites.

Sur le PC, avec ComfyUI : `python scripts/art/generate.py` génère 3 variantes de chaque objet sans image ou à refaire, `--dry-run` affiche les prompts, `--pick <id>=<n>` garde une variante, la détoure (fond vert) et l'écrit dans `art/${ITEM_ART}/<id>.webp`. Le prompt de chaque objet est le gabarit ci-dessous, `{scene}` remplacé par sa description. Un objet sans image s'affiche avec un dessin de secours aux couleurs de sa rareté.

```
A stylized 3D game icon of a collectible item for a children's mobile collecting game: {scene} Painted 3D look of a polished casual mobile game: chunky simplified rounded shapes with slightly exaggerated proportions, cute and friendly, made for young children, hand-painted textures with soft color gradients, matte painted surfaces (not glossy plastic, not clay), strong soft key light from the top left, a warm rim light along the edges, bold saturated cheerful colors, very low detail: simple shapes, broad smooth areas of color, only the few details that make the object recognizable, not realistic, not a product photo. A thick, even, dark navy blue (#1b2f6b) outline all around the silhouette, like a cartoon game sticker, with thinner navy lines on the main inner shapes. A single object, three-quarter view, centered, the whole object inside the frame filling about 80% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the object. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

Négatif : `text, letters, numbers, logo, brand, watermark, signature, frame, border, background scenery, ground, shadow, glow, halo, multiple objects, intricate details, fine textures, many small parts, cropped, blurry, deformed, scary, creepy, violent, weapon, realistic, photorealistic, product photo, glossy plastic, shiny reflections, clay render, gradient background, vignette, spotlight, transparent glass`

## Les objets, série par série

### Bonbons (`sweets`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `cupcake` | Cupcake | Cupcake | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a cupcake with swirly pink frosting, pink, yellow and blue sprinkles and a cherry on top, in a blue paper cup. |
| `lollipop` | Sucette | Lollipop | 2.00 | commun | Départ 3.2 %, Coffre à jouets 1.7 % | ✓ | a round swirl lollipop with pink and white spirals on a white stick. |
| `candy` | Bonbon | Wrapped candy | 2.50 | commun | Départ 3.1 %, Coffre à jouets 1.6 % | ✓ | a round pink candy in a shiny pink wrapper twisted at both ends. |
| `gummybear` | Ourson gélifié | Gummy bear | 3.50 | commun | Boule à bonbons 2.2 % | ✓ | a single red gummy bear sitting, smooth and opaque. |
| `donut` | Beignet | Donut | 5.50 | commun | Paquet cadeau 3.1 % | ✓ | a round donut with pink icing and pink, yellow and blue sprinkles. |
| `cottoncandy` | Barbe à papa | Cotton candy | 15.00 | peu commun | Coffre à jouets 0.99 %, Paquet cadeau 2.2 % | ✓ | a fluffy pink and light blue cotton candy on a white paper stick. |
| `macaron` | Macarons | Macarons | 40.00 | peu commun | Boule à bonbons 1.1 %, Fusée 4.4 % | ✓ | a stack of three macarons in pink, yellow and lavender. |
| `icecream` | Cornet de glace | Ice cream cone | 55.00 | peu commun | Coffre à jouets 0.72 %, Coquillage 2.3 %, Coffre magique 6.2 % | ✓ | a waffle cone with a strawberry scoop and a vanilla scoop and a cherry on top. |
| `candyjar` | Bocal de bonbons | Candy jar | 400.00 | rare | Coffre à jouets 0.43 %, Paquet cadeau 0.69 %, Coffre étoilé 1.6 %, Coffre d'or 2.5 % | ✓ | a round jar with a red lid, filled to the top with colorful round candies, the candies fill the whole jar so nothing behind it shows through. |
| `chocobar` | Tablette de chocolat | Chocolate bar | 450.00 | rare | Paquet cadeau 0.66 %, Fusée 1.3 %, Coffre magique 2.0 % | ✓ | a chocolate bar partly unwrapped from shiny purple foil, a few squares showing, no writing. |
| `gingerhouse` | Maison en pain d'épices | Gingerbread house | 1000.00 | épique | Boule à bonbons 0.42 %, Fusée 0.86 %, Coffre magique 1.3 %, Coffre holo 1.9 % | ✓ | a small gingerbread house with white icing on the roof and red and white candy decorations. |
| `birthdaycake` | Gâteau d'anniversaire | Birthday cake | 1750.00 | épique | Paquet cadeau 0.41 %, Fusée 0.64 %, Coffre d'or 1.1 % | ✓ | a three-layer birthday cake with pink frosting, white drips and three small lit candles. |
| `rainbowlolly` | Sucette arc-en-ciel | Rainbow lollipop | 5500.00 | légendaire | Fusée 0.36 %, Coffre étoilé 0.42 %, Coffre d'or 0.60 % | ✓ | a round rainbow swirl lollipop on a white stick. |

### Fruits (`fruits`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `cherries` | Cerises | Cherries | 1.00 | commun | Départ 3.3 %, Coffre à jouets 2.0 % | ✓ | two red cherries joined by their brown stems. |
| `banana` | Banane | Banana | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a ripe yellow banana. |
| `strawberry` | Fraise | Strawberry | 4.50 | commun | Boule à bonbons 2.0 % | ✓ | a big red strawberry with tiny seeds and small green leaves on top. |
| `apple` | Pomme | Apple | 5.50 | commun | Coffre à jouets 1.3 % | ✓ | a shiny red apple with a brown stem and one small green leaf. |
| `orange` | Orange | Orange | 7.00 | commun | Paquet cadeau 2.8 % | ✓ | a round orange with a brown stem and one small green leaf. |
| `grapes` | Raisin | Grapes | 15.00 | peu commun | Coffre à jouets 0.99 %, Coquillage 4.0 % | ✓ | a bunch of round purple grapes with a brown stem. |
| `watermelon` | Pastèque | Watermelon | 70.00 | peu commun | Paquet cadeau 1.3 %, Fusée 3.3 % | ✓ | a triangle slice of watermelon, red flesh with black seeds and a green rind. |
| `pineapple` | Ananas | Pineapple | 85.00 | peu commun | Coffre à jouets 0.64 %, Coffre étoilé 3.6 %, Coffre d'or 5.7 % | ✓ | a golden pineapple with its spiky green crown. |
| `coconut` | Noix de coco | Coconut | 150.00 | rare | Coffre à jouets 0.56 %, Paquet cadeau 0.97 %, Fusée 2.3 %, Coffre d'or 4.2 % | ✓ | a brown coconut cut in half showing its white flesh. |
| `fruitbasket` | Panier de fruits | Fruit basket | 250.00 | rare | Coffre à jouets 0.49 %, Paquet cadeau 0.81 %, Coffre étoilé 2.1 %, Coffre d'or 3.2 % | ✓ | a wicker basket filled with red apples, yellow bananas and oranges. |
| `dragonfruit` | Fruit du dragon | Dragon fruit | 3250.00 | épique | Fusée 0.47 %, Coffre étoilé 0.55 %, Coffre holo 0.99 % | ✓ | a pink dragon fruit cut in half, white flesh with tiny black seeds. |
| `goldenapple` | Pomme d'or | Golden apple | 27000.00 | légendaire | Coffre holo 0.31 % | ✓ | an apple made of polished gold with a golden leaf. |

### Goûter (`snacks`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `cookie` | Cookie | Cookie | 2.50 | commun | Boule à bonbons 2.4 % | ✓ | a round chocolate chip cookie. |
| `croissant` | Croissant | Croissant | 3.00 | commun | Boule à bonbons 2.3 % | ✓ | a golden flaky croissant. |
| `popcorn` | Pop-corn | Popcorn | 3.00 | commun | Boule à bonbons 2.3 % | ✓ | a red and white striped paper box overflowing with popcorn, no writing. |
| `juicebox` | Brique de jus | Juice box | 5.00 | commun | Paquet cadeau 3.2 % | ✓ | a small orange juice box with a bendy straw, a simple orange drawn on it, no writing. |
| `pretzel` | Bretzel | Pretzel | 6.00 | commun | Paquet cadeau 3.0 % | ✓ | a soft golden-brown pretzel with a few salt grains. |
| `pizza` | Part de pizza | Pizza slice | 15.00 | peu commun | Boule à bonbons 1.4 % | ✓ | a triangle slice of cheese pizza with round red tomato slices. |
| `sandwich` | Sandwich | Sandwich | 25.00 | peu commun | Coffre étoilé 6.8 % | ✓ | a simple triangle sandwich seen from the side: two golden toast slices with a thin layer of green lettuce, red tomato and yellow cheese between them. |
| `pancakes` | Pancakes | Pancakes | 35.00 | peu commun | Départ 2.8 %, Coffre à jouets 0.80 %, Fusée 4.8 % | ✓ | a stack of three pancakes with a pat of butter and maple syrup dripping down. |
| `lunchbox` | Boîte à goûter | Lunch box | 500.00 | rare | Boule à bonbons 0.52 %, Coquillage 0.86 %, Coffre d'or 2.2 % | ✓ | a sky blue lunch box with a handle and a small star sticker. |
| `milkshake` | Milk-shake | Milkshake | 650.00 | rare | Boule à bonbons 0.48 %, Fusée 1.1 %, Coffre d'or 1.9 % | ✓ | a pink strawberry milkshake in a tall opaque cup with whipped cream, a cherry and a striped straw. |
| `picnicbasket` | Panier de pique-nique | Picnic basket | 4250.00 | épique | Fusée 0.41 %, Coffre magique 0.59 % | ✓ | a wicker picnic basket with a red and white checkered cloth peeking out. |
| `honeypot` | Pot de miel d'or | Golden honey pot | 7250.00 | légendaire | Coffre étoilé 0.37 %, Coffre magique 0.45 %, Coffre holo 0.64 % | ✓ | a golden honey pot overflowing with honey, a wooden honey dipper resting on it. |

### Jouets (`toys`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `yoyo` | Yo-yo | Yo-yo | 1.00 | commun | Coffre à jouets 2.0 % | ✓ | a yo-yo seen at an angle: two round halves, one red and one yellow, joined in the middle, with a white string hanging down from it ending in a small finger loop. |
| `buildingbricks` | Brique de construction | Building brick | 2.50 | commun | Coffre à jouets 1.6 % | ✓ | one single chunky red toy building brick, a long rectangular block two studs wide and four studs long, with exactly eight big round studs on top in two rows of four, all plain uniform red, generic. |
| `spinningtop` | Toupie | Spinning top | 3.00 | commun | Boule à bonbons 2.3 % | ✓ | a wooden spinning top with red, yellow and blue stripes. |
| `rubberduck` | Canard de bain | Rubber duck | 4.00 | commun | Boule à bonbons 2.1 % | ✓ | a yellow rubber duck with an orange beak. |
| `bouncyball` | Balle rebondissante | Bouncy ball | 8.00 | commun | Coffre à jouets 1.2 % | ✓ | a shiny bouncy ball with red, yellow and blue swirls. |
| `puzzlecube` | Cube casse-tête | Puzzle cube | 10.00 | peu commun | Paquet cadeau 2.5 % | ✓ | a colorful toy cube, each side a different color. |
| `kite` | Cerf-volant | Kite | 15.00 | peu commun | Boule à bonbons 1.4 %, Coquillage 4.0 % | ✓ | a diamond-shaped kite split into red and yellow quarters, with a wavy string tail carrying three small red bows. |
| `toytrain` | Petit train en bois | Wooden toy train | 15.00 | peu commun | Coquillage 4.0 % | ✓ | a wooden toy train engine painted red and blue with round wheels. |
| `robot` | Robot jouet | Toy robot | 500.00 | rare | Paquet cadeau 0.63 %, Fusée 1.2 %, Coffre holo 2.7 % | ✓ | a cute round toy robot, silver and blue, simple. |
| `rockinghorse` | Cheval à bascule | Rocking horse | 850.00 | rare | Boule à bonbons 0.44 %, Coquillage 0.68 %, Coffre magique 1.4 % | ✓ | a wooden rocking horse painted white with a red saddle and a yellow mane. |
| `dollhouse` | Maison de poupée | Dollhouse | 2250.00 | épique | Coquillage 0.45 %, Coffre étoilé 0.67 %, Coffre d'or 0.97 % | ✓ | a small pink dollhouse with white windows and a purple roof. |
| `musicbox` | Boîte à musique | Music box | 3750.00 | épique | Coffre magique 0.63 %, Coffre holo 0.91 % | ✓ | an open music box in pink and gold with a tiny ballerina on top. |
| `goldenrobot` | Robot doré | Golden robot | 13000.00 | légendaire | Coffre magique 0.33 %, Coffre d'or 0.38 % | ✓ | a friendly toy robot made of polished gold with glowing blue eyes. |

### Peluches (`plush`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `plushcat` | Chat en peluche | Cat plush | 2.00 | commun | Départ 3.2 %, Coffre à jouets 1.7 % | ✓ | a soft orange cat plush sitting. |
| `plushpanda` | Panda en peluche | Panda plush | 2.00 | commun | Coffre à jouets 1.7 % | ✓ | a soft black and white panda plush sitting. |
| `plushdog` | Chien en peluche | Puppy plush | 2.50 | commun | Départ 3.1 %, Boule à bonbons 2.4 % | ✓ | a soft beige puppy plush with floppy brown ears. |
| `teddybear` | Ours en peluche | Teddy bear | 8.50 | commun | Paquet cadeau 2.6 % | ✓ | a brown teddy bear with a red bow tie. |
| `plushbunny` | Lapin en peluche | Bunny plush | 9.00 | commun | Coffre à jouets 1.1 % | ✓ | a soft white bunny plush with long floppy ears. |
| `plushpenguin` | Pingouin en peluche | Penguin plush | 15.00 | peu commun | Coquillage 4.0 % | ✓ | a soft penguin plush with a little red scarf. |
| `plushelephant` | Éléphant en peluche | Elephant plush | 25.00 | peu commun | Paquet cadeau 1.8 % | ✓ | a soft light blue elephant plush. |
| `plushfox` | Renard en peluche | Fox plush | 55.00 | peu commun | Boule à bonbons 0.98 %, Fusée 3.8 % | ✓ | a soft orange fox plush with a fluffy white-tipped tail. |
| `plushdino` | Dinosaure en peluche | Dino plush | 150.00 | rare | Boule à bonbons 0.73 %, Coquillage 1.5 %, Coffre étoilé 2.7 %, Coffre holo 5.2 % | ✓ | a soft purple dinosaur plush with yellow spikes. |
| `plushowl` | Hibou en peluche | Owl plush | 250.00 | rare | Coffre à jouets 0.49 %, Coquillage 1.2 %, Coffre étoilé 2.1 %, Coffre d'or 3.2 % | ✓ | a soft brown owl plush with big round eyes. |
| `plushdragon` | Dragon en peluche | Dragon plush | 1000.00 | épique | Paquet cadeau 0.50 %, Coffre étoilé 1.0 %, Coffre d'or 1.5 % | ✓ | a soft red baby dragon plush with small yellow wings. |
| `plushunicorn` | Licorne en peluche | Unicorn plush | 4000.00 | épique | Coquillage 0.35 %, Coffre holo 0.88 % | ✓ | a soft white unicorn plush with a rainbow mane and a golden horn. |
| `goldenteddy` | Ours d'or | Golden teddy | 21000.00 | légendaire | Coffre holo 0.36 % | ✓ | a teddy bear made of shiny golden fabric wearing a tiny crown. |

### École (`school`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `colorpencils` | Crayons de couleur | Colored pencils | 2.00 | commun | Départ 3.2 %, Coffre à jouets 1.7 % | ✓ | a bundle of colored pencils in red, orange, yellow, blue and purple. |
| `sharpener` | Taille-crayon | Pencil sharpener | 2.00 | commun | Coffre à jouets 1.7 % | ✓ | a small red rectangular pencil sharpener with one round hole on the front and a small silver blade on top, on its own, no pencil. |
| `gluestick` | Bâton de colle | Glue stick | 2.50 | commun | Boule à bonbons 2.4 % | ✓ | a glue stick with a purple cap, no writing. |
| `pencil` | Crayon | Pencil | 5.50 | commun | Paquet cadeau 3.1 % | ✓ | a yellow pencil with a pink eraser and a sharpened tip. |
| `eraser` | Gomme | Eraser | 8.50 | commun | Paquet cadeau 2.6 % | ✓ | a pastel pink eraser shaped like a cloud. |
| `notebook` | Cahier | Notebook | 25.00 | peu commun | Boule à bonbons 1.2 %, Fusée 5.7 % | ✓ | a spiral notebook with a blue cover and a star sticker, no writing. |
| `pencilcase` | Trousse | Pencil case | 30.00 | peu commun | Paquet cadeau 1.7 % | ✓ | a zipped pencil case in soft orange fabric shaped like a cat, with two cat ears and a zipper along the top. |
| `backpack` | Cartable | School backpack | 65.00 | peu commun | Coffre à jouets 0.69 %, Coffre magique 5.6 % | ✓ | a red school backpack with front pockets. |
| `globe` | Globe terrestre | Globe | 150.00 | rare | Boule à bonbons 0.73 %, Coquillage 1.5 %, Coffre étoilé 2.7 %, Coffre d'or 4.2 % | ✓ | a desk globe on a wooden stand, blue oceans and beige land. |
| `microscope` | Microscope | Microscope | 200.00 | rare | Boule à bonbons 0.67 %, Coquillage 1.3 %, Coffre magique 3.1 % | ✓ | a toy microscope in white and blue. |
| `telescope` | Télescope | Telescope | 2500.00 | épique | Coffre étoilé 0.63 %, Coffre magique 0.79 %, Coffre d'or 0.91 % | ✓ | a toy telescope on a tripod, in blue with gold details. |
| `goldenpencil` | Crayon d'or | Golden pencil | 16000.00 | légendaire | Coffre d'or 0.34 %, Coffre holo 0.42 % | ✓ | a single pencil made of polished gold with a sparkling clear crystal tip, on its own, gold all over. |

### Musique (`music`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `maracas` | Maracas | Maracas | 1.00 | commun | Coffre à jouets 2.0 % | ✓ | a pair of maracas painted with red and yellow stripes. |
| `recorder` | Flûte à bec | Recorder | 1.00 | commun | Départ 3.3 %, Coffre à jouets 2.0 % | ✓ | a white recorder flute standing upright: a thin straight tube with a beak-shaped mouthpiece at the top, slightly wider at the bottom, a single row of small round holes on the front. |
| `tambourine` | Tambourin | Tambourine | 3.00 | commun | Départ 3.1 %, Boule à bonbons 2.3 % | ✓ | a round wooden tambourine with small silver jingles. |
| `triangle` | Triangle | Triangle | 4.00 | commun | Boule à bonbons 2.1 % | ✓ | a thin silver musical triangle instrument made of a smooth round metal rod, hanging from a small red string loop at its top corner, with a thin silver striker rod beside it. |
| `drum` | Tambour | Drum | 10.00 | peu commun | Boule à bonbons 1.6 %, Coquillage 4.8 % | ✓ | a red toy drum with white rims and two drumsticks. |
| `ukulele` | Ukulélé | Ukulele | 15.00 | peu commun | Coquillage 4.0 % | ✓ | a small wooden ukulele. |
| `xylophone` | Xylophone | Xylophone | 30.00 | peu commun | Coquillage 3.0 % | ✓ | a toy xylophone with red, orange, yellow, green, blue and purple bars and two mallets. |
| `trumpet` | Trompette | Trumpet | 250.00 | rare | Boule à bonbons 0.63 %, Fusée 1.7 %, Coffre magique 2.7 %, Coffre holo 4.0 % | ✓ | a golden toy trumpet seen from the side: one mouthpiece on the left, a short looped tube with three valves on top, and one single wide bell opening on the right. |
| `toypiano` | Piano jouet | Toy piano | 350.00 | rare | Paquet cadeau 0.72 %, Fusée 1.5 %, Coffre d'or 2.6 % | ✓ | a small red toy grand piano with black and white keys. |
| `guitar` | Guitare | Guitar | 1250.00 | épique | Paquet cadeau 0.46 %, Fusée 0.77 %, Coffre d'or 1.3 % | ✓ | an acoustic guitar in light wood. |
| `harp` | Harpe | Harp | 2000.00 | épique | Coquillage 0.47 %, Coffre magique 0.89 % | ✓ | a small golden harp. |
| `goldmic` | Micro d'or | Golden microphone | 6750.00 | légendaire | Fusée 0.32 %, Coffre étoilé 0.38 %, Coffre d'or 0.53 % | ✓ | a vintage stage microphone in polished gold, a round grille ball on top, a short gold handle. |

### Sport (`sport`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `football` | Ballon de foot | Soccer ball | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a classic black and white soccer ball. |
| `shuttlecock` | Volant de badminton | Shuttlecock | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a white badminton shuttlecock. |
| `basketball` | Ballon de basket | Basketball | 2.00 | commun | Coffre à jouets 1.7 % | ✓ | an orange basketball with black seams. |
| `jumprope` | Corde à sauter | Jump rope | 2.50 | commun | Boule à bonbons 2.4 % | ✓ | a jump rope lying flat: one continuous green rope forming a single round loop like a big letter O, its two ends joined to two red handles side by side at the bottom. |
| `tennisball` | Balle de tennis | Tennis ball | 7.50 | commun | Paquet cadeau 2.8 % | ✓ | a bright yellow tennis ball with a white curved line. |
| `rollerskate` | Patin à roulettes | Roller skate | 15.00 | peu commun | Coquillage 4.0 % | ✓ | a single white roller skate with pink wheels. |
| `skateboard` | Skateboard | Skateboard | 20.00 | peu commun | Boule à bonbons 1.3 %, Fusée 6.3 % | ✓ | a purple skateboard seen slightly from above, one big yellow star on the deck, four simple round white wheels. |
| `frisbee` | Frisbee | Flying disc | 40.00 | peu commun | Coffre à jouets 0.78 %, Coquillage 2.6 %, Coffre magique 7.3 % | ✓ | a blue flying disc. |
| `bicycle` | Vélo | Bicycle | 450.00 | rare | Boule à bonbons 0.53 %, Coquillage 0.90 %, Coffre étoilé 1.5 % | ✓ | a kid's bicycle in sky blue with a little front basket. |
| `kickscooter` | Trottinette | Kick scooter | 750.00 | rare | Boule à bonbons 0.46 %, Coquillage 0.72 %, Coffre d'or 1.7 % | ✓ | a kick scooter in bright red with small black wheels, seen from the side. |
| `trophy` | Trophée | Trophy | 1250.00 | épique | Coquillage 0.58 %, Coffre étoilé 0.91 %, Coffre holo 1.7 % | ✓ | a gold trophy cup with two handles and a star on the front. |
| `medal` | Médaille d'or | Gold medal | 2250.00 | épique | Fusée 0.57 %, Coffre magique 0.83 %, Coffre holo 1.2 % | ✓ | a round gold medal with a star in relief on a blue and white ribbon. |
| `goldenball` | Ballon doré | Golden ball | 23000.00 | légendaire | Coffre holo 0.34 % | ✓ | a soccer ball made of polished gold panels. |

### Plage (`beach`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `beachball` | Ballon de plage | Beach ball | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a beach ball with red, blue, yellow and white stripes. |
| `sandbucket` | Seau et pelle | Bucket and spade | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a red sand bucket with a yellow spade. |
| `sunhat` | Chapeau de paille | Sun hat | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a wide straw sun hat with a pink ribbon around it, seen from the side, the hat alone with nothing under it. |
| `flipflops` | Tongs | Flip-flops | 6.00 | commun | Coffre à jouets 1.3 % | ✓ | a pair of blue flip-flops. |
| `seashell` | Coquillage | Seashell | 7.50 | commun | Paquet cadeau 2.8 % | ✓ | a pink scallop seashell. |
| `swimring` | Bouée | Swim ring | 20.00 | peu commun | Fusée 6.3 % | ✓ | an inflatable swim ring with pink and white stripes. |
| `starglasses` | Lunettes étoiles | Star sunglasses | 35.00 | peu commun | Départ 2.8 %, Coquillage 2.8 % | ✓ | a pair of kids' sunglasses with pink star-shaped frames and dark lenses, front view, the glasses alone. |
| `sandcastle` | Château de sable | Sandcastle | 85.00 | peu commun | Coquillage 1.9 %, Coffre magique 4.9 %, Coffre holo 7.1 % | ✓ | a small sandcastle with towers and a little red flag. |
| `snorkel` | Masque et tuba | Snorkel set | 200.00 | rare | Paquet cadeau 0.87 %, Fusée 2.0 %, Coffre d'or 3.6 % | ✓ | a diving mask and snorkel in yellow and blue. |
| `surfboard` | Planche de surf | Surfboard | 550.00 | rare | Paquet cadeau 0.61 %, Coffre étoilé 1.4 %, Coffre d'or 2.1 % | ✓ | an orange surfboard with a white stripe. |
| `treasurechest` | Coffre au trésor | Treasure chest | 1750.00 | épique | Coquillage 0.50 %, Coffre étoilé 0.76 %, Coffre holo 1.4 % | ✓ | a small open wooden treasure chest filled with pearls and colorful gems. |
| `goldenshell` | Coquillage d'or | Golden shell | 9750.00 | légendaire | Coffre étoilé 0.32 %, Coffre magique 0.38 %, Coffre holo 0.54 % | ✓ | a golden seashell holding a large white pearl. |

### Hiver (`winter`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `beanie` | Bonnet | Beanie | 1.00 | commun | Coffre à jouets 2.0 % | ✓ | a knitted winter beanie in mustard yellow with a pompom. |
| `hotcocoa` | Chocolat chaud | Hot cocoa | 3.50 | commun | Boule à bonbons 2.2 % | ✓ | a mug of hot chocolate topped with whipped cream and pink marshmallows. |
| `scarf` | Écharpe | Scarf | 3.50 | commun | Boule à bonbons 2.2 % | ✓ | a striped knitted scarf in red and white. |
| `snowman` | Bonhomme de neige | Snowman | 5.50 | commun | Paquet cadeau 3.1 % | ✓ | a small snowman with a carrot nose, coal buttons and a red scarf. |
| `mittens` | Moufles | Mittens | 7.00 | commun | Coffre à jouets 1.2 % | ✓ | a pair of red knitted mittens. |
| `sled` | Luge | Sled | 20.00 | peu commun | Paquet cadeau 2.0 %, Fusée 6.3 % | ✓ | a wooden sled with red runners. |
| `snowglobe` | Boule à neige | Snow globe | 35.00 | peu commun | Paquet cadeau 1.6 % | ✓ | a snow globe with a tiny snowy house inside, on a round red base; the globe is filled with an opaque deep night-blue sky with white snowflakes, so nothing behind it shows through. |
| `earmuffs` | Cache-oreilles | Earmuffs | 60.00 | peu commun | Paquet cadeau 1.3 %, Coffre étoilé 4.3 % | ✓ | pink fluffy earmuffs: two round puffy balls on a thin headband. |
| `skis` | Skis | Skis | 150.00 | rare | Paquet cadeau 0.97 %, Fusée 2.3 %, Coffre holo 5.2 % | ✓ | a pair of orange skis standing upright side by side. |
| `iceskate` | Patin à glace | Ice skate | 300.00 | rare | Coffre à jouets 0.47 %, Coquillage 1.1 %, Coffre magique 2.5 %, Coffre holo 3.6 % | ✓ | a single white ice skate with a silver blade. |
| `christmastree` | Sapin décoré | Decorated tree | 1250.00 | épique | Paquet cadeau 0.46 %, Fusée 0.77 %, Coffre magique 1.1 % | ✓ | a small decorated fir tree with red and gold baubles and a yellow star on top. |
| `crystalflake` | Flocon de cristal | Crystal snowflake | 8750.00 | légendaire | Coffre étoilé 0.33 %, Coffre d'or 0.46 %, Coffre holo 0.58 % | ✓ | a large ice-blue crystal snowflake ornament. |

### Jardin (`garden`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `flowerpot` | Pot de fleurs | Flower pot | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a terracotta pot with three red tulips on green stems. |
| `mushroom` | Champignon | Mushroom | 3.00 | commun | Départ 3.1 %, Boule à bonbons 2.3 % | ✓ | a cute red mushroom with white dots. |
| `butterfly` | Papillon | Butterfly | 4.50 | commun | Coffre à jouets 1.3 % | ✓ | a butterfly with blue and orange wings. |
| `ladybug` | Coccinelle | Ladybug | 6.50 | commun | Paquet cadeau 2.9 % | ✓ | a cute ladybug, a round red shell with black dots and a black head with two small antennae. |
| `wateringcan` | Arrosoir | Watering can | 9.00 | commun | Boule à bonbons 1.7 % | ✓ | a blue watering can. |
| `birdhouse` | Nichoir | Birdhouse | 15.00 | peu commun | Coffre à jouets 0.99 %, Paquet cadeau 2.2 % | ✓ | a wooden birdhouse with a red roof. |
| `snail` | Escargot | Snail | 40.00 | peu commun | Départ 2.8 %, Paquet cadeau 1.5 %, Coffre étoilé 5.3 % | ✓ | a cute snail with a beige body and a spiral orange shell. |
| `sunflower` | Tournesol | Sunflower | 50.00 | peu commun | Coffre étoilé 4.7 % | ✓ | a big sunflower with yellow petals, a brown center and a green stem with leaves. |
| `beehive` | Ruche | Beehive | 150.00 | rare | Coffre à jouets 0.56 %, Paquet cadeau 0.97 %, Fusée 2.3 %, Coffre magique 3.6 % | ✓ | a wooden beehive with a cute little bee flying beside it. |
| `gnome` | Nain de jardin | Garden gnome | 350.00 | rare | Coffre à jouets 0.45 %, Coquillage 1.0 %, Coffre étoilé 1.7 %, Coffre holo 3.3 % | ✓ | a friendly garden gnome with a red pointy hat and a white beard. |
| `rainbowflower` | Fleur arc-en-ciel | Rainbow flower | 4500.00 | épique | Fusée 0.40 %, Coffre d'or 0.66 %, Coffre holo 0.83 % | ✓ | a flower with rainbow-colored petals in a small white pot. |
| `goldenrose` | Rose d'or | Golden rose | 19000.00 | légendaire | Coffre d'or 0.31 % | ✓ | a rose made of polished gold. |

### Animaux (`animals`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `puppy` | Chiot | Puppy | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a beige puppy sitting, floppy ears. |
| `kitten` | Chaton | Kitten | 2.00 | commun | Coffre à jouets 1.7 % | ✓ | a small grey kitten sitting. |
| `bunny` | Lapin | Bunny | 3.00 | commun | Départ 3.1 %, Coffre à jouets 1.5 % | ✓ | a little white bunny sitting. |
| `hamster` | Hamster | Hamster | 6.00 | commun | Boule à bonbons 1.9 % | ✓ | an orange and white hamster holding a seed. |
| `chick` | Poussin | Chick | 6.50 | commun | Paquet cadeau 2.9 % | ✓ | a fluffy yellow chick. |
| `penguin` | Manchot | Penguin | 25.00 | peu commun | Paquet cadeau 1.8 %, Fusée 5.7 % | ✓ | a fluffy grey baby penguin. |
| `koala` | Koala | Koala | 30.00 | peu commun | Boule à bonbons 1.2 %, Coffre étoilé 6.2 % | ✓ | a grey koala sitting. |
| `hedgehog` | Hérisson | Hedgehog | 65.00 | peu commun | Coffre étoilé 4.1 %, Coffre d'or 6.5 % | ✓ | a cute brown hedgehog. |
| `panda` | Panda | Panda | 800.00 | rare | Paquet cadeau 0.54 %, Fusée 0.96 %, Coffre étoilé 1.1 %, Coffre holo 2.1 % | ✓ | a baby panda holding a green bamboo stalk. |
| `fox` | Renard | Fox | 900.00 | rare | Paquet cadeau 0.52 %, Fusée 0.90 %, Coffre magique 1.4 %, Coffre holo 2.0 % | ✓ | a sitting red fox with a fluffy tail. |
| `whitetiger` | Tigre blanc | White tiger | 1000.00 | épique | Coquillage 0.64 %, Coffre étoilé 1.0 %, Coffre d'or 1.5 % | ✓ | a white tiger cub with grey stripes. |
| `lioncub` | Lionceau | Lion cub | 1500.00 | épique | Coquillage 0.53 %, Coffre magique 1.0 %, Coffre holo 1.5 % | ✓ | a fluffy lion cub sitting. |
| `unicorn` | Licorne | Unicorn | 14000.00 | légendaire | Coffre magique 0.31 %, Coffre d'or 0.36 % | ✓ | a white unicorn with a rainbow mane and a golden horn. |

### Océan (`ocean`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `starfish` | Étoile de mer | Starfish | 1.00 | commun | Coffre à jouets 2.0 % | ✓ | an orange starfish. |
| `crab` | Crabe | Crab | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a red crab with friendly eyes. |
| `clownfish` | Poisson clown | Clownfish | 3.50 | commun | Coffre à jouets 1.4 % | ✓ | an orange and white clownfish. |
| `jellyfish` | Méduse | Jellyfish | 4.50 | commun | Boule à bonbons 2.0 % | ✓ | a pink jellyfish, opaque, with curly tentacles. |
| `seahorse` | Hippocampe | Seahorse | 8.00 | commun | Paquet cadeau 2.7 % | ✓ | a yellow seahorse. |
| `dolphin` | Dauphin | Dolphin | 20.00 | peu commun | Coffre à jouets 0.92 %, Paquet cadeau 2.0 % | ✓ | a blue dolphin leaping. |
| `octopus` | Pieuvre | Octopus | 20.00 | peu commun | Boule à bonbons 1.3 %, Coquillage 3.5 % | ✓ | a purple octopus with curly tentacles. |
| `seaturtle` | Tortue de mer | Sea turtle | 35.00 | peu commun | Boule à bonbons 1.1 %, Coffre étoilé 5.7 % | ✓ | a sea turtle with a brown shell and a yellow body. |
| `whale` | Baleine | Whale | 100.00 | rare | Paquet cadeau 1.1 %, Fusée 2.8 %, Coffre magique 4.5 % | ✓ | a blue whale with a small water spout. |
| `submarine` | Sous-marin | Submarine | 700.00 | rare | Coquillage 0.74 %, Coffre magique 1.6 %, Coffre holo 2.3 % | ✓ | a yellow toy submarine with round windows. |
| `narwhal` | Narval | Narwhal | 2000.00 | épique | Fusée 0.60 %, Coffre d'or 1.0 % | ✓ | a white narwhal with a spiral horn. |
| `giantpearl` | Perle géante | Giant pearl | 30000.00 | légendaire | Coffre holo 0.30 % | ✓ | a giant shiny pearl in an open seashell. |

### Espace (`space`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `moon` | Lune | Moon | 2.00 | commun | Coffre à jouets 1.7 % | ✓ | a yellow crescent moon with a sleepy smiling face. |
| `star` | Étoile | Star | 2.00 | commun | Départ 3.2 %, Coffre à jouets 1.7 % | ✓ | a smiling yellow star. |
| `comet` | Comète | Comet | 3.50 | commun | Départ 3.1 %, Boule à bonbons 2.2 % | ✓ | a cute cartoon comet: a round yellow glowing head with a smiling face and a long swooshing blue and white tail. |
| `planet` | Planète | Planet | 5.00 | commun | Paquet cadeau 3.2 % | ✓ | a ringed planet in orange and purple. |
| `rocket` | Fusée | Rocket | 7.00 | commun | Paquet cadeau 2.8 % | ✓ | a red and white toy rocket. |
| `spacehelmet` | Casque d'astronaute | Space helmet | 75.00 | peu commun | Coffre à jouets 0.66 %, Coffre étoilé 3.9 %, Coffre d'or 6.1 % | ✓ | a white astronaut helmet with a golden visor. |
| `alien` | Petit extraterrestre | Little alien | 80.00 | peu commun | Boule à bonbons 0.88 %, Fusée 3.1 %, Coffre holo 7.3 % | ✓ | a friendly little purple alien with big eyes and two antennae. |
| `ufo` | Soucoupe volante | Flying saucer | 80.00 | peu commun | Paquet cadeau 1.2 %, Coffre magique 5.0 % | ✓ | a silver flying saucer with an opaque purple dome. |
| `rover` | Robot d'exploration | Space rover | 150.00 | rare | Boule à bonbons 0.73 %, Coquillage 1.5 %, Coffre magique 3.6 %, Coffre holo 5.2 % | ✓ | a six-wheeled space rover in white and orange. |
| `satellite` | Satellite | Satellite | 200.00 | rare | Boule à bonbons 0.67 %, Fusée 2.0 %, Coffre magique 3.1 % | ✓ | a small satellite with blue solar panels. |
| `spacestation` | Station spatiale | Space station | 2750.00 | épique | Fusée 0.51 %, Coffre magique 0.75 %, Coffre holo 1.1 % | ✓ | a small cute space station: a round white module with a blue window and two blue solar panels, floating alone. |
| `shootingstar` | Étoile filante d'or | Golden shooting star | 25000.00 | légendaire | Coffre holo 0.33 % | ✓ | a golden five-pointed star flying to the right, with a short smooth trail of three soft stripes in pink, blue and purple behind it. |

### Dinosaures (`dinos`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `dinoegg` | Œuf de dinosaure | Dinosaur egg | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a big smooth oval egg standing on its end, cream shell with round brown spots, nothing else. |
| `triceratops` | Tricératops | Triceratops | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a cute blue triceratops. |
| `stegosaurus` | Stégosaure | Stegosaurus | 3.50 | commun | Boule à bonbons 2.2 % | ✓ | a cute orange stegosaurus with purple back plates. |
| `fossil` | Fossile | Fossil | 4.50 | commun | Boule à bonbons 2.0 % | ✓ | a spiral ammonite fossil in a beige stone. |
| `dinobone` | Os de dinosaure | Dinosaur bone | 5.00 | commun | Boule à bonbons 2.0 % | ✓ | a big cartoon dinosaur bone. |
| `pterodactyl` | Ptérodactyle | Pterodactyl | 10.00 | peu commun | Boule à bonbons 1.6 % | ✓ | a cute purple pterodactyl with open wings. |
| `ankylosaurus` | Ankylosaure | Ankylosaurus | 25.00 | peu commun | Coffre à jouets 0.87 %, Coquillage 3.2 %, Coffre étoilé 6.8 % | ✓ | a cute brown ankylosaurus with a club tail. |
| `brachiosaurus` | Brachiosaure | Brachiosaurus | 45.00 | peu commun | Coffre à jouets 0.75 %, Coquillage 2.5 %, Coffre magique 6.9 % | ✓ | a cute long-necked yellow brachiosaurus. |
| `babydino` | Bébé dinosaure | Baby dinosaur | 100.00 | rare | Coffre à jouets 0.62 %, Coquillage 1.8 %, Coffre étoilé 3.3 %, Coffre d'or 5.2 % | ✓ | a baby blue dinosaur hatching from a cracked egg. |
| `trex` | T-rex | T-rex | 300.00 | rare | Paquet cadeau 0.76 %, Coffre étoilé 1.9 %, Coffre d'or 2.9 % | ✓ | a cute friendly orange T-rex with a big smile and tiny arms. |
| `volcano` | Volcan | Volcano | 3500.00 | épique | Coquillage 0.37 %, Coffre d'or 0.76 % | ✓ | a small cartoon volcano with orange lava and a puff of smoke. |
| `goldendinoegg` | Œuf de dinosaure d'or | Golden dinosaur egg | 17000.00 | légendaire | Coffre d'or 0.33 %, Coffre holo 0.40 % | ✓ | a big smooth oval egg standing on its end, its shell made of shiny polished gold with a few round spots, nothing else. |

### Véhicules (`vehicles`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `toycar` | Petite voiture | Toy car | 1.00 | commun | Départ 3.3 %, Coffre à jouets 2.0 % | ✓ | a small round cartoon toy car in red. |
| `tractor` | Tracteur | Tractor | 2.00 | commun | Coffre à jouets 1.7 % | ✓ | a cute red tractor with big black wheels. |
| `firetruck` | Camion de pompiers | Fire truck | 2.50 | commun | Départ 3.1 %, Boule à bonbons 2.4 % | ✓ | a cute red fire truck with a ladder. |
| `helicopter` | Hélicoptère | Helicopter | 2.50 | commun | Départ 3.1 %, Boule à bonbons 2.4 % | ✓ | a cute blue toy helicopter. |
| `schoolbus` | Bus scolaire | School bus | 4.00 | commun | Boule à bonbons 2.1 % | ✓ | a cute yellow school bus, no writing. |
| `sailboat` | Voilier | Sailboat | 10.00 | peu commun | Paquet cadeau 2.5 % | ✓ | a small sailboat with white sails and a red hull. |
| `hotairballoon` | Montgolfière | Hot air balloon | 50.00 | peu commun | Coffre à jouets 0.73 %, Coffre magique 6.5 % | ✓ | a hot air balloon with rainbow stripes and a wicker basket. |
| `steamtrain` | Locomotive | Steam train | 50.00 | peu commun | Paquet cadeau 1.4 %, Coffre d'or 7.5 % | ✓ | a toy steam locomotive in red with yellow trim and black wheels, a puff of white steam from its chimney, no face, a plain front. |
| `airplane` | Avion | Airplane | 200.00 | rare | Coffre à jouets 0.52 %, Paquet cadeau 0.87 %, Coffre étoilé 2.3 %, Coffre d'or 3.6 % | ✓ | a small white and blue propeller airplane. |
| `racecar` | Voiture de course | Race car | 550.00 | rare | Boule à bonbons 0.50 %, Fusée 1.2 %, Coffre magique 1.8 %, Coffre holo 2.6 % | ✓ | a cartoon race car in orange, generic, no numbers. |
| `icecreamtruck` | Camion de glaces | Ice cream truck | 3000.00 | épique | Coquillage 0.39 %, Coffre magique 0.71 % | ✓ | a pink ice cream truck with a big ice cream cone on its roof, no writing. |
| `campervan` | Van de camping | Camper van | 3750.00 | épique | Coffre étoilé 0.52 %, Coffre d'or 0.73 % | ✓ | a retro camper van in sky blue and white, with a plain rounded front without any logo or badge. |
| `goldencar` | Voiture d'or | Golden car | 12000.00 | légendaire | Coffre magique 0.34 %, Coffre d'or 0.39 % | ✓ | a small round cartoon car made of polished gold. |

### Contes et magie (`magic`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `wizardhat` | Chapeau de magicien | Wizard hat | 1.00 | commun | Départ 3.3 %, Coffre à jouets 2.0 % | ✓ | a purple wizard hat decorated with yellow stars and moons. |
| `potion` | Fiole magique | Magic bottle | 2.00 | commun | Départ 3.2 %, Coffre à jouets 1.7 % | ✓ | a round bottle filled with opaque purple liquid, a cork stopper. |
| `wand` | Baguette magique | Magic wand | 2.00 | commun | Départ 3.2 %, Coffre à jouets 1.7 % | ✓ | a magic wand topped with a yellow star and a pink ribbon. |
| `fairywings` | Ailes de fée | Fairy wings | 7.50 | commun | Boule à bonbons 1.8 % | ✓ | a pair of pastel pink and blue fairy wings. |
| `storybook` | Livre de contes | Storybook | 8.00 | commun | Paquet cadeau 2.7 % | ✓ | a closed storybook with a red cover and a gold star on it, no writing. |
| `magiclamp` | Lampe magique | Magic lamp | 45.00 | peu commun | Départ 2.7 %, Paquet cadeau 1.5 %, Coffre étoilé 5.0 % | ✓ | a golden oil lamp with a curly spout. |
| `dragonegg` | Œuf de dragon | Dragon egg | 60.00 | peu commun | Boule à bonbons 0.96 %, Fusée 3.6 % | ✓ | a dragon egg with purple and gold scales. |
| `tiara` | Diadème | Tiara | 60.00 | peu commun | Coquillage 2.2 %, Coffre d'or 6.8 % | ✓ | a small golden princess tiara: a thin band with one pink heart gem, not a crown. |
| `crystalslipper` | Pantoufle de cristal | Crystal slipper | 100.00 | rare | Coffre à jouets 0.62 %, Coquillage 1.8 %, Coffre étoilé 3.3 %, Coffre holo 6.5 % | ✓ | a light blue crystal slipper, opaque. |
| `flyingcarpet` | Tapis volant | Flying carpet | 700.00 | rare | Paquet cadeau 0.56 %, Coffre étoilé 1.2 %, Coffre d'or 1.8 % | ✓ | a red and gold patterned flying carpet with tassels. |
| `castle` | Château | Castle | 1500.00 | épique | Paquet cadeau 0.43 %, Coffre étoilé 0.83 %, Coffre holo 1.5 % | ✓ | a small fairy tale castle in pink and white with blue pointy roofs. |
| `pumpkincarriage` | Carrosse citrouille | Pumpkin carriage | 1500.00 | épique | Coquillage 0.53 %, Coffre magique 1.0 % | ✓ | an orange pumpkin carriage with golden wheels. |
| `rainbowcloud` | Arc-en-ciel | Rainbow | 8000.00 | légendaire | Coffre étoilé 0.35 %, Coffre magique 0.42 %, Coffre holo 0.61 % | ✓ | a rainbow arching between two fluffy white clouds. |

### Cuisine (`kitchen`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `apron` | Tablier | Apron | 1.00 | commun | Départ 3.3 %, Coffre à jouets 2.0 % | ✓ | a pink apron with a heart-shaped pocket. |
| `whisk` | Fouet | Whisk | 1.00 | commun | Coffre à jouets 2.0 % | ✓ | a silver whisk with a pink handle. |
| `chefhat` | Toque | Chef hat | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a white chef's hat. |
| `rollingpin` | Rouleau à pâtisserie | Rolling pin | 1.50 | commun | Coffre à jouets 1.8 % | ✓ | a wooden rolling pin. |
| `teacup` | Tasse de thé | Teacup | 4.50 | commun | Boule à bonbons 2.0 % | ✓ | a white teacup with blue flowers on a saucer. |
| `cookiejar` | Pot à biscuits | Cookie jar | 10.00 | peu commun | Coffre à jouets 1.1 %, Coquillage 4.8 % | ✓ | a round cream-colored ceramic cookie jar with a lid shaped like a cute brown bear head, two cookies peeking out from under the lid. |
| `waffle` | Gaufre | Waffle | 15.00 | peu commun | Coquillage 4.0 % | ✓ | a golden waffle with strawberries and whipped cream. |
| `teapot` | Théière | Teapot | 90.00 | peu commun | Boule à bonbons 0.85 %, Paquet cadeau 1.2 %, Coffre d'or 5.5 % | ✓ | a round white teapot with blue flowers. |
| `standmixer` | Robot pâtissier | Stand mixer | 300.00 | rare | Boule à bonbons 0.60 %, Fusée 1.6 %, Coffre magique 2.5 %, Coffre holo 3.6 % | ✓ | a pastel blue stand mixer, generic. |
| `toaster` | Grille-pain | Toaster | 350.00 | rare | Boule à bonbons 0.57 %, Fusée 1.5 %, Coffre magique 2.3 % | ✓ | a retro red toaster with two slices of toast popping up. |
| `toykitchen` | Cuisine jouet | Toy kitchen | 3000.00 | épique | Fusée 0.49 %, Coffre d'or 0.83 % | ✓ | a small pink toy kitchen with an oven and a stove. |
| `goldenteapot` | Théière d'or | Golden teapot | 5000.00 | légendaire | Coffre étoilé 0.44 %, Coffre magique 0.54 %, Coffre d'or 0.63 % | ✓ | a teapot made of polished gold. |

### Arts plastiques (`crafts`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `waxcrayons` | Craies grasses | Wax crayons | 2.50 | commun | Boule à bonbons 2.4 % | ✓ | a few chunky wax crayons in red, blue and yellow. |
| `safetyscissors` | Ciseaux d'enfant | Safety scissors | 3.00 | commun | Départ 3.1 %, Boule à bonbons 2.3 % | ✓ | kids' safety scissors with rounded tips and orange handles. |
| `paintbrush` | Pinceau | Paintbrush | 4.00 | commun | Boule à bonbons 2.1 % | ✓ | a single paintbrush with a wooden handle, a silver band and a blue paint tip, on its own. |
| `palette` | Palette de peinture | Paint palette | 4.00 | commun | Boule à bonbons 2.1 % | ✓ | a wooden paint palette with red, blue, yellow, white and purple paint blobs. |
| `modelingclay` | Pâte à modeler | Modeling clay | 6.50 | commun | Paquet cadeau 2.9 % | ✓ | three balls of modeling clay in pink, blue and yellow. |
| `beadbracelet` | Bracelet de perles | Bead bracelet | 25.00 | peu commun | Boule à bonbons 1.2 %, Coquillage 3.2 % | ✓ | a stretchy bracelet of big round beads in red, orange, yellow and blue, lying flat. |
| `easel` | Chevalet | Easel | 30.00 | peu commun | Coffre à jouets 0.83 %, Fusée 5.1 % | ✓ | a wooden easel holding a painting of a smiling sun. |
| `stickers` | Autocollants | Sticker sheet | 70.00 | peu commun | Boule à bonbons 0.92 %, Coquillage 2.0 % | ✓ | two cute stickers, a yellow star and a pink heart, each with a thick white die-cut border, one corner peeling up, no text. |
| `origami` | Grue en origami | Origami crane | 100.00 | rare | Boule à bonbons 0.83 %, Fusée 2.8 %, Coffre magique 4.5 %, Coffre holo 6.5 % | ✓ | a pink paper origami crane. |
| `yarn` | Pelote de laine | Yarn ball | 600.00 | rare | Coquillage 0.80 %, Coffre étoilé 1.3 %, Coffre magique 1.7 %, Coffre holo 2.5 % | ✓ | a ball of purple yarn with two knitting needles. |
| `vase` | Vase peint | Painted vase | 1500.00 | épique | Fusée 0.70 %, Coffre d'or 1.2 % | ✓ | a hand-painted ceramic vase with blue and yellow flowers. |
| `goldenpalette` | Palette d'or | Golden palette | 11000.00 | légendaire | Coffre magique 0.36 %, Coffre d'or 0.41 %, Coffre holo 0.51 % | ✓ | a golden paint palette with five round paint dots: red, orange, yellow, green and blue. |

### Trésors (`treasure`)

| Objet | Nom | English | Valeur | Rareté | Boîtes (chance) | Image | Description (prompt) |
| --- | --- | --- | ---: | --- | --- | :---: | --- |
| `ruby` | Rubis | Ruby | 1.50 | commun | Départ 3.2 %, Coffre à jouets 1.8 % | ✓ | a red heart-shaped gemstone with a few large clean facets and two small white sparkles, clearly a cut jewel. |
| `geode` | Géode | Geode | 4.00 | commun | Coffre à jouets 1.4 % | ✓ | a geode cut in half with purple crystals inside. |
| `sapphire` | Saphir | Sapphire | 5.00 | commun | Paquet cadeau 3.2 % | ✓ | a round faceted blue gem. |
| `topaz` | Topaze | Topaz | 5.50 | commun | Paquet cadeau 3.1 % | ✓ | a yellow faceted gem. |
| `amethyst` | Améthyste | Amethyst | 6.50 | commun | Boule à bonbons 1.8 % | ✓ | a cluster of purple crystals. |
| `treasuremap` | Carte au trésor | Treasure map | 10.00 | peu commun | Coquillage 4.8 % | ✓ | a rolled-open parchment treasure map with a red X and a dotted path, no writing. |
| `emerald` | Émeraude | Emerald | 20.00 | peu commun | Coffre à jouets 0.92 %, Coquillage 3.5 % | ✓ | a faceted green emerald. |
| `compass` | Boussole | Compass | 45.00 | peu commun | Boule à bonbons 1.0 %, Fusée 4.2 % | ✓ | a brass compass with a red needle, no letters. |
| `goldenkey` | Clé d'or | Golden key | 200.00 | rare | Coffre à jouets 0.52 %, Coquillage 1.3 %, Coffre étoilé 2.3 %, Coffre holo 4.5 % | ✓ | an ornate golden key. |
| `royalcrown` | Couronne royale | Royal crown | 400.00 | rare | Boule à bonbons 0.55 %, Coquillage 0.95 %, Coffre magique 2.1 %, Coffre holo 3.1 % | ✓ | a royal gold crown with red velvet and blue and red gems. |
| `bigdiamond` | Diamant géant | Giant diamond | 2000.00 | épique | Paquet cadeau 0.39 %, Coffre étoilé 0.71 % | ✓ | a big light blue diamond in the classic gem shape, with only a few large simple facets. |
| `rainbowgem` | Gemme arc-en-ciel | Rainbow gem | 2750.00 | épique | Coquillage 0.41 %, Coffre étoilé 0.60 %, Coffre holo 1.1 % | ✓ | a round faceted gemstone with a few large facets, each facet a different soft rainbow color. |
| `holocrystal` | Cristal holographique | Holographic crystal | 6000.00 | légendaire | Fusée 0.34 %, Coffre magique 0.49 %, Coffre holo 0.71 % | ✓ | a large pointed crystal standing upright, with a few large smooth facets shading from pink to blue to purple. |
