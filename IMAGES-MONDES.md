# Images des mondes à générer

Raphaël, le 1er décembre 2026 : chaque monde a besoin de **son fond de jeu** (derrière le plateau) et de **son fond de carte** (derrière le chemin de ses 20 niveaux), avec des éléments de son thème. Il y a 20 mondes, donc 40 images.

## Comment faire

- Avec le script, comme pour les autres images :

    ```bash
    python scripts/art/generate.py --content content/worlds-art.json --workflow scripts/art/workflow_qwen_fast.json --variants 3
    python scripts/art/generate.py --content content/worlds-art.json --pick play-sweets=2
    ```

    Le script remplit le gabarit et range l'image retenue dans `art/worlds/` en WebP. Les prompts ci-dessous sont **exactement** ceux qu'il envoie : on peut aussi les coller à la main dans ComfyUI.

- **Fonds de jeu** : `art/worlds/play-<monde>.webp`, 928 × 1664 (portrait). Le centre reste calme et vide, parce que le plateau le couvre.
- **Fonds de carte** : `art/worlds/map-<monde>.webp`, généré en 768 × 1792, rangé en 720 × 1680 (très haut). Le chemin passe au milieu pour que les boutons des niveaux restent lisibles, et le haut et le bas se fondent pour pouvoir empiler les images.
- Il suffit de déposer le fichier : l'appli le prend toute seule (`uiArtSlots.ts`). Sans fichier, le monde garde le fond commun (`art/ui/bg-play.webp`) et la carte son fond crème.
- À faire de préférence dans l'ordre des mondes : les joueurs voient d'abord Fruits, Bonbons, Océan, Espace…

Négatif commun : `realistic, photorealistic, dark, gritty, scary, blurry subject, deformed, cropped, watermark, signature, text, letters, numbers, logo, brand, busy pattern, sketch, scribble, rough lines, stray marks, messy lines, pencil, hatching, noise, grain, artifacts, jagged edges`

## Les 20 mondes

### 1. Fruits (`fruits`), niveaux 1 à 20

**Fond de jeu**, `art/worlds/play-fruits.webp`

```text
A sunny orchard seen from the ground: rounded cartoon fruit trees heavy with red apples, oranges and lemons framing the left and right edges, a few hanging banana bunches, a soft blue sky with two small fluffy clouds at the top, a grassy meadow with tiny flowers at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-fruits.webp`

```text
A bird's-eye cartoon landscape of a sunny fruit orchard: a winding light sandy path snaking from the bottom to the top through rows of round fruit trees, a little wooden fruit stand, wicker baskets of apples, a small pond, a red barn at the top, strawberry patches and a watermelon field along the edges. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 2. Bonbons (`sweets`), niveaux 21 à 40

**Fond de jeu**, `art/worlds/play-sweets.webp`

```text
A candy land seen from the ground: giant swirl lollipops and candy cane trees framing the left and right edges, pink cotton candy clouds in a pastel sky at the top, gumdrop hills and a chocolate river glimpse at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-sweets.webp`

```text
A bird's-eye cartoon candy land: a winding path of pastel candy tiles snaking from bottom to top, gumdrop hills, giant lollipops, a chocolate river with a wafer bridge, a gingerbread village, cupcake houses and a frosted castle at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 3. Océan (`ocean`), niveaux 41 à 60

**Fond de jeu**, `art/worlds/play-ocean.webp`

```text
An underwater lagoon seen from the sea floor: colorful coral reefs and swaying seaweed framing the left and right edges, light rays from the bright turquoise surface at the top, soft sand with a few shells and bubbles at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-ocean.webp`

```text
A bird's-eye cartoon tropical sea: a winding path of light sandbars and stepping stones snaking from bottom to top through turquoise water, coral reefs, a small lighthouse island, a sunken pirate ship, sea turtles and a whale tail in the deep blue at the edges. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 4. Espace (`space`), niveaux 61 à 80

**Fond de jeu**, `art/worlds/play-space.webp`

```text
Outer space seen from a small moon: a deep blue and purple starry sky with soft nebula clouds, a big ringed planet and a crescent moon near the top corners, a few small glowing stars, a gentle cratered moon surface at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-space.webp`

```text
A bird's-eye cartoon outer space map: a winding glowing star trail snaking from bottom to top between floating planets, a rocket launch pad on a small moon at the bottom, asteroids, a ringed planet, a space station and a swirling nebula at the top, deep blue and purple background with stars. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 5. Jouets (`toys`), niveaux 81 à 100

