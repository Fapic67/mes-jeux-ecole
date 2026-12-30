# Until Dark (`grotte/`) : consignes pour Nano Banana

Étape 1 : coller les 4 prompts de style, **chacun dans une nouvelle conversation**, et comparer les 4 planches.
Étape 2 : garder la planche préférée, la joindre comme référence aux planches de production.

## Étape 1 : planches de style

Même contenu partout, seule la dernière partie change. Coller le bloc commun, puis UN style.

### Bloc commun

```
Create one 16:9 landscape STYLE SHEET for a cooperative cave-survival board game app. Flat 2D game art only: no 3D render, no isometric view, no perspective on the tiles. Mood: a gloomy, bluish cavern, cold wet rock, deep black shadows, with small warm amber headlamps as the only warm light. Tense, but not gory.

Neat grid on a plain very dark blue background (#04090f), wide empty gaps, nothing overlapping, nothing touching the edges.

TOP ROW, 5 square cave tiles seen STRICTLY from directly above, like a map (same size, same light, rounded corners):
1. crossroads: pale walkable stone path opening in the middle of all 4 sides
2. T junction whose path opens at the top, left and right; solid rock at the bottom
3. straight tunnel from top to bottom, with a dark blue water pool in the centre
4. bend from top to right, with toxic green mist
5. dead end opening at the top, red-stained floor with claw marks
On every tile the path is much lighter than the rock, and each opening is centred on its side and one third of the side wide.

MIDDLE ROW, the same caver 3 times, full body, three-quarter front view, feet visible: standing calmly / swinging a small pickaxe / lying unconscious on the ground. Yellow helmet with a lit headlamp, blue-grey suit, rope and backpack. Then one cave creature, full body: tall, thin, pale, eyeless, long arms, half hidden in shadow.

BOTTOM ROW, 3 head-and-shoulders portraits: a diver with a mask on the forehead, a medic with a white cross on the helmet, an engineer holding a stick of dynamite.

No text, no letters, no numbers, no logo, no icons, no frames around the characters. Original designs: do not copy any existing game.

STYLE:
```

### Style A, gravure à l'encre
```
hand-inked engraving: fine cross-hatching, thick confident black outlines, almost monochrome slate blue, flat amber only where lamplight falls. Like an old expedition journal.
```

### Style B, gouache sombre
```
moody gouache painting: visible matte brush strokes, simplified shapes, soft edges, layered teal and indigo, warm amber rim light on the figures. Like a premium illustrated board game.
```

### Style C, bande dessinée en aplats
```
modern graphic novel: bold black shadow shapes, two or three flat colours per surface, crisp silhouettes, very high contrast, no gradients. Readable at thumbnail size.
```

### Style D, papier découpé
```
layered cut-paper art: stacked sheets of dark blue paper, clean cut edges, small soft shadows between layers, subtle paper grain, the lamplight as a glowing amber paper layer.
```

## Étape 2 : planches de production

Joindre la planche de style choisie. Début commun de chaque prompt :

```
Use the attached image as the exact style reference: same line, same palette, same light. Flat 2D only, no text, no numbers, no frames. Solid plain white background, wide empty gaps, nothing touching or overlapping. Original designs.
```

