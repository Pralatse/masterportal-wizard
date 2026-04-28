# Build Checklist — Masterportal Konfigurations-Assistent

## Build Preferences

- **Build mode:** Step-by-step (ein Checklist-Item pro /build-Session)
- **Comprehension checks:** Ja — kurze Verständnisfrage nach jedem Item
- **Verification:** Ja — Browser-Test nach jedem Item, bevor wir weitergehen
- **Git:** Commit nach jedem abgeschlossenen Item. Message-Format: `"Complete step N: [Titel]"`
- **Check-in cadence:** Learning-driven — wir besprechen kurz was entstanden ist und warum, bevor wir weitermachen

---

## Checklist

- [x] **0. Datenvorbereitung — drei Aufgaben vor dem Coden (kein Code)**
  Spec ref: `spec.md > Open Issues`
  What to build: Keine Code-Aufgabe — drei Dateien müssen manuell vorbereitet werden, bevor Schritt 4 und 5 gebaut werden können: (1) `data/baselayers.json` — für alle 16 Bundesländer mindestens einen WMS-Hintergrundkartendienst recherchieren (Landesgeoportale, Basemap.de ist bereits bekannt und immer dabei); (2) 16 OSM-Screenshots erstellen und als `frontend/assets/preview-maps/[bundesland].jpg` speichern — Namenskonvention: lowercase, keine Leerzeichen, z.B. `nordrhein-westfalen.jpg`; (3) `rest-services.json` und `style_v3.json` aus dem echten Masterportal-Projekt (`C:\Users\sebas\Documents\BA_Spandau\01_Masterportal\aktueller_Stand\Produktion\2025-0001`) nach `templates/` kopieren.
  Acceptance: Alle drei Dateien/Ordner existieren an den richtigen Stellen. `baselayers.json` hat für jedes Bundesland mindestens einen Eintrag. `preview-maps/` enthält 16 JPEG-Dateien. `templates/` enthält `rest-services.json` und `style_v3.json`.
  Verify: Ordnerstruktur prüfen — alle 3 Punkte erfüllt? Dann kann der Build beginnen.

- [x] **1. Projektstruktur + main.py + requirements.txt + Git einrichten**
  Spec ref: `spec.md > File Structure` + `spec.md > Runtime & Deployment` + `spec.md > Stack`
  What to build: Vollständige Ordnerstruktur anlegen (`routers/`, `generators/`, `data/`, `templates/`, `frontend/js/`, `frontend/css/`, `frontend/assets/preview-maps/`). `requirements.txt` mit Abhängigkeiten: `fastapi`, `uvicorn[standard]`, `httpx`, `python-multipart`. `main.py` mit FastAPI-App, Router-Einbindung (als Platzhalter), statische Dateien (`frontend/`), und Root-Route (`/` → `frontend/index.html`). `frontend/index.html` als minimale Platzhalter-Seite ("Masterportal Wizard — coming soon"). `__init__.py` in `routers/` und `generators/`. Git initialisieren, `.gitignore` anlegen (venv, __pycache__, *.pyc), GitHub-Repository anlegen und erste Push durchführen.
  Acceptance: `uvicorn main:app --reload` startet ohne Fehler. `http://localhost:8000` öffnet die Platzhalter-Seite im Browser. GitHub-Repository ist angelegt und der erste Commit ist gepusht.
  Verify: Terminal zeigt `Application startup complete`. Browser zeigt die Platzhalter-Seite. GitHub-Repo-Seite zeigt den ersten Commit.

- [ ] **2. Frontend-Grundgerüst — index.html mit 6 Schritt-Panels + styles.css**
  Spec ref: `spec.md > Frontend` + `spec.md > Wizard-Schritte & PRD-Mapping`
  What to build: `frontend/index.html` mit 6 `<section>`-Elementen (je `id="step-1"` bis `id="step-6"`). Jede Section hat: Schritt-Titel als `<h2>`, einen Inhalts-Platzhalter, "Weiter"-Button (außer Schritt 6) und "Zurück"-Button (außer Schritt 1). `frontend/css/styles.css`: Desktop-Layout (min-width 1024px), Schritt-Panels initial alle sichtbar (JS wird sie später ein-/ausblenden), grundlegendes Farbschema, Button-Styling.
  Acceptance: Alle 6 Panels sind im Browser sichtbar. Das Layout ist klar strukturiert und auf Desktop-Breite nutzbar. Buttons sind sichtbar, aber noch ohne Funktion.
  Verify: Browser öffnen → alle 6 Schritte untereinander sichtbar. Kein JavaScript-Fehler in der Browser-Konsole (F12).