**Fond de jeu**, `art/worlds/play-toys.webp`

```text
A cozy toy room seen from the floor: tall shelves of colorful toys, building blocks towers and a rocking horse framing the left and right edges, a big window with a soft blue sky at the top, a soft patterned rug at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-toys.webp`

```text
A bird's-eye cartoon toy land on a playroom floor: a winding wooden toy train track snaking from bottom to top, building block towers, a toy town with little houses, a spinning top, a rubber duck in a tub, a toy castle at the top, a soft carpet background. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 6. Animaux (`animals`), niveaux 101 à 120

**Fond de jeu**, `art/worlds/play-animals.webp`

```text
A friendly farm meadow seen from the ground: round cartoon trees and a wooden fence framing the left and right edges, a soft blue sky with fluffy clouds at the top, green grass with tiny daisies at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-animals.webp`

```text
A bird's-eye cartoon animal park: a winding dirt path snaking from bottom to top through green meadows, a red barn, a duck pond, a small forest, wooden fences, a little savanna area with acacia trees and a jungle at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 7. Goûter (`snacks`), niveaux 121 à 140

**Fond de jeu**, `art/worlds/play-snacks.webp`

```text
A sunny picnic park seen from the ground: leafy cartoon trees framing the left and right edges, bunting flags hanging at the top against a soft blue sky, a red and white checkered picnic blanket corner at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-snacks.webp`

```text
A bird's-eye cartoon snack town: a winding path of cookie and waffle tiles snaking from bottom to top, a mix of many different snacks along the sides: a croissant bakery, a giant pizza slice, a big pretzel, a popcorn stand, a sandwich shop, a giant milkshake, juice boxes, a lunchbox, a picnic basket on a blanket, a honey pot and a big cookie hill at the top, with only one small stack of pancakes among them. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 8. Jardin (`garden`), niveaux 141 à 160

**Fond de jeu**, `art/worlds/play-garden.webp`

```text
A blooming flower garden seen from the ground: tall sunflowers, rose bushes and a wooden trellis framing the left and right edges, a soft blue sky with a butterfly at the top, a lawn with tulips and mushrooms at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-garden.webp`

```text
A bird's-eye cartoon flower garden: a winding stepping-stone path snaking from bottom to top through flower beds, a vegetable patch, a greenhouse, a little pond with lily pads, a beehive, a garden shed and a gazebo at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 9. Plage (`beach`), niveaux 161 à 180

**Fond de jeu**, `art/worlds/play-beach.webp`

```text
A tropical beach seen from the sand: leaning palm trees framing the left and right edges, a bright blue sky with a small cloud and a calm turquoise sea line at the top, golden sand with a few shells and a starfish at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-beach.webp`

```text
A bird's-eye cartoon tropical beach: a winding boardwalk path snaking from bottom to top along the shore, colorful beach umbrellas, sandcastles, a surf shack, palm trees, a small pier with a sailboat and a little lighthouse at the top, turquoise water along one side. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 10. Hiver (`winter`), niveaux 181 à 200

**Fond de jeu**, `art/worlds/play-winter.webp`

```text
A snowy winter forest seen from the ground: snow-covered pine trees framing the left and right edges, a pale blue sky with gentle falling snowflakes at the top, soft snow drifts with a small snowman at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-winter.webp`

```text
A bird's-eye cartoon winter land: a winding snowy path snaking from bottom to top, snow-covered pine forests, a frozen lake with skaters' marks, a little log cabin with smoke from the chimney, a sled hill and an ice palace at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 11. École (`school`), niveaux 201 à 220

**Fond de jeu**, `art/worlds/play-school.webp`

```text
A bright classroom seen from a desk: tall bookshelves and a globe framing the left and right edges, a big window with a soft blue sky and a green chalkboard edge at the top, a wooden desk surface with pencils at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-school.webp`