### T1, formes de tuiles
```
5 square cave tiles in one row, seen strictly from directly above, identical size, square corners, the art filling each square to its edges. Each path opening is centred on its side and is exactly 40% of the side wide, so that tiles join when placed side by side. Neutral blue-grey rock with nothing special on it. Openings: 1) all four sides 2) top, left and right 3) top and bottom 4) top and right 5) top only.
```
Refaire T1 en ajoutant une seule de ces phrases par danger (les icônes restent dessinées par l'appli, ne pas en demander) :

| Tuile | Phrase à ajouter |
|---|---|
| flood | `The path floor holds a shallow dark blue pool in the centre.` |
| gas | `Thin green vapour leaks from cracks in the path.` |
| cave | `The path is dry brown stone with long cracks and loose rubble.` |
| horror | `The path is stained dark red, with claw marks and old bones.` |
| rough | `The path is covered with sharp violet-grey rocks.` |
| squeeze | `The path narrows to a very thin crack in the middle.` |
| ledge | `A black chasm cuts straight across the path.` |
| slide | `The path is a smooth wet slope going down towards the top.` |
| exit | `Bright daylight falls from above on the path.` |

### P1 et P2, personnages (une image par personnage, 3 poses)
```
One caver, full body, three poses in one row, same height, feet visible, no ground shadow: standing calmly / doing the action / lying unconscious on their side. Character: …
```
- plongeur : `diver, yellow helmet, mask and air hose; action: diving down`
- éclaireur : `scout, violet helmet, light and quick; action: running`
- géologue : `geologist, sand-coloured helmet, round glasses; action: examining a rock with a hammer`
- ingénieur : `engineer, blue helmet, dynamite on the belt; action: lighting a fuse`
- grimpeur : `climber, pink helmet, coiled rope; action: throwing a rope`
- médecin : `medic, white helmet with a cross; action: opening a first aid kit`
- garde du corps : `bodyguard, red helmet, broad shoulders; action: pushing back with both arms`
- leader : `team leader, green helmet, walkie-talkie; action: pointing forward`

### P3, portraits
```
Square head-and-shoulders portrait of the same character, facing three-quarters, helmet lamp lit, dark blue cave background filling the whole square.
```

### H1, l'horreur
```
One cave creature, full body, tall, thin, pale, eyeless, long arms, crouching forward, feet visible, no ground shadow.
```

## Noms dans l'appli

`grotte/art/<clé>.webp` + une ligne dans `grotte/art/art.json` (`{"v":2,"files":{"pawn-medecin":"pawn-medecin.webp"}}`).
Clés : `tile-<type>-<X|T|I|L|U>` (types : plain, start, flood, gas, cave, horror, squeeze, ledge, slide, rough, exit), `full-<id>` (plan italien, fiche), `portrait-<id>` (carré, vignettes), `pawn-<id>`, `pawn-<id>-act`, `pawn-<id>-down`, `pawn-horror`. Une clé absente garde le dessin provisoire.

## Personnage en 2 images : plan italien, puis portrait

Image 1, dans une nouvelle conversation :

```
Vertical 3:4 character illustration for a cave-survival board game. Italian shot: framed from mid-calf to just above the helmet, the feet are out of frame. One single character, three-quarter front view, standing, looking slightly off camera.

CHARACTER: a cave diver, about 35, lean and calm. Scratched yellow helmet with a lit headlamp, diving mask pushed up on the forehead, dark blue-grey wetsuit with worn yellow bands, breathing hose over one shoulder, small air tank on the back, one hand resting on a coiled rope at the belt.

SETTING: gloomy bluish cavern, wet rock, deep black shadows, thin mist, kept simple and darker than the character. Light: cold blue from behind outlining the silhouette, warm amber from the headlamp.

STYLE: flat 2D illustration, moody gouache with visible matte brush strokes, simplified shapes, crisp readable silhouette. Not a 3D render, not a photo.

No text, no letters, no numbers, no logo, no frame. Original character design.
```

Image 2, dans la même conversation (ou en joignant l'image 1) :

```
Now a square 1:1 portrait of exactly the same character: same face, same helmet, same mask, same outfit, same colours, same painting style. Framed head and shoulders, face large and centred, three-quarter view, eyes visible, helmet fully inside the image. Same bluish cavern, blurred and very dark, filling the whole square. Warm headlamp light on the face, cold blue rim light behind. No text, no numbers, no logo, no frame.
```

Pour une autre classe, ne remplacer que le paragraphe CHARACTER.

### Les 7 autres classes (style validé : l'image du plongeur, `grotte/art/full-plongeur.webp`)

Dans la conversation du plongeur, ou en joignant son image. Un message par personnage :

```
Same illustration style, same framing, same cavern, same light and same line as the diver image, but a completely new person. Vertical 3:4, framed from mid-calf to just above the helmet, feet out of frame, some empty space above the helmet and on both sides. Flat 2D, no text, no logo, no frame. CHARACTER: …
```

- éclaireur : `a cave scout, woman about 25, slim and quick, short dark hair. Violet helmet with a lit headlamp, light dark-grey caving suit with worn violet bands, fingerless gloves, compass in one hand, body turned as if about to move, alert eyes.`
- géologue : `a geologist, man about 60, short grey beard, round glasses. Sand-coloured helmet with a lit headlamp, brown-grey caving suit with worn sand bands, rock hammer in one hand, a small crystal in the other, curious look.`
- ingénieur : `a demolition engineer, woman about 45, sturdy, hair tied back. Blue helmet with a lit headlamp, dark caving suit with worn blue bands, protective goggles around the neck, three red sticks of dynamite on the belt, coil of fuse wire in one hand, focused look.`
- grimpeur : `a climber, man about 30, athletic, dark skin, short dreadlocks under the helmet. Pink-magenta helmet with a lit headlamp, dark caving suit with worn magenta bands, climbing harness, carabiners and ice axe, coiled rope across the chest, confident half-smile.`
- médecin : `an expedition medic, woman about 40, East Asian, calm and kind. White helmet with a small red cross and a lit headlamp, dark caving suit with worn white bands, first aid bag across the shoulder, a roll of bandage in one hand.`
- garde du corps : `a bodyguard, man about 45, very broad shoulders, shaved head, scar on one cheek. Red helmet with a lit headlamp, reinforced dark caving suit with worn red bands, thick shoulder and forearm pads, heavy metal bar in one hand, protective stance, stern look.`
- leader : `an expedition leader, woman about 55, silver hair tied back, weathered face. Green helmet with a lit headlamp, dark caving suit with worn green bands, walkie-talkie in one hand, folded map in the belt, upright posture, determined look.`

## Personnage détouré, animé par-dessus sa carte (demande de l'utilisateur, essai avec le géologue)

Nano Banana ne livre pas de vraie transparence : fond magenta uni, retiré ensuite par nous. Trois messages dans la même conversation, avec l'image du plongeur jointe au premier. Pour le grimpeur (casque rose), remplacer le magenta par un vert pur (#00FF00).

1. Personnage :
```
Use the attached image as the exact style reference (same line, same brushwork, same palette, same light), but draw a completely new person.

Vertical 2:3 image. One single character, FULL BODY from helmet to boots, three-quarter front view, standing in a relaxed pose, both arms slightly away from the body. The whole figure is visible, nothing cropped, with empty margin on all four sides.

CHARACTER: a geologist, man about 60, short grey beard, round glasses, curious look. Sand-coloured helmet with a lit headlamp, brown-grey caving suit with worn sand-coloured bands, sturdy boots, rock hammer in one hand, a small pale crystal in the other.

CUT-OUT: the character is isolated on a perfectly flat, uniform pure magenta background (#FF00FF), ready for an alpha mask. Crisp, clean, closed outline. No scenery, no ground, no shadow on the background, no mist, no glow, no light beam from the headlamp, no gradient. No magenta or pink anywhere on the character, and no magenta reflections. The gaps between arms and body show the same flat magenta.

Flat 2D illustration, not a 3D render, not a photo. No text, no logo, no frame. Original character design.
```
2. Masque alpha :
```
Now the alpha mask of exactly this image: same size, same framing, same position, same silhouette. The character is a solid pure white shape, everything else is solid pure black, including the gaps between arms and body. No grey, no shading, no inner details, no outline.
```
3. Décor vide de la carte :
```
Now the empty background for his card, vertical 3:4, same illustration style: a gloomy bluish cavern with layered brown-grey rock strata and a few pale crystals in the walls, wet floor, thin mist, very dark edges, a slightly lighter empty area in the centre where the character will stand. No person, no equipment, no text, no logo, no frame.
```

## Style choisi par l'utilisateur : peint à la main, façon série « Arcane » (League of Legends)

Remplace le style gouache. **Ne plus joindre l'image du plongeur** (ancien style) ; la première image réussie dans ce style devient la référence. Bloc STYLE à mettre dans chaque prompt :

```
STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render.
```
Personnage original : ne représenter aucun personnage de la série. Fond magenta, masque et décor : comme pour le géologue détouré ci-dessus.

### Prompt court, une fois le géologue joint comme référence
```
Use the attached image as the exact style reference: same hand-painted brush strokes, same light, same line, same proportions, same scale and same framing. Draw a completely new person.
Vertical 2:3, one single character, FULL BODY from helmet to boots, three-quarter front view facing right, nothing cropped, empty margin on all four sides.
CUT-OUT: perfectly flat, uniform pure magenta background (#FF00FF). Crisp closed silhouette. No scenery, no ground, no shadow, no mist, no light beam, no glow. No magenta or pink on the character. No text, no logo, no frame.
CHARACTER: …
```
Le masque alpha n'est plus nécessaire. Ensuite : décor 3:4 et portrait 1:1, comme pour le géologue.

## Tuile de base isométrique (remplace T1, vue de dessus)

Joindre 2 images : `outils/gabarit-tuile-iso.png` et le géologue. Une seule dalle au sol nu sert à toutes les tuiles : les parois (côtés fermés) et les dangers se posent par-dessus.
```
Two images are attached. Image 1 is the GEOMETRY TEMPLATE: an isometric slab on a magenta background. Image 2 is the STYLE REFERENCE only: copy its hand-painted brush strokes, light and line, not the person.

Paint over the slab of image 1. Keep its exact silhouette, size, position, angle, straight edges and canvas size: 2:1 isometric diamond on top, thin vertical sides below.

SUBJECT: the base floor tile of a cave board game. Top face: worn cave floor of blue-grey stone, flat and walkable, with irregular slabs, fine cracks, a few small pebbles and a slight damp sheen, a little lighter towards the centre. Two visible sides: rough broken rock strata, darker, fading to near black at the bottom.

SEAMLESS: many copies will be placed edge to edge, so the floor continues evenly right up to all four edges. No border, no rim, no frame, no path, no large unique detail, nothing sticking up or outside the silhouette.

LIGHT: soft cold teal-blue light from the upper left, even over the whole top face. No lamp, no glow, no cast shadow.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), no shadow, no mist, no gradient. No magenta or pink on the tile. 2D digital painting, not a 3D render. No text, no character, no logo.
```

Tuile de base faite (`python3 outils/tuile_iso.py image.jpg`, écrit `floor-plain`, `side-l`, `side-r`).

## Parois rocheuses isométriques (côtés fermés)

Joindre `outils/gabarit-parois-iso.png` puis la tuile de base. Paroi haute = bord haut gauche, muret = bord bas gauche ; l'appli les retourne en miroir pour les deux autres bords.
```
Two images are attached. Image 1 is the GEOMETRY TEMPLATE: two separate isometric blocks on a magenta background, a tall wall (upper left) and a low wall (lower right). Image 2 is the finished floor tile of the same game: match its hand-painted style, colours, light and level of detail exactly.

Turn the two grey blocks of image 1 into cave rock. Keep both at exactly the same place, same size, same angle and same canvas size, clearly separated.

TALL BLOCK: a natural cave wall of rugged blue-grey rock, layered strata, deep cracks, a few ledges. Its base and both ends stay straight, exactly on the template, so copies can be joined end to end. Only the top edge becomes uneven and jagged, going a little above or below the template.

LOW BLOCK: a low ridge of broken rock and boulders of the same stone, with an uneven top. Its base and both ends stay straight, exactly on the template.

LIGHT: soft cold teal-blue light from the upper left, tops slightly lighter, faces darker towards the base. No lamp, no glow, no cast shadow.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF) everywhere around and between the two blocks. No floor, no mist, no gradient. No magenta or pink on the rock. No bricks, no man-made wall. 2D digital painting, not a 3D render. No text, no character, no logo.
```

## Personnages : règles en vigueur (à la demande de l'utilisateur, remplacent les descriptions plus haut)

- Tous ne portent pas de casque. Une seule image par personnage : en pied, fond magenta, géologue joint comme référence de style. **Pas de décor à générer** (celui du géologue sert à tous) ; le portrait est recadré dans l'image.
- Cheffe : jolie brune à queue de cheval, tenue militaire, sans casque.
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Create a completely new person, not this one.

Vertical 2:3, one single character, FULL BODY from the top of the head to the boots, three-quarter front view facing right, nothing cropped, empty margin on all four sides.

CHARACTER: the expedition leader, a beautiful woman of about 35, long dark brown hair in a high ponytail with a few loose strands, brown eyes, calm and determined look, small scar through one eyebrow. NO helmet, no hat, bare head. Military field outfit, worn and practical: olive-green combat jacket with rolled-up sleeves over a dark t-shirt, tactical vest with pouches, fingerless gloves, belt, cargo trousers with knee pads, muddy combat boots. A small lit flashlight clipped to the left shoulder strap of the vest, warm amber light. Walkie-talkie in one hand, the other hand relaxed at her side. No weapon, no flag, no badge, no insignia.

POSE: standing upright, confident, weight on both feet, both arms slightly away from the body, the ponytail clearly visible behind the head.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original character, not anyone from the series.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), no floor, no shadow, no mist, no gradient. No magenta or pink on the character, no light halo around her. No text, no logo.
```

- Éclaireuse : jolie jeune femme, accroupie, casquette à l'envers, tenue noire (à l'intégration : personnage accroupi, réduire sa taille sur la fiche et le plateau).
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Create a completely new person, not this one.

Square 1:1, one single character, FULL BODY, three-quarter front view facing right, nothing cropped, empty margin on all four sides.

CHARACTER: the scout of a cave expedition, a pretty young woman of about 25, slim and athletic, short dark hair with a few strands falling on her face, lively alert eyes, slight smirk. Black baseball cap worn BACKWARDS, no helmet. All-black practical caving outfit: fitted black jacket zipped up, black cargo trousers, black knee pads, black climbing shoes, fingerless gloves, slim black backpack. Small worn violet details only: straps, laces, one armband. A small lit headlamp on an elastic strap over the cap, warm amber light. A compass in one hand.

POSE: crouching low and ready to spring, one knee almost touching the ground, one hand resting on the ground with fingertips, the other holding the compass, head up, looking ahead to the right. Both feet clearly visible.

IMPORTANT: the black clothes must stay readable on a dark background: visible folds, cool teal-blue rim light along the edges, dark grey highlights, never a flat black shape.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original character, not anyone from the series.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), no floor, no shadow, no mist, no gradient. No magenta or pink on the character, no glow around the lamp. No text, no logo.
```

- Garde du corps : homme fort, 30 ans, beau gosse, tenue de mercenaire, fusil à pompe à la main, fusil à lunette en bandoulière dans le dos, couteau dans un étui de cuisse.
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Create a completely new person, not this one.

Vertical 2:3, one single character, FULL BODY from the top of the head to the boots, three-quarter front view facing right, nothing cropped, empty margin on all four sides, including around the rifle barrel.

CHARACTER: the bodyguard of a cave expedition, a handsome, powerfully built man of about 30, broad shoulders, strong arms, square jaw, short stubble, short dark tousled hair, intense calm look. NO helmet, bare head. Worn mercenary outfit: dark charcoal combat shirt with rolled-up sleeves, plate carrier vest with pouches, shoulder pad on one side, fingerless gloves, wide belt, dark cargo trousers, knee pads, heavy scuffed boots. Small worn red details only: a red scarf around the neck and one red armband. A small lit flashlight clipped to the left shoulder strap of the vest, warm amber light.

EQUIPMENT: a pump-action shotgun held in both hands, low across the body, barrel pointing down and to the right, finger off the trigger. A scoped rifle slung diagonally across his back, its strap crossing the chest, barrel and scope clearly visible above one shoulder. A combat knife in a sheath strapped to the thigh.

POSE: standing guard, feet apart, solid and protective, looking ahead to the right. Hands and weapons clearly drawn, correct anatomy, each weapon complete and separate from the other.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; cool rim light so the dark clothes stay readable; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original character, not anyone from a series, film or game.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), also visible in the gaps between arms, weapons and body. No floor, no shadow, no mist, no gradient. No magenta or pink on the character, no glow around the lamp. No blood, no flag, no insignia, no text, no logo.
```

- Médecin : femme, cheveux bruns en petite queue de cheval, lunettes rondes en écaille, tenue de secouriste blanche et rouge, renforts en métal aux tibias et aux coudes, casque à croix rouge avec une lampe de chaque côté (deux halos à prévoir à l'intégration). Joindre une référence de style (image 1) et une référence de visage (image 2, fournie par l'utilisateur, jamais versée au dépôt).
```
Two images are attached. Image 1 is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish, not the person. Image 2 is the FACE REFERENCE only: the new character must clearly resemble this woman, translated into the painted style of image 1. Ignore her clothes, the room, the pose and the orange light of image 2.