- [ ] **3. wizard.js — wizardState, Navigation, Schritt-Indikator, Validierung, beforeunload**
  Spec ref: `spec.md > Frontend > wizard.js — State Management & Schritt-Navigation` + `spec.md > Data Model > wizardState`
  What to build: `frontend/js/wizard.js` mit: vollständigem `wizardState`-Objekt (alle Felder aus dem Spec-Datenmodell), `showStep(n)`-Funktion (blendet alle Panels außer Panel n aus), "Weiter"-Button-Handler mit Pflichtfeld-Checks (Schritt 1→2: `projectName` nicht leer; Schritt 2→3: `bundeslaender.length >= 1`), "Zurück"-Button-Handler, Schritt-Indikator ("Schritt 2 von 6") der bei jedem Schritt-Wechsel aktualisiert wird, `beforeunload`-Event-Listener der warnt sobald `projectName` oder `bundeslaender` befüllt sind. Script-Tag in `index.html` einbinden.
  Acceptance: Klick auf "Weiter" in Schritt 1 ohne Namen → Schritt-Wechsel wird blockiert. Klick auf "Weiter" mit Namen → Schritt 2 erscheint, Indikator zeigt "Schritt 2 von 6". "Zurück" bringt zum vorherigen Schritt zurück. Browser-Tab schließen nach Namenseingabe → Browser-Warnung erscheint.
  Verify: Schritt 1 leer → "Weiter" blockiert (oder Warnung). Namen eingeben → Schritt 2 erscheint, Indikator zeigt "Schritt 2 von 6". Zurück → "Schritt 1 von 6". Tab schließen → Browser-Warnung.

- [ ] **4. Schritt 1 vollständig — Projektname, Dummy-Logo, Footer-Felder**
  Spec ref: `spec.md > Wizard-Schritte & PRD-Mapping > Schritt 1` + `prd.md > Epic 1`
  What to build: In Schritt-1-Panel: Eingabefeld für Projektname (Placeholder "Mein Projekt", Pflichtfeld, `oninput` aktualisiert `wizardState.projectName`), Hinweistext "Du kannst das Logo später durch dein eigenes ersetzen", Dummy-Logo-Vorschau (`frontend/assets/logo-dummy.png` — Platzhalterbild anlegen), drei optionale Footer-Felder (Kontakt-URL, Impressum-URL, Lizenz-URL) mit "Überspringen"-Option. Alle Eingaben spiegeln sich sofort in `wizardState`.
  Acceptance: Projektname-Feld ist sichtbar mit Placeholder. "Weiter" bleibt inaktiv solange Feld leer ist. Dummy-Logo ist sichtbar. Footer-Felder sind optional — leere Felder blockieren nicht. Eingaben landen in `wizardState` (prüfbar über Browser-Konsole: `wizardState.projectName`).
  Verify: Seite laden → "Weiter" grau/inaktiv. Namen tippen → "Weiter" wird aktiv. Footer-Felder füllen → `wizardState.footer` in Konsole prüfen. Schritt 2 aufrufen → zurückgehen → Eingaben sind noch da.

