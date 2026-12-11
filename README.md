# Ik word molenaar! 🌬️

Een vrolijke browsergame voor kinderen vanaf ongeveer 6 jaar. Je speelt een jongen of meisje die molenaar wil worden: je loopt naar de oude molen, repareert hem, maakt hem klaar om te draaien en houdt daarna de polder droog.

Alle tekst in het spel is Nederlands. Alles wordt getekend met code (Canvas), dus er zijn geen afbeeldingen, frameworks of een build-stap nodig.

## Spelen

Open `index.html` in een browser (dubbelklikken is genoeg). Je voortgang wordt in de browser bewaard (localStorage), zodat je later verder kunt waar je gebleven was.

### Besturing

| Wat           | Toetsenbord            | Tablet / telefoon        |
|---------------|------------------------|--------------------------|
| Lopen         | ← → ↑ ↓ of W A S D     | pijlknoppen links onderin |
| Actie / springen | spatie (of Enter)   | ronde knop ✋ rechts onderin |
| Terug naar kaart | Esc                 | huisje linksboven        |
| Geluid aan/uit | M                     | luidspreker rechtsboven  |

In menu's kies je met de pijltjes en spatie, of je tikt gewoon op een knop.

### Levels

1. **Naar de molen** (klaar): loop door het dorp en de polder, pak de sleutel, de hamer en het oliekannetje, en spring over plassen en kippen.
2. **Molen repareren** (klaar): loop over het erf, verzamel planken en zeildoek en maak de trap, de deur en de gevallen wiek weer heel.
3. **Molen klaarmaken** (klaar): leg de zeilen op de wieken, zet de kap bij het kruirad in de wind (de windroos en de windvaan helpen je) en haal de vang eraf.
4. **Water wegpompen** (klaar): het regent en het water in de polder stijgt. Staat de molen in de wind, dan pompt hij het water weg. Draait de wind, dan zet je de molen bij het kruirad opnieuw goed. Houd het water onder de dijk tot de regen stopt.

Er is geen "game over": gaat er iets mis, dan krijg je een hint en probeer je het gewoon opnieuw. Komt in level 4 het water te hoog, dan zakt het weer een stuk en duurt de regen iets langer.

## Als app op je telefoon of tablet

Het spel is een installeerbare web-app (PWA): met een eigen icoon, op volledig scherm, en na één keer openen werkt het ook zonder internet.

- **iPhone/iPad (Safari):** open de spelpagina, tik op de deelknop (vierkantje met pijl omhoog) en kies **Zet op beginscherm**.
- **Android (Chrome):** open de spelpagina en tik op **App installeren** (of menu ⋮ → **Toevoegen aan startscherm**).

Dit werkt via GitHub Pages (https), niet als je `index.html` direct vanaf je computer opent.

**Nieuwe versie publiceren?** Verhoog dan `VERSION` bovenin `sw.js` (bijv. `molenaar-v2`). Anders blijven telefoons de oude, opgeslagen versie gebruiken. Voeg je een bestand toe, zet het dan ook in de lijst `FILES` in `sw.js`.

## Publiceren via GitHub Pages

1. Zet de code op GitHub (in de branch die je wilt publiceren, bijvoorbeeld `main`).
2. Ga in je repository naar **Settings → Pages**.
3. Kies bij **Build and deployment → Source** voor **Deploy from a branch**.
4. Kies bij **Branch** je branch (bijv. `main`) en de map **`/ (root)`**, en klik op **Save**.
5. Wacht een minuutje. Het spel staat dan op `https://<jouw-gebruikersnaam>.github.io/<repository-naam>/`.

Het bestand `.nojekyll` zorgt ervoor dat GitHub de bestanden precies zo serveert als ze in de repository staan.

## Bestanden

```
index.html              pagina met canvas en schermknoppen
manifest.webmanifest    app-gegevens: naam, icoon, volledig scherm
sw.js                   service worker: spel offline beschikbaar
icons/                  app-iconen
css/style.css           layout en touch-knoppen
js/core/config.js       gedeelde namespace (Molen) en constanten
js/core/save.js         voortgang opslaan in localStorage
js/core/audio.js        geluidjes via WebAudio
js/core/input.js        toetsenbord, touch-knoppen en tikken
js/core/draw.js         tekenfuncties: kind, molen, huizen, dieren, pictogrammen
js/core/ui.js           teksten, knoppen, menu's, hints, confetti
js/core/game.js         game loop, schalen van het canvas, schermwissels
js/screens/start.js     startscherm (kies jongen of meisje)
js/screens/levelselect.js  levelkaart
js/screens/level.js     uitleg, spelen en "goed gedaan" per level
js/levels/level1-walk.js   level 1: naar de molen
js/levels/level2-repair.js level 2: molen repareren
js/levels/level3-prepare.js level 3: molen klaarmaken
js/levels/level4-pump.js   level 4: water wegpompen
```

De scripts zijn gewone `<script>`-bestanden (geen ES-modules), zodat het spel ook werkt als je `index.html` direct vanaf je computer opent.

### Een level toevoegen

Maak een bestand in `js/levels/`, laad het in `index.html` en registreer het:

```js
Molen.registerLevel(2, {
  title: 'Molen repareren',
  intro: [{ icon: 'plank', text: 'Verzamel planken.' }],
  doneText: 'De molen is weer heel!',
  create: function (api) {
    // api.complete(), api.hint(tekst), api.sound(naam), api.character
    return { update: function (dt) {}, draw: function (ctx) {} };
  }
});
```