Vertical 2:3, one single character, FULL BODY from the top of the helmet to the boots, three-quarter front view facing right, nothing cropped, empty margin on all four sides.

CHARACTER: the medic of a cave expedition, an adult woman. Keep from image 2: the face shape, the dark brown eyes, the eyebrows, the nose and mouth, the dark brown hair parted in the middle, tied in a SMALL SHORT PONYTAIL clearly visible behind the neck under the helmet, with a few loose strands, and the round tortoiseshell glasses with thin gold temples. Natural skin tone, calm, focused and kind look.

OUTFIT: white and red rescue suit, practical and worn: white jacket with red shoulders and red bands, white trousers with red side panels, red belt with pouches, fingerless gloves, sturdy boots. Scratched metal guards strapped on both elbows and both shins. White caving helmet with a red cross on the front and TWO lit flashlights, one mounted on each side of the helmet, warm amber light. Red first aid bag worn across the shoulder, a roll of bandage in one hand.

POSE: standing, steady and reassuring, one hand on the first aid bag, the other holding the bandage, both arms slightly away from the body, face clearly visible under the helmet.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment, white cloth slightly dirty and never pure flat white. A finished 2D digital painting, not a photo, not a smooth plastic 3D render.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), no floor, no shadow, no mist, no gradient. No magenta or pink on the character, no magenta reflection on the white cloth or in the glasses, no glow around the lamps. No text, no logo.
```

- Ingénieur : homme, blond, un peu décoiffé, malicieux, il rit et lance un bâton de dynamite qui tourne en l'air (dynamite bien séparée de la main : elle sera découpée à part et tournera vraiment dans l'appli).
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Create a completely new person, not this one.

Vertical 2:3, one single character, FULL BODY from the top of the hair to the boots, three-quarter front view facing right, nothing cropped, wide empty margin on all four sides, especially above the raised hand.

CHARACTER: the demolition engineer of a cave expedition, a man of about 30, lean and nimble, messy tousled blond hair sticking out in places, light stubble, bright mischievous eyes, laughing out loud with an open mouth and raised eyebrows. NO helmet, bare head, scratched blasting goggles pushed up in his hair. Worn practical outfit: dark blue-grey work jacket with rolled-up sleeves and scorch marks, small worn blue details (scarf, straps, one armband), leather tool harness with pouches, wire cutters, a coil of fuse wire at the belt, three red dynamite sticks in a belt holder, fingerless gloves, sturdy trousers with knee pads, scuffed boots. A small lit flashlight clipped to the left shoulder strap, warm amber light.

ACTION: he has just tossed ONE single red stick of dynamite into the air and is ready to catch it. His right hand is raised at face height to the right of the body, palm up, fingers open and EMPTY. The dynamite stick floats above that hand, tilted at 45 degrees, complete and sharp, with a short UNLIT fuse. There is a wide clear gap of plain background between the hand and the stick, the stick touches nothing. No motion lines, no blur, no sparks, no smoke, no flame. The other hand rests on his hip.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; cool rim light so the dark clothes stay readable; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original character, not anyone from a series, film or game.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), also visible between the hand and the dynamite. No floor, no shadow, no mist, no gradient. No magenta or pink on the character, no glow around the lamp. No text, no logo.
```