- [ ] **5. Schritt 2A — map.js: Leaflet-Karte, Bundesland-Polygone, Auswahl, CRS-Vorschlag**
  Spec ref: `spec.md > Frontend > map.js — Leaflet-Karte & Bundesland-Auswahl` + `spec.md > Data Model > data/crs_mapping.json` + `prd.md > Epic 2`
  What to build: `frontend/js/map.js`: Leaflet-Karte auf Deutschland zentriert (lat 51.2, lng 10.4, zoom 6), OSM-Tile-Layer. `data/bundeslaender.geojson` per `fetch()` laden und als GeoJSON-Layer auf die Karte rendern. Klick auf Polygon: (a) Polygon visuell hervorheben (Farbe/Opacity), (b) `wizardState.bundeslaender` Array aktualisieren (toggle: hinzufügen wenn nicht drin, entfernen wenn schon drin), (c) CRS-Vorschlag aus `data/crs_mapping.json` laden → `wizardState.crs.available` und `.crs.selected` befüllen, (d) Karte auf alle ausgewählten Bundesländer zoomen. CRS-Panel unterhalb der Karte: Liste der vorgeschlagenen CRS mit Checkboxen, primäres CRS markiert. Leaflet CDN-Script in `index.html` einbinden. `data/crs_mapping.json` vollständig befüllen (alle 16 Bundesländer mit korrekten EPSG-Codes und proj4-Strings aus dem Spec).
  Acceptance: Bundesland-Polygone sind auf der Karte sichtbar. Klick auf Bayern → Polygon hervorgehoben, CRS-Liste zeigt EPSG:25832 (primär) + EPSG:25833 + EPSG:4326. Klick auf Berlin dazu → CRS-Liste merged beide. Klick erneut auf Bayern → Bundesland wieder abgewählt, Hervorhebung weg.
  Verify: Browser → Schritt 2 → Karte sichtbar mit Bundesland-Polygonen. Bayern anklicken → CRS-Panel zeigt die richtigen Einträge. Konsole: `wizardState.bundeslaender` zeigt `["Bayern"]`. Zweites Bundesland → `["Bayern", "Berlin"]`.

- [ ] **6. Schritt 2B — StartCenter-Karte, Zoom-Stufen-Editor, Layer-Pills-Toggle**
  Spec ref: `spec.md > Frontend > map.js — Zwei Karten-Instanzen` + `spec.md > Data Model > wizardState.zoomLevels + wizardState.layerPills` + `prd.md > Epic 2`
  What to build: In `map.js`: zweite Leaflet-Karten-Instanz für StartCenter-Auswahl — vorgezoomt auf die ausgewählten Bundesländer. Klick auf diese Karte: setzt `wizardState.startCenter` (lat/lng), zeigt Marker, zeigt Koordinaten-Text unter der Karte. Bei Bundesland-Wechsel: Marker entfernen, `startCenter` zurücksetzen. Zoom-Stufen-Panel: Liste der Maßstäbe aus `wizardState.zoomLevels` als editierbare Chips, "+1 Stufe oben"-Button (fügt größeren Maßstab hinzu), "+1 Stufe unten"-Button (fügt kleineren Maßstab hinzu). Layer-Pills-Toggle: Ein/Aus-Schalter mit Beschreibungstext, aktualisiert `wizardState.layerPills`.
  Acceptance: Bundesland auswählen → StartCenter-Karte zoomt auf dieses Bundesland. Klick auf Karte → Marker erscheint, Koordinaten werden angezeigt. Bundesland wechseln → Marker verschwindet, `startCenter` zurückgesetzt. Zoom-Stufen sind als Liste sichtbar und erweiterbar. Layer-Pills-Toggle wechselt zwischen Ein/Aus.
  Verify: Bayern auswählen → StartCenter-Karte zeigt Bayern. Auf Karte klicken → Marker erscheint. Konsole: `wizardState.startCenter` zeigt `{lat: ..., lng: ...}`. Bundesland ändern → `startCenter` wieder `{lat: null, lng: null}`.

- [ ] **7. Schritt 3 — Werkzeuge-Toggles mit Beschreibungen**
  Spec ref: `spec.md > Data Model > wizardState.tools` + `prd.md > Epic 4`
  What to build: Schritt-3-Panel mit Toggle-Schaltern für alle 10 Werkzeuge: Legende, Ansicht teilen, WMS hinzufügen, Datei-Import, Maßstabsschalter, Koordinaten-Werkzeug, Messen, Zeichnen, Pufferanalyse, PDF-Druck. Jeder Toggle zeigt: Werkzeugname + Kurzbeschreibung (1 Satz). Default-Zustände aus `wizardState.tools` (6 an, 4 aus). PDF-Druck-Toggle mit sichtbarem Warnhinweis: "Erfordert zusätzliche Server-Einrichtung (mapfish + Tomcat)". Klick auf Toggle aktualisiert sofort `wizardState.tools`.
  Acceptance: Alle 10 Werkzeuge als Toggles sichtbar. 6 sind standardmäßig aktiv (grün), 4 inaktiv (grau). PDF-Druck hat Warnhinweis. Klick auf Toggle wechselt den Zustand und aktualisiert `wizardState`.
  Verify: Schritt 3 öffnen → 6 aktive Toggles (Legende, Ansicht teilen, Messen, Koordinaten, Zeichnen, WMS hinzufügen). Legende deaktivieren → `wizardState.tools.legend` in Konsole zeigt `false`.

