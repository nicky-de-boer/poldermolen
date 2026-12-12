# Ik word molenaar! 🌬️

Een vrolijke browsergame voor kinderen vanaf ongeveer 6 jaar. Je speelt een jongen of meisje die molenaar wil worden. In drie hoofdstukken leer je werken met een poldermolen, een zaagmolen en een korenmolen. Daarna wacht de Super Molen, met jouw naam op de wieken.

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

### Hoofdstukken

De hoofdstukken gaan één voor één open.

**Hoofdstuk 1: De Poldermolen**

1. **Naar de molen**: loop door het dorp en de polder, pak de sleutel, de hamer en het oliekannetje, en spring over plassen en kippen.
2. **Molen repareren**: verzamel planken en zeildoek en maak de trap, de deur en de gevallen wiek weer heel.
3. **Molen klaarmaken**: leg de zeilen op de wieken, zet de kap in de wind (de windroos en de windvaan helpen je) en haal de vang eraf.
4. **Water wegpompen**: houd de molen in de wind en het water onder de dijk tot de regen stopt.

**Hoofdstuk 2: De Zaagmolen**

1. **Naar het bos**: pak de bijl, loop naar het bos en kap de vier bomen met een rood lint.
2. **Hout naar de molen**: rij de stammen met de tractor en aanhanger naar de molen. Rij rustig over hobbels (anders valt er een stam af), wacht op overstekende schapen en neem de smalle brug langzaam.
3. **Stammen klaarleggen**: rol de stammen naar de helling, draai ze met de lier omhoog en leg elke stam op de plek met dezelfde kleur op de zaagslede.
4. **Planken zagen**: zet de molen bij het kruirad in de wind, breng elke nieuwe plank naar de stapel en maak een stapel van 12 planken.

**Hoofdstuk 3: De Korenmolen**

1. **Zaaien**: zaai op vijf akkers, vul de gieter bij de pomp, geef de zaadjes water en jaag de kraaien weg door ernaartoe te lopen.
2. **Oogsten**: maai het graan met de zeis, pak de schoven op (twee tegelijk) en breng alle 8 naar de kar.
3. **Malen**: breng zakken graan naar de trechter (niet te vol, niet leeg), houd de molen in de wind en breng 6 zakken meel naar de zolder.
4. **Speculaas bakken**: verzamel meel, boter, suiker en speculaaskruiden, kneed het deeg (om de beurt links en rechts), druk vormpjes in de speculaasplank en haal de koekjes uit de oven als ze mooi bruin zijn.

**De Super Molen** (eindlevel, open na alle drie de hoofdstukken)

Vul eerst je naam in met de grote letterknoppen (of typ hem op een toetsenbord). Je naam komt op de wieken en op een vlag. Daarna:

1. **Versieren**: kies de kleur van de wieken en van de vlag.
2. **Ererondje**: loop langs de poldermolen, de zaagmolen en de korenmolen naar jouw Super Molen.
3. **Diploma**: een molenaarsdiploma met je naam en de datum van vandaag.
4. **Vuurwerk**: een vuurwerkshow boven je molen (druk op spatie voor extra vuurpijlen).

Er is geen "game over": gaat er iets mis, dan krijg je een hint en probeer je het gewoon opnieuw. Komt in level 4 het water te hoog, dan zakt het weer een stuk en duurt de regen iets langer.

## Als app op je telefoon of tablet

Het spel is een installeerbare web-app (PWA): met een eigen icoon, op volledig scherm, en na één keer openen werkt het ook zonder internet.

- **iPhone/iPad (Safari):** open de spelpagina, tik op de deelknop (vierkantje met pijl omhoog) en kies **Zet op beginscherm**.
- **Android (Chrome):** open de spelpagina en tik op **App installeren** (of menu ⋮ → **Toevoegen aan startscherm**).

Dit werkt via GitHub Pages (https), niet als je `index.html` direct vanaf je computer opent.

**Nieuwe versie publiceren?** Met internet haalt het spel altijd de nieuwste bestanden op; zonder internet speelt het de opgeslagen versie. Verhoog bij een nieuwe versie wel `VERSION` bovenin `sw.js` (bijv. `molenaar-v7`), dan wordt de offline kopie ververst en laadt een open spel zichzelf één keer opnieuw. Voeg je een bestand toe, zet het dan ook in de lijst `FILES` in `sw.js`.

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
js/core/config.js       gedeelde namespace (Molen), hoofdstukken en constanten
js/core/save.js         voortgang opslaan in localStorage
js/core/audio.js        geluidjes via WebAudio
js/core/input.js        toetsenbord, touch-knoppen en tikken
js/core/ui.js           teksten, knoppen, menu's, hints, confetti
js/core/game.js         game loop, schalen van het canvas, schermwissels
js/draw/base.js         basisvormen, lucht, wolken, heuvels
js/draw/kid.js          het kind
js/draw/mills.js        poldermolen, zaagmolen, korenmolen, windroos
js/draw/nature.js       huizen, bomen, dieren
js/draw/objects.js      bos, stammen, tractor, aanhanger, schapen
js/draw/farm.js         akkers, kraaien, oogst, trechter, bakkerij
js/draw/party.js        vlag, vlaggetjes en vuurwerk
js/draw/icons.js        pictogrammen en toetsen
js/screens/start.js     startscherm (kies jongen of meisje)
js/screens/chapters.js  kaart met de molens (hoofdstukken)
js/screens/levelselect.js  levels van een hoofdstuk
js/screens/name.js      naam invullen voor de Super Molen
js/screens/level.js     uitleg, spelen en "goed gedaan" per level
js/levels/polder/       hoofdstuk 1: één bestand per level
js/levels/zaag/         hoofdstuk 2
js/levels/koren/        hoofdstuk 3
js/levels/super/        de Super Molen
```

De scripts zijn gewone `<script>`-bestanden (geen ES-modules), zodat het spel ook werkt als je `index.html` direct vanaf je computer opent.

### Een level toevoegen

Maak een bestand in de map van het hoofdstuk, laad het in `index.html`, zet het in `FILES` in `sw.js` en registreer het:

```js
Molen.registerLevel('zaag', 2, {
  title: 'Hout naar de molen',
  intro: [{ icon: 'tractor', text: 'Rij het hout naar de molen.' }],
  doneText: 'Het hout is bij de molen!',
  create: function (api) {
    // api.complete(), api.hint(tekst), api.sound(naam), api.character
    return { update: function (dt) {}, draw: function (ctx) {} };
  }
});
```