- Plongeur : combinaison baissée à la taille, torse nu musclé, cheveux mouillés plaqués, yeux bleus, il tient une bouteille de plongée. Pas de casque, lampe de plongée sur la sangle.
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Create a completely new person, not this one.

Vertical 2:3, one single character, FULL BODY from the top of the hair to the boots, three-quarter front view facing right, nothing cropped, empty margin on all four sides.

CHARACTER: the diver of a cave expedition, an adult man of about 35, athletic and muscular swimmer's build, broad shoulders, light stubble, striking blue eyes, calm confident look. Dark hair, wet and slicked back flat against the head. NO helmet, no hood, bare head. He has just come out of the water: wet skin with a few drops and highlights, a couple of old scars.

OUTFIT: dark blue-grey neoprene wetsuit pulled down to the waist, bare chest, the empty sleeves hanging at the hips, worn yellow bands on the suit. Wide diving belt with lead weights and a small knife in its sheath, diving mask with a yellow strap hanging around the neck, one diagonal webbing strap across the chest, diving watch, neoprene boots. A small lit diving flashlight clipped to the chest strap near the left shoulder, warm amber light.

ACTION: he holds a scratched yellow steel diving cylinder by its valve in one hand, hanging along his leg, complete with its valve, regulator and a short coiled black hose. The other arm is relaxed, slightly away from the body. Correct anatomy, hand clearly gripping the valve, the whole cylinder visible and not hidden by the leg.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face and muscles; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; cool rim light so the dark suit stays readable; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original character, not anyone from a series, film or game.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), also visible between the arms, the hose and the body. No water, no puddle, no floor, no shadow, no mist, no gradient. No magenta or pink reflection on the wet skin or on the metal, no glow around the lamp. No text, no logo.
```

- Grimpeuse : femme asiatique, séduisante, veste ouverte sur un débardeur échancré, cordes en bandoulière, grappin à la ceinture, gants d'escalade, pouce levé. **Fond vert** (sa couleur est le rose).
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Create a completely new person, not this one. Do NOT copy its background colour.

Vertical 2:3, one single character, FULL BODY from the top of the hair to the shoes, three-quarter front view facing right, nothing cropped, empty margin on all four sides.

CHARACTER: the climber of a cave expedition, an attractive East Asian woman of about 30, athletic climber's build with toned arms and shoulders, black hair in a loose messy bun with strands falling around the face, dark eyes, playful confident smile, looking towards the viewer. NO helmet, bare head.

OUTFIT: worn dark grey climbing jacket, open, with rolled-up sleeves, over a fitted black scoop-neck tank top with an open neckline, small pendant on a cord. Slim dark climbing trousers with worn magenta-pink side bands, knee pads, climbing harness with carabiners and a chalk bag, climbing shoes. Magenta-pink details also on the straps and one armband. Fingerless leather climbing gloves with reinforced palms. A small lit flashlight clipped to the left shoulder strap, warm amber light.

EQUIPMENT: two coils of climbing rope worn diagonally across the chest and shoulder, one beige, one pink. A steel three-pronged grappling hook hanging from her belt at the hip, complete and clearly visible.

POSE: relaxed and self-assured, weight on one leg, one hand resting on the belt, the other hand raised at chest height in front of her to the right, giving a clear THUMBS UP. Correct anatomy: exactly five fingers, four folded fingers and the thumb pointing up.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes on skin, cloth and metal; angular planes of colour sculpting the face; expressive, slightly stylised realistic proportions; strong cinematic light with teal-blue shadows and warm amber highlights; cool rim light so the dark clothes stay readable; thin painted edge lines, no thick black outline; worn, scratched, lived-in equipment. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original character, not anyone from a series, film or game.

BACKGROUND: perfectly flat, uniform pure GREEN (#00FF00), also visible between the arms, the ropes and the body. No floor, no shadow, no mist, no gradient. No green on the character, no green reflection, no glow around the lamp. No text, no logo.
```

