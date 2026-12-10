# Pirates Demo

Ein kleines Playwright-Projekt für Vorträge über Softwarequalität und Testautomatisierung, zum Beispiel vor Schulklassen oder vor Interessierten am dualen Studium.

Die Tests prüfen die **Pirate App** unter [app.urbanpirate.de](https://app.urbanpirate.de). Das ist eine echte Website, die zum Üben von Tests gebaut ist. Alles darauf ist erfunden.

## Was die Tests tun

`tests/treasureHunt.spec.ts` enthält zwei Tests:

1. **Schatzsuche:** Die Plunder Plans öffnen, den Plan „Treasure Island“ anklicken und feststellen, dass er nur für die Crew ist. Danach als Captain einloggen, auf der Schatzkarte Skull Island, Shark Bay und Treasure Cove besuchen und prüfen, dass der Schatz in Treasure Cove liegt.
2. **Falsches Passwort:** Mit falschem Passwort einloggen und prüfen, dass die App das ablehnt.

Der Test-Zugang ist `captain` / `treasure`. Die App selbst verrät ihn nicht: Laut Startseite kommt man nur mit einer Einladung an die Pläne, und in der Einladung stehen die Anmeldedaten. Im Vortrag lässt sich das gut aufgreifen: Die Tests haben ihre „Einladung“ im Code.

## Der Bug-Modus

Die Pirate App hat eingebaute Fehler, die sich über einen Code in der Adresse einschalten lassen. Für Vorträge gibt es dafür den Code `CODEBEARD` (`https://app.urbanpirate.de/?crew=CODEBEARD`):

- Captain Codebeard steht plötzlich auf der Karte und hat den Schatz geklaut. Treasure Cove ist leer.
- Der Login lässt den Captain mit jedem Passwort hinein.

Im Bug-Modus werden beide Tests rot. Der Report zeigt mit Screenshot und Trace, was erwartet war und was passiert ist. Oben auf der Seite steht dabei „Scenario CODEBEARD be on deck“. Über „Abandon scenario“ kommt man zurück zur fehlerfreien App.

## Einrichten

Voraussetzung: Node.js 26 (siehe `.nvmrc`).

```bash
npm install
npx playwright install
```

## Ablauf im Vortrag

```bash
npm test                 # alles grün: die App funktioniert
npm run test:bugmode     # zwei Tests rot: die Tests finden die Fehler
npm run show-report      # Report mit Screenshots und Trace öffnen
```

Zum Zuschauen gibt es `npm run test:show`. Damit läuft der Test in Chromium mit sichtbarem Browser und verlangsamt. Für den Bug-Modus geht das so:

```bash
CREW=CODEBEARD npm run test:show
```

Auch spannend: die Seite live im Browser zeigen, mit und ohne `?crew=CODEBEARD`, und das Publikum die Fehler zuerst selbst suchen lassen.

### Windows (PowerShell)

Die npm-Skripte setzen Variablen in der Unix-Schreibweise. In PowerShell geht es so:

```powershell
$env:CREW = "CODEBEARD"; npx playwright test
Remove-Item Env:CREW
```

## Ohne Internet (Offline-Modus)

Schul-WLAN ist unberechenbar. Deshalb einmal vorher, mit Internet, eine lokale Kopie der Pirate App bauen. Dafür braucht es einen Checkout von `pirateApp` (privates Repository):

```bash
PIRATE_APP_DIR=../pirateApp npm run offline:prepare
```

Das baut die App und legt sie nach `app/` (steht in `.gitignore`). Danach läuft alles ohne Netz:

```bash
npm run test:offline           # grün
npm run test:offline:bugmode   # zwei Tests rot
```

Ein kleiner Server (`support/static-server.ts`) liefert die Kopie unter `http://127.0.0.1:4173` aus, genau wie der echte Server. Mit `BASE_URL=...` lässt sich jede andere Adresse testen.

## Checkliste vor dem Vortrag

- [ ] `npm test` und `npm run test:bugmode` einmal laufen lassen
- [ ] `npm run offline:prepare` ausführen, danach `npm run test:offline` mit abgeschaltetem WLAN prüfen
- [ ] `npm run test:show` auf dem Beamer ausprobieren (Fenstergröße, Schrift)
- [ ] Report einmal öffnen (`npm run show-report`)

## Aufbau

- `tests/treasureHunt.spec.ts`: die beiden Tests
- `playwright.config.ts`: Ziel-Adresse (live, offline oder `BASE_URL`), Chromium, Firefox und WebKit, Report
- `support/`: Server für den Offline-Modus
- `scripts/prepare-offline.mjs`: baut die lokale Kopie
- `.github/workflows/demo.yml`: prüft jeden Montag, ob die Demo noch zur Live-App passt

Die alte Fassung mit eigenem Express-Server und eigener Schatzkarte steckt in der Git-Historie (Commit `7807a43`, zurückholen mit `git checkout 7807a43`). Die Karte lebt jetzt als Plan „Treasure Island“ in der Pirate App weiter.
