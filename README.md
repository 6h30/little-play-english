# Little Play English · Sunny Hills

An English play mat for young children and their grown-ups. No ads, account or analytics. Progress and optional family photos stay in the browser on that device. The trial has yet to be tested with children.

## Play

- Tap Gecko to begin a short daily adventure. Finish with a sticker and a one-minute activity away from the screen.
- Tap a toy to open a scene. Drag it onto another toy to swap places. The arrangement is saved locally.
- Each scene offers free exploration, an English listening challenge and a themed activity. Tap the speaker to repeat a prompt. In the market or house, tap an item or drag it to the basket.
- Answer three challenges in a scene to collect its stamp. Eight scene stamps are kept separately from the 24 daily stickers. Guessing a sound, imitating a gesture or repeating a melody does not advance vocabulary mastery.
- Topics opens the original 31 themes across five levels, with 264 curriculum entries. Games opens the three existing games.
- To open the parent area, hold the gear for two seconds and enter the displayed number. Choose English or Vietnamese, adjust play time, add family photos, review progress, or switch between the play mat and the original home screen.

## Develop

Serve the project root over HTTP, for example with `python -m http.server 8000`, then open [the local app](http://localhost:8000/). A web build needs the root runtime files, icons, manifest, service worker and the img, voice and sunny directories. Keep relative paths intact. Install from HTTPS or localhost and use the parent download button to cache the full curriculum.

Run `node --test tests/sunny.test.cjs` with Node 20 or later. Build a self-contained web edition with `node scripts/portable.mjs`. Run `node prepare-www.mjs` from the app directory to stage the Capacitor build. That script adds the existing native purchase module. Keep app identifiers and signing configuration in the original project.

The portable file bundles its own audio and pictures. A separate file or domain uses its own local storage. Use the same origin and browser to keep existing progress. Do not clear site data when updating.

## Credits

- © 2026 ORIZIRO. Gecko, the original learning activities, illustrations and animations were created for Little Play with AI assistance. The paper mat, watercolour art, field sounds and scene motion build on the supplied Little Play · Sunny Hills edition.
- Original speech uses [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) voice af_heart. The 27 additional prompts and words use CMU Flite voice SLT. If a recording cannot play, the device speech engine can supply a fallback.
- [Field recording credits](sunny/Credits.txt) include the 18 original sound sources. [Baloo 2](sunny/OFL-baloo2.txt) and [Lora](sunny/OFL-lora.txt) are included under the SIL Open Font License. The existing [image license notice](img/LICENSE-fluent-emoji.txt) is retained.