- Horreur (remplace H1) : dans l'esprit des créatures cavernicoles de The Descent (choix de l'utilisateur), mais dessin original, sans reprendre celles du film. Fond magenta, clé prévue `pawn-horror`.
```
The attached image is the STYLE REFERENCE only: copy its hand-painted brush strokes, light, line and level of finish. Do not copy the person, create a monster.

Format 3:2 horizontal, one single creature, FULL BODY, three-quarter front view facing right, nothing cropped, empty margin on all four sides.

CREATURE: an original subterranean predator, once human, evolved for thousands of years in total darkness. Gaunt, sinewy adult humanoid body, long arms, every tendon and rib visible. Damp, pale grey-white skin, almost translucent, with bluish veins, mud and old scars. Hairless head, smooth skin grown over the empty eye sockets: completely blind. Large torn ears turned forward to hunt by sound, flat slit nose, wide open jaw with uneven sharp teeth and strings of saliva. Long bony fingers with thick black claws. Its own unique features: crusts of grey limestone and small stalactite-like spikes growing out of the shoulders, spine and elbows, as if the cave were absorbing it. Ragged strips of dark cloth around the hips.

POSE: crouched on all fours, ready to pounce, weight on its long front arms, claws gripping, back arched, head low and tilted as if listening, mouth open in a silent hiss. Correct anatomy: two arms, two legs, five fingers per hand, all four limbs clearly visible and separated.

MOOD: frightening and tense, but no gore, no blood, no wound.

STYLE: hand-painted look inspired by the animated series Arcane. Visible, confident brush strokes; angular planes of colour sculpting the skull and muscles; strong cinematic light with cold teal-blue shadows and a faint warm amber light coming from the right, as if a headlamp had just found it; thin painted edge lines, no thick black outline. A finished 2D digital painting, not a photo, not a smooth plastic 3D render. Original creature design, not a monster from any film or game.

BACKGROUND: perfectly flat, uniform pure magenta (#FF00FF), also visible between the limbs. No rock, no floor, no shadow, no mist, no gradient. No magenta or pink on the skin or in the mouth: keep the inside of the mouth dark grey. No text, no logo.
```