```text
A bird's-eye cartoon school campus: a winding path snaking from bottom to top, a red brick school building with a clock tower, a playground with a slide, a library, a science garden, a school bus and a big observatory dome at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 12. Musique (`music`), niveaux 221 à 240

**Fond de jeu**, `art/worlds/play-music.webp`

```text
A festive concert stage seen from the front: red velvet curtains framing the left and right edges, warm spotlights and floating music notes at the top, a polished wooden stage floor at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-music.webp`

```text
A bird's-eye cartoon music land: a winding path shaped like piano keys snaking from bottom to top, a bandstand, a drum-shaped house, a guitar-shaped lake, floating music notes, an outdoor concert stage and an opera house at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 13. Sport (`sport`), niveaux 241 à 260

**Fond de jeu**, `art/worlds/play-sport.webp`

```text
A sunny sports stadium seen from the field: colorful stadium stands with flags framing the left and right edges, a bright blue sky with floodlights at the top, green grass with white field lines at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-sport.webp`

```text
A bird's-eye cartoon sports park: a winding running track path snaking from bottom to top, a football pitch, a basketball court, a tennis court, a skate park, a swimming pool and a big stadium with a podium at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 14. Peluches (`plush`), niveaux 261 à 280

**Fond de jeu**, `art/worlds/play-plush.webp`

```text
A soft cozy bedroom seen from a bed: plush pillows and a stitched curtain framing the left and right edges, a night-blue window with soft glowing stars at the top, a quilted patchwork blanket at the bottom, everything soft and fluffy with visible stitches. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-plush.webp`

```text
A bird's-eye cartoon plush land made of fabric: a winding stitched ribbon path snaking from bottom to top across patchwork hills, button flowers, yarn-ball trees, a pillow fort, a toy chest house and a cloud of cotton at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 15. Dinosaures (`dinos`), niveaux 281 à 300

**Fond de jeu**, `art/worlds/play-dinos.webp`

```text
A prehistoric jungle seen from the ground: giant ferns and palm-like cycads framing the left and right edges, a warm sky with a distant smoking volcano at the top, mossy rocks and a big footprint in the mud at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-dinos.webp`

```text
A bird's-eye cartoon prehistoric valley: a winding dirt path with dinosaur footprints snaking from bottom to top, giant ferns, a lake, a nest with eggs, a fossil dig site, a waterfall and a smoking volcano at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 16. Véhicules (`vehicles`), niveaux 301 à 320

**Fond de jeu**, `art/worlds/play-vehicles.webp`

```text
A cheerful little town street seen from the sidewalk: colorful toy-like houses and a traffic light framing the left and right edges, a soft blue sky with a small hot air balloon at the top, a grey road with white stripes at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-vehicles.webp`

```text
A bird's-eye cartoon toy city: a winding road snaking from bottom to top, a gas station, a fire station, a train station with rails, a harbor with boats, a small airport with a runway and a hot air balloon field at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 17. Cuisine (`kitchen`), niveaux 321 à 340

**Fond de jeu**, `art/worlds/play-kitchen.webp`

```text
A warm cozy kitchen seen from the counter: wooden shelves with jars and copper pots framing the left and right edges, a window with a soft blue sky and hanging herbs at the top, a checkered counter top at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-kitchen.webp`

```text
A bird's-eye cartoon kitchen land: a winding path of checkered tiles snaking from bottom to top across a giant kitchen table, cutting boards, bowls of dough, a cupcake tray, a teapot tower, a big oven and a chef's market at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 18. Arts plastiques (`crafts`), niveaux 341 à 360

**Fond de jeu**, `art/worlds/play-crafts.webp`

```text
A bright art studio seen from a table: easels with colorful paintings and paint pots framing the left and right edges, a skylight with a soft blue sky and paper garlands at the top, a table with colorful paint splashes at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-crafts.webp`

```text
A bird's-eye cartoon art land: a winding rainbow paint-stroke path snaking from bottom to top, paint pot lakes, crayon trees, paper origami houses, a clay village, yarn hills and a giant easel at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 19. Contes et magie (`magic`), niveaux 361 à 380

**Fond de jeu**, `art/worlds/play-magic.webp`

```text
An enchanted fairy forest seen from the ground: twisted magical trees with glowing lanterns framing the left and right edges, a twilight purple and pink sky with sparkles and a distant fairy-tale castle at the top, glowing mushrooms and flowers at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-magic.webp`