- [ ] **8. Schritt 4 + /api/proxy — services.js, GetCapabilities-Backend, Layer-Liste, Drag & Drop**
  Spec ref: `spec.md > Frontend > services.js` + `spec.md > Backend > routers/proxy.py` + `prd.md > Epic 5`
  What to build: `routers/proxy.py`: Pydantic-Eingabemodell `{ url, type }`, URL-Validierung (muss https:// oder http:// sein, keine privaten IP-Ranges), GetCapabilities-Parameter anhängen, `httpx.AsyncClient` für den HTTP-Abruf (Timeout 15s), XML-Parsing mit `xml.etree.ElementTree` für WMS (`<Layer>`) und WFS (`<FeatureType>`), JSON-Antwort `{ layers: [{name, title, abstract}] }`. `frontend/js/services.js`: "+"-Button fügt Dienst-Block hinzu (max. 3), Typ-Auswahl (WMS/WFS), URL-Eingabefeld mit "Abrufen"-Button, Lade-Indikator (Spinner), Erfolg: Layer-Liste mit Titel + Abstract, Checkbox zum Abwählen, Drag-Handle; SortableJS CDN einbinden und auf Layer-Liste initialisieren; bei WFS: ODIS-Explorer-Link einblenden; Fehler: Fehlermeldung + Link zum Geoportal des gewählten Bundeslandes. Alle Änderungen sofort in `wizardState.services` spiegeln.
  Acceptance: Gültige WMS-URL eingeben → Lade-Indikator erscheint → Layer-Liste mit Titeln und Abstracts. Layer können abgewählt werden. Reihenfolge per Drag & Drop änderbar. Ungültige URL → Fehlermeldung + Geoportal-Link. Max. 3 Dienste: "+"-Button verschwindet nach dem dritten.
  Verify: Öffentliche WMS-URL eingeben (z.B. ein bekannter Dienst) → Layer erscheinen. Layer per Drag & Drop umsortieren → `wizardState.services[0].layers` Reihenfolge in Konsole prüfen. 3 Dienste hinzufügen → "+"-Button verschwindet. Falschen URL eingeben → Fehlermeldung erscheint.

- [ ] **9. Schritt 5 — Vorschau-Mockup mit Bundesland-Hintergrundbild**
  Spec ref: `spec.md > Wizard-Schritte & PRD-Mapping > Schritt 5` + `prd.md > Epic 6`
  What to build: Schritt-5-Panel als statisches Layout-Mockup: linke Seitenleiste (ausgeklappt) mit Themenbaum-Platzhalter + den eingebundenen Layer-Namen aus `wizardState.services`, Suchleiste-Platzhalter; rechte Seitenleiste (ausgeklappt) mit den aktivierten Werkzeugen aus `wizardState.tools`; Kartenfläche mit Hintergrundbild — dynamisch aus `wizardState.bundeslaender[0]` → lädt `frontend/assets/preview-maps/[bundesland].jpg`; Hinweistext: "Diese Vorschau zeigt das grobe Layout — kein echtes Masterportal". Portal-Standardkonfiguration als Info-Box: "Automatisch konfiguriert: Zoom-Buttons, Suchleiste, Themenbaum".
  Acceptance: Vorschau zeigt das korrekte Bundesland-Hintergrundbild. Layer-Namen aus Schritt 4 erscheinen in der linken Seitenleiste. Aktive Werkzeuge aus Schritt 3 erscheinen in der rechten Seitenleiste. Hinweistext ist sichtbar.
  Verify: Berlin auswählen → `berlin.jpg` als Hintergrund. Legende in Schritt 3 deaktivieren → Legende taucht in Vorschau nicht auf. WMS-Dienst in Schritt 4 einbinden → Layer-Name erscheint in linker Seitenleiste der Vorschau.

- [ ] **10. Generatoren + /api/download + download.js — vollständiger ZIP-Download**
  Spec ref: `spec.md > Generators` + `spec.md > Backend > routers/download.py` + `spec.md > Frontend > download.js` + `prd.md > Epic 7`
  What to build: Alle 5 Generatoren als reine Python-Funktionen (`def generate_X(wizard_state: dict) -> str`): `config_json.py` (mapView.epsg, startCenter, scales, resolutions, layerPills, Tools, Footer), `config_js.py` (namedProjections mit proj4-Strings aus crs_mapping.json, hardcoded relative Pfade), `services_json.py` (Basemap.de-Dienste immer + Bundesland-spezifische aus baselayers.json + Nutzer-Dienste aus wizardState), `index_html.py` (Standard-Masterportal-index.html, `<title>` = projectName), `readme_md.py` (Deployment-Anleitung, Ordnerstruktur-Erklärung). `routers/download.py`: Pydantic-Modell für wizardState, alle Generatoren aufrufen, statische Templates kopieren (`rest-services.json`, `style_v3.json`, `newsFeedPortalAlerts.json`), ZIP mit korrekter Ordnerstruktur ([projektName]/, Portal_Allgemein/resources/) zusammenbauen, als StreamingResponse zurückgeben. `download.js`: POST /api/download mit vollständigem wizardState, Lade-Indikator, Blob-Download via `<a>`-Element auslösen, Fehlerbehandlung.
  Acceptance: "Download"-Button klicken → ZIP-Datei wird heruntergeladen. ZIP entpacken → Ordnerstruktur korrekt ([projektName]/, Portal_Allgemein/resources/, README.md). config.json öffnen → projectName, CRS, Tools und Layer-Konfiguration entsprechen den Wizard-Eingaben. config.js → namedProjections mit proj4-Strings vorhanden. README.md → verständliche Deployment-Anleitung.
  Verify: Wizard vollständig ausfüllen (Name, Bundesland, Tools, ein WMS-Dienst) → Download klicken → ZIP prüfen. config.json mit Textedit öffnen → mapView.epsg stimmt mit gewähltem CRS überein. services.json → Basemap.de-Einträge + Nutzer-Layer vorhanden.

- [ ] **11. VPS Deployment — systemd, nginx, HTTPS**
  Spec ref: `spec.md > Deployment — Schritt-für-Schritt (Ionos VPS)` + `spec.md > Runtime & Deployment`
  What to build: Auf dem Ionos VPS: Python 3.12 + nginx + certbot installieren, Projekt via Git clonen, venv + requirements.txt, systemd-Service-Datei anlegen und starten, nginx-Konfiguration als Reverse Proxy (Port 80 → 8000), nginx aktivieren, HTTPS via `certbot --nginx -d [domain]` einrichten, systemd-Service enablen.
  Acceptance: Die App ist unter `https://[domain]` erreichbar. HTTPS-Zertifikat ist gültig (grünes Schloss im Browser). Server-Neustart → App startet automatisch (systemd).
  Verify: `https://[domain]` im Browser öffnen → Wizard lädt. Grünes HTTPS-Schloss im Browser sichtbar. VPS neu starten → nach kurzer Zeit ist die App wieder erreichbar ohne manuellen Eingriff.

- [ ] **12. GitHub finalisieren + Devpost Submission**
  Spec ref: `prd.md > What We're Building` (Kern-Submission-Story)
  What to build: Letzter git commit + push aller finalen Änderungen. Devpost-Submission-Formular ausfüllen: Projektname "Masterportal Konfigurations-Assistent", Tagline (1 Satz: was das Tool tut), Projektbeschreibung aus `scope.md` und `prd.md` destillieren (Problem + Lösung + Was du gelernt hast), "Built with"-Tags: Python, FastAPI, Leaflet.js, SortableJS, HTML, CSS, JavaScript. Screenshots: (1) Schritt 2 mit ausgewähltem Bundesland und CRS-Liste, (2) Schritt 4 mit Dienst-Block und Layer-Liste, (3) Schritt 5 Vorschau-Mockup — der Wow-Moment. GitHub-Repo-Link eintragen. Live-URL eintragen (falls Deployment fertig). Submission abschicken.
  Acceptance: Devpost-Submission ist live mit Projektname, Tagline, Beschreibung, Built-with-Tags, mindestens 3 Screenshots (inklusive Vorschau als Wow-Moment), GitHub-Repo-Link. Grüner "Submitted"-Badge sichtbar.
  Verify: Devpost-Submission-Seite öffnen → grüner "Submitted"-Badge. Projektbeschreibung lesen → versteht jemand ohne Vorwissen, was das Tool tut und warum es nützlich ist?