## Écran-titre (`titre-lampe.webp`, puis `titre-nuit.webp`)

Choix de l'utilisateur : très sombre, silhouette lointaine à gauche, uniquement des teintes orangées, titre à droite. Fond provisoire monté à partir du décor du géologue. Joindre la maquette, puis le décor du géologue. Une fois l'image 1 réussie, demander l'image 2 dans la même conversation : les deux sont superposées, la lampe s'éteint avec les lettres du titre.
```
Two images are attached. Image 1 is the COMPOSITION and COLOUR reference: same framing, same position and size of the caver, same direction of the light, same orange palette. Ignore its text and button. Image 2 is only the BRUSHWORK reference: same hand-painted cave and brush strokes, but do NOT copy its colours.

Very wide horizontal image, 21:9. Title screen of a dark survival game, no text at all. The image is VERY DARK: about 80 percent of it is almost black.

SCENE: a vast oppressive cave, crushing the only human in it. FAR AWAY, deep in the tunnel, on the LEFT third of the image, a lone caver: a tiny pure black silhouette with a helmet, only one fifth of the image height, backlit by a small patch of dim burnt-orange mist. No face, no detail, no neon outline. His headlamp is a small warm point, its long thin amber beam crosses the cave down to the RIGHT, through dust, and dies on large broken rocks in the foreground at the lower right: a single small pool of light on sharp wet stone, cracks and claw marks. A huge black out-of-focus rock fills the foreground at the lower left. Stalactites like teeth at the top.

COLOURS: strictly monochrome orange. Only black, dark burnt brown, rust, deep orange, amber and a touch of pale cream at the brightest points. NO blue, no teal, no green, no grey, no purple anywhere, even in the shadows.

MOOD: silence, danger, the feeling of being watched. Two or three thin shapes in the far mist could be rocks, or something standing still.

COMPOSITION: the upper right stays dark and calm above the lit rocks, room for a title. Nothing important near the edges.

STYLE: hand-painted look inspired by the animated series Arcane, visible confident brush strokes, angular planes, very low key light, deep blacks. A finished 2D digital painting, not a photo, not a 3D render. No text, no logo, no border.
```
Image 2 :
```
Edit the previous image. Keep absolutely everything identical: framing, caver, rocks, mist, orange palette, position of every detail. Only one change: the headlamp is now OFF. Remove the beam, the glow on the helmet and the light on the foreground rocks, which become almost black. Only the dim orange mist behind the caver remains. No text.
```