```text
A bird's-eye cartoon fairy-tale kingdom: a winding sparkling path snaking from bottom to top, an enchanted forest, a wizard tower, a fairy village of mushroom houses, a rainbow bridge over a river and a pink fairy-tale castle at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

### 20. Trésors (`treasure`), niveaux 381 à 400

**Fond de jeu**, `art/worlds/play-treasure.webp`

```text
A treasure cave seen from inside: glittering crystal clusters and gold coin piles framing the left and right edges, warm golden light from an opening at the top, a cave floor with a few scattered gems at the bottom. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no stray marks, no scribbles, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no watermark. Vertical mobile game background, soft and slightly blurred with a gentle depth of field and lower contrast, so that game pieces stay readable on top of it; the center of the image calm and empty, nothing important near the edges, no characters.
```

**Fond de carte**, `art/worlds/map-treasure.webp`

```text
A bird's-eye cartoon treasure island map: a winding dotted trail snaking from bottom to top, a pirate ship at the shore, palm trees, a skull-shaped rock, a jungle, a waterfall, a crystal cave and a big X with a treasure chest at the top. Premium polished casual mobile game art, the finish of the world map of a top-grossing match-3 game, stylized 3D cartoon seen from high above at a slight angle, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm sunlight from the top left, perfectly crisp clean edges, vector-clean finish, no sketch lines, no texture noise, no grain. Generic design, no brand. No text, no letters, no numbers, no logos, no signs, no watermark, no characters, no people. Tall vertical image; the path is wide, calm and light-colored, running mostly through the middle third, so that round level buttons can sit on top of it and stay readable; landmarks and decorations along the left and right edges; the top and bottom edges blend softly into plain matching ground so several images can be stacked.
```

## Les icônes des mondes

Raphaël, le 4 décembre 2026 : refaire les icônes des mondes. C'est le médaillon d'un monde, dans le lobby (44 px, à côté du nom du monde) et en tête de chaque monde sur la carte (54 px). Les anciennes étaient les badges des séries de la collection (`content/future-art.json`) : des anneaux de pâte à modeler de toutes les couleurs, en trois quarts, avec des trous dans le détourage.

Les nouvelles ont toutes le même médaillon, pour aller ensemble : **un anneau doré** (le look « Royaume doré » du jeu), un disque d'une couleur propre au monde, et **un seul emblème, gros et simple**, vu de face, qui reste lisible à 44 px. Même finition brillante que les fonds des mondes.

- Le fichier est `content/world-icons-art.json`. L'image retenue remplace l'ancienne au même chemin, `art/future/badge-<monde>.webp` : rien à changer dans le code.

    ```bash
    python scripts/art/generate.py --content content/world-icons-art.json --workflow scripts/art/workflow_qwen_fast.json --variants 3
    python scripts/art/generate.py --content content/world-icons-art.json --pick badge-fruits=2
    ```

- Le fond à détourer est vert, ou magenta quand le monde a du vert (Fruits, Jardin, Plage, Sport, Dinosaures, Véhicules, Arts plastiques).
- Les entrées sont marquées « redo » : le script les refait même si l'ancien badge existe ; `--pick` retire la marque.

Négatif commun : `text, letters, numbers, logo, brand, watermark, signature, banner, ribbon, wings, gems on the rim, multicolored rim, several rings, background scenery, shadow, glow, halo, cropped, blurry, deformed, scary, creepy, realistic, photorealistic, gradient background, vignette, spotlight, thin details, clutter, transparent glass`

### 1. Fruits (`fruits`)

`art/future/badge-fruits.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a warm ivory disc, the emblem is a shiny red apple with one green leaf, a half orange showing its juicy slices tucked behind it. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 2. Bonbons (`sweets`)

`art/future/badge-sweets.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a pastel pink disc, the emblem is a big swirl lollipop in pink, white and yellow on a white stick, with a small wrapped candy at its foot. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 3. Océan (`ocean`)

`art/future/badge-ocean.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a deep ocean blue disc, the emblem is a friendly light blue dolphin leaping over a small curling white-capped wave. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 4. Espace (`space`)

`art/future/badge-space.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a deep navy blue disc with a few tiny white star dots, the emblem is a red and white cartoon rocket flying upward, a small orange ringed planet behind it. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 5. Jouets (`toys`)

`art/future/badge-toys.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a cherry red disc, the emblem is a bright yellow rubber duck with an orange beak, a few colorful toy building bricks at its feet. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 6. Animaux (`animals`)

`art/future/badge-animals.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a soft lavender disc, the emblem is the head of a cute cartoon fox, orange and white, with big friendly eyes and pointed ears. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 7. Goûter (`snacks`)

`art/future/badge-snacks.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a sunny yellow disc, the emblem is a red and white striped popcorn bucket overflowing with fluffy popcorn. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 8. Jardin (`garden`)

`art/future/badge-garden.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a soft sky blue disc, the emblem is a big sunflower with a brown center and two green leaves, a small red ladybug on one leaf. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 9. Plage (`beach`)

`art/future/badge-beach.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a bright turquoise sea blue disc, the emblem is a golden sand castle with three round towers and a small red flag, a pink seashell at its foot. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 10. Hiver (`winter`)

`art/future/badge-winter.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On an icy pale blue disc, the emblem is a round cartoon snowman with a red scarf, a red beanie and a carrot nose, a few snowflakes around it. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 11. École (`school`)

`art/future/badge-school.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a bright sky blue disc, the emblem is a big yellow pencil with a pink eraser, set diagonally over an open notebook. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 12. Musique (`music`)

`art/future/badge-music.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a rich purple disc, the emblem is a red toy drum with a white top and gold trim, two wooden drumsticks crossed above it. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 13. Sport (`sport`)

`art/future/badge-sport.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a fresh grass green disc, the emblem is a classic black and white football, slightly tilted, with a small motion swoosh. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 14. Peluches (`plush`)

`art/future/badge-plush.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a soft peach pink disc, the emblem is the head of a cuddly brown teddy bear with round ears, a light muzzle and a small stitched heart patch. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 15. Dinosaures (`dinos`)

`art/future/badge-dinos.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a warm sandy orange disc, the emblem is a cute green baby triceratops with three small horns, standing beside a cracked spotted dinosaur egg. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 16. Véhicules (`vehicles`)

`art/future/badge-vehicles.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a pale mint disc, the emblem is a hot air balloon with bold red, yellow and blue stripes and a small wicker basket. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 17. Cuisine (`kitchen`)

`art/future/badge-kitchen.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a warm tomato orange disc, the emblem is a tall white chef's hat over a wooden rolling pin. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 18. Arts plastiques (`crafts`)

`art/future/badge-crafts.webp`, fond magenta

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a sunny yellow disc, the emblem is an artist's wooden palette with bright paint blobs in red, blue, green and purple, and a paintbrush across it. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright magenta (#FF00FF) background, no gradient, no vignette, no spotlight, no shadow, no glow, no magenta on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 19. Contes et magie (`magic`)

`art/future/badge-magic.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a deep violet disc, the emblem is a magic wand with a big bright yellow star tip and a few small white sparkles around it. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```

### 20. Trésors (`treasure`)

`art/future/badge-treasure.webp`, fond vert

```text
A round medallion icon for one world of a cheerful mobile puzzle game: On a royal blue disc, the emblem is an open wooden treasure chest with gold bands, overflowing with gold coins and red, blue and purple gems. The medallion: a thick polished gold rim with a soft rounded bevel and one small shine, the same simple smooth gold ring all around, no gems, no ribbons, no wings, no banner; inside it a smooth glossy disc in that one color, slightly lighter in the middle; the emblem big and bold, sitting in the middle of the disc and filling about 70% of it, its top slightly overlapping the inner edge of the rim. Premium polished casual mobile game art, the finish of a top-grossing match-3 game, stylized 3D cartoon, glossy rounded shapes, smooth soft gradients, rich saturated colors, warm light from the top left, perfectly crisp clean edges, simple bold shapes that stay readable at a very small size, no thin details, no clutter. Front view, perfectly round, centered, the whole medallion inside the frame filling about 85% of it, opaque (nothing see-through), on a perfectly flat uniform bright chroma green (#00FF00) background, no gradient, no vignette, no spotlight, no shadow, no glow, no green on the medallion. Generic design, not any real product, character or brand. No text, no letters, no numbers, no logos, no watermark.
```
