# Process Notes

## /build

### Step 0: Datenvorbereitung

**Was gebaut wurde:**
- `data/baselayers.json` erstellt — alle 16 Bundesländer mit je einem WMS-Dienst aus den jeweiligen Landesgeoportalen. URLs durch Web-Recherche der öffentlichen Geodatendienste der Länder ermittelt. Layer-Namen teils durch URL-Pfad abgeleitet — Verifikation per GetCapabilities beim tatsächlichen Einbinden empfohlen.
- `templates/rest-services.json`, `templates/style_v3.json`, `templates/newsFeedPortalAlerts.json` aus `Portal_Allgemein/resources/` des Produktionsprojekts kopiert.
- Verzeichnisse `data/`, `templates/`, `frontend/assets/preview-maps/` angelegt.
- `frontend/assets/preview-maps/` noch leer — 16 Screenshots müssen manuell erstellt werden.

**Verifikation durch Sebastian:** Alle 16 JPEG-Screenshots vorhanden — Ordnerstruktur vollständig.

**Verständnis-Check:** "Warum baselayers.json hardcoded statt API?" → Antwort: "Ausfallsicherheit" ✓ Richtig. Deckt sich exakt mit der Entscheidung aus /spec.

**Probleme:** Keine. Template-Dateien lagen in `Portal_Allgemein/resources/` (nicht direkt in `2025-0001`).

---

### Step 1: Projektstruktur + main.py + requirements.txt + Git einrichten

**Was gebaut wurde:**
- `main.py` mit FastAPI-App, Router-Einbindung (Platzhalter), StaticFiles-Mount (`/static` → `frontend/`), Root-Route (`/` → `frontend/index.html`)
- `requirements.txt`: fastapi, uvicorn[standard], httpx, python-multipart
- `routers/__init__.py`, `routers/proxy.py` (Stub), `routers/download.py` (Stub)
- `generators/__init__.py`
- `frontend/index.html` Platzhalter-Seite
- `.gitignore` (venv, __pycache__, *.pyc, .claude/)
- Git initialisiert, user.name/email konfiguriert, erster Commit (34 Dateien inkl. 16 JPEGs), GitHub-Repo `pralatse/masterportal-wizard` angelegt, Push durchgeführt

**Verifikation:** "es klappt perfekt. Ich sehe im Browser Masterportal Wizard — coming soon" — uvicorn startete ohne Fehler, Browser zeigte Platzhalter-Seite, GitHub-Repo mit erstem Commit vorhanden.

**Verständnis-Check:** "Warum mussten proxy.py und download.py als Platzhalter angelegt werden?" → Antwort: "__init__.py reicht nicht allein" (fast richtig, aber Grund leicht korrigiert: main.py importiert diese Module direkt — fehlen sie, gibt es ImportError beim Start)

**Probleme:** git config war nicht gesetzt — user.email und user.name mussten lokal konfiguriert werden (pralat85@gmx.net / pralatse). gh CLI nicht installiert — GitHub-Repo manuell über website angelegt.

---

### Step 7: Schritt 3 — Werkzeuge-Toggles mit Beschreibungen

**Was gebaut wurde:**
- `frontend/js/tools.js` neu angelegt: `TOOLS_CONFIG`-Array mit allen 10 Werkzeugen (key, name, desc; pdfPrint zusätzlich mit `warning`-Feld), `renderToolsPanel()` rendert dynamisch `.tool-item`-Divs mit Toggle-Switches (`.toggle-label`/`.toggle-switch`/`.toggle-input`/`.toggle-slider` — wiederverwendete CSS-Klassen aus Item 6), Event-Listener setzt `wizardState.tools[key]` bei jedem Toggle-Klick, Warntext für pdfPrint als `<p class="tool-warning">`, einmaliger Aufruf `renderToolsPanel()` beim Script-Load
- `frontend/index.html` step-3-Panel ersetzt: Platzhalter durch Welcome-Text + `<div id="tools-list" class="tools-list">`, `<script src="/static/js/tools.js">` eingebunden
- `frontend/css/styles.css` ergänzt: `.tools-list` (flex column), `.tool-item` (padding + border-bottom, letztes ohne Border), `.tool-warning` (braun-orange, italic)

**Verifikation:** "1. check, 2. check, 3. check, 4. check, 5. check, alles smooth" — alle 5 Punkte bestätigt: 10 Toggles sichtbar, 6 aktiv/4 inaktiv korrekt, PDF-Druck-Warntext vorhanden, Toggle-Wechsel funktioniert, wizardState.tools in Konsole korrekt.

**Verständnis-Check:** "Warum funktioniert renderToolsPanel() beim Laden, obwohl Schritt 3 versteckt ist?" → Antwort: "tools.js wartet auf ein DOMContentLoaded-Event" — teilweise richtig (Script läuft nach HTML-Parsing), aber Kern-Grund ist: #tools-list existiert von Anfang an im DOM, showStep(1) setzt nur display:none, löscht keine Elemente. Kurze Korrektur gegeben.

**Probleme:** Keine.

---

### Step 8: Schritt 4 + /api/proxy — services.js, GetCapabilities-Backend, Layer-Liste, Drag & Drop

**Was gebaut wurde:**
- `routers/proxy.py` vollständig implementiert: Pydantic-Eingabemodell `ProxyRequest { url, type }`, URL-Validierung (http/https-Pflicht + private IP-Block via Regex), GetCapabilities-Parameter automatisch ergänzt via `urllib.parse`, `httpx.AsyncClient` mit 15s Timeout, XML-Parsing mit `xml.etree.ElementTree` — `_parse_wms()` und `_parse_wfs()` jeweils mit Namespace-Fallback (namespaced zuerst, dann plain), Fehlerbehandlung mit sprechenden HTTPException-Messages
- `frontend/js/services.js` neu angelegt: `GEOPORTAL_LINKS`-Mapping für alle 16 Bundesländer, `_addServiceBlock()` fügt Service-Block mit Typ-Auswahl/URL-Input/Buttons dynamisch hinzu (max. 3), `_fetchLayers()` async mit Spinner + Button-Disable während Loading, Layer-Liste via `_renderLayerList()` mit Checkboxen + Drag-Handles + SortableJS-Initialisierung, Fehleranzeige + Geoportal-Link des ersten gewählten Bundeslandes, ODIS-Explorer-Link bei WFS-Diensten
- `frontend/index.html` aktualisiert: step-4-Panel mit `#services-container` + `#add-service-btn`, SortableJS CDN vor den eigenen Scripts eingebunden, `<script src="/static/js/services.js">` am Ende
- `frontend/css/styles.css` erweitert: `.service-block`, `.service-header`, `.service-type-select`, `.service-url-input`-Override, `.service-remove-btn`, Spinner-Animation (`@keyframes spin`), Layer-Liste (`.layer-list`, `.layer-item`, `.drag-handle`, `.layer-title`, `.layer-abstract`), Fehler/ODIS-Link-Styles

**Verifikation:** "1. check, 2. check, 3. check, 4. check, 5. check, 6. check alles schick" — alle 6 Punkte bestätigt: Schritt 4 korrekt, Service-Block öffnet sich, echte WMS-URL (basemapde) liefert Layer-Liste, Drag & Drop funktioniert + wizardState korrekt, Fehlerfall zeigt Meldung, 3er-Limit blendet Button aus.

**Verständnis-Check:** "Warum sendet services.js die WMS-URL an /api/proxy statt direkt?" → Antwort: "Wegen CORS und Sicherheit" ✓ Richtig. CORS-Blocker im Browser + serverseitige IP-Validierung nicht im Browser erzwingbar.

**Probleme:** Keine.

---

### Step 10: Generatoren + /api/download + download.js — vollständiger ZIP-Download

**Was gebaut wurde:**
- `generators/config_json.py`: erzeugt `config.json` mit `portalConfig` (mapView inkl. CRS + Zoom-Optionen, tools im secondaryMenu, tree-Abschnitt, portalFooter als `urls`-Array) und `layerConfig` (baselayer: Basemap.de + bundeslandspezifische IDs; subjectlayer: Nutzer-Layer-IDs). Akzeptiert `baselayers` und `rest_services` als Parameter — Komoot-Such-ID wird dynamisch per URL-Matching aus `rest-services.json` gelesen statt hardcoded zu sein.
- `generators/config_js.py`: erzeugt `config.js` mit `namedProjections`. Fix: `wizardState.crs.selected` enthält EPSG-Strings, die vollständigen CRS-Objekte (inkl. proj4) stecken in `wizardState.crs.available` — Cross-Lookup nötig.
- `generators/services_json.py`: Basemap.de-Hardcode (farbe/grau) + bundeslandspezifische Layer aus `baselayers.json` + selektierte Nutzer-Layer aus `wizardState.services[].layers`. Layer-IDs mit "user_"-Präfix, Sonderzeichen durch "_" ersetzt. WFS bekommt `featureType` statt `layers`.
- `generators/index_html.py`: simpel — Standard-Masterportal-HTML mit `projectName` als `<title>`.
- `generators/readme_md.py`: Deployment-Anleitung mit Ordnerstruktur, Hinweis auf `mastercode/`-Verzeichnisebene, Konfigurationsübersicht-Tabelle.
- `routers/download.py`: lädt `baselayers.json` + alle Templates, ruft alle Generatoren auf, baut ZIP in Memory (`io.BytesIO` + `zipfile.ZipFile`), gibt `Response` mit `application/zip` zurück.
- `frontend/js/download.js`: POST auf `/api/download`, Lade-Zustand am Button, Blob-Download via `<a>`-Element, Fehleranzeige. Patches `window.showStep` (wie `preview.js`) um Zusammenfassung bei Schritt-6-Öffnung zu aktualisieren.
- `frontend/index.html` Step-6-Panel: Zusammenfassungstabelle, Download-Button, Info-Box mit ZIP-Inhalt. `download.js` als letztes Script eingebunden.
- `frontend/css/styles.css`: Download-spezifische Styles (`.download-summary-table`, `.btn-download`, `.download-status`, `.download-success/.error`, `.download-info-box`, `.download-file-list`).

**Verifikation:** ZIP wird heruntergeladen. `config.json` enthält korrekten `layerConfig`-Abschnitt mit Layer-IDs. `services.json` enthält Basemap.de + eingebundene Nutzer-Layer. Download funktioniert stabil.

**Bugs während Build:**
1. `config_js.py` crashte mit `AttributeError: 'str' object has no attribute 'get'` — `wizardState.crs.selected` enthält Strings, nicht Objekte. Fix: `available`-Array für Lookup verwenden.
2. `config.json` enthielt zunächst kein `layerConfig` → Layer im Themenbaum unsichtbar. Fix: `layerConfig.baselayer/subjectlayer.elements` mit allen generierten IDs ergänzt.
3. `serviceId` für Komoot-Suche war hardcoded — Fix: Generator liest ID dynamisch aus `rest-services.json` via URL-Pattern-Matching (`"komoot"` in URL).

**Verständnis-Check:** "Warum müssen Layer-IDs in layerConfig stehen, obwohl sie schon in services.json sind?" → Antwort: "services.json = Pool, layerConfig = Themenbaum" ✓ Richtig. services.json definiert den verfügbaren Katalog; layerConfig bestimmt was im Themenbaum erscheint.

**Sebastian flagged:** Zwei praxisrelevante Architektur-Lücken (layerConfig, REST-Service-ID-Sync) — starkes Masterportal-Domänenwissen angewendet.

---

### Step 9: Schritt 5 — Vorschau-Mockup mit Bundesland-Hintergrundbild

**Was gebaut wurde:**
- `frontend/js/preview.js` neu angelegt: `renderPreview()` liest `wizardState.bundeslaender[0]` → `.toLowerCase() + '.jpg'` als Hintergrundbild-URL, sammelt selektierte Layer aus `wizardState.services[].layers` für die linke Seitenleiste, filtert `TOOLS_CONFIG` (aus tools.js) gegen `wizardState.tools` für die rechte Seitenleiste; IIFE am Ende überschreibt `window.showStep` (Monkey-Patch) damit `renderPreview()` bei jedem Wechsel zu Schritt 5 ausgelöst wird
- `frontend/index.html` step-5-Panel ersetzt: Platzhalter durch `.preview-info-box` (automatisch konfiguriert), `.preview-mockup` als Drei-Spalten-Flex (linke Sidebar + Karte + rechte Sidebar), statische Shell-Elemente (`#preview-layer-list`, `#preview-map-area`, `#preview-tools-sidebar`), `<script src="/static/js/preview.js">` eingebunden
- `frontend/css/styles.css` erweitert: ~100 Zeilen Preview-Styles — `.preview-mockup` (460px Höhe, flex-row), `.preview-sidebar-left/.right`, `.preview-search-bar`, `.preview-section-label`, `.preview-layer-list/.item`, `.preview-map-area` (background center/cover), `.preview-map-hint` (dunkles Semi-Overlay), `.preview-tool-item`, `.preview-empty`

**Verifikation:** "Alles check ✓" — Bundesland-Bild erscheint, Tools rechts, Layer-Namen links, alle 4 Punkte in Ordnung.

**Verständnis-Check:** "Warum findet goNext() die gepatchte showStep?" → Antwort: "Global scope lookup" ✓ Richtig. showStep ist ein globaler Name — JavaScript sucht ihn bei jedem Aufruf neu in window. Nach dem Überschreiben durch das IIFE findet jeder spätere goNext-Aufruf automatisch die neue Version.

**Probleme:** Keine.

---

### Step 6: Schritt 2B — StartCenter-Karte, Zoom-Stufen-Editor, Layer-Pills-Toggle

**Was gebaut wurde:**
- `frontend/js/map.js` erweitert: `mapStartCenter`/`startCenterMarker`-Variablen, `initStartCenterMap()` (zweite Leaflet-Instanz, scrollWheelZoom aktiv, Click-Handler setzt Marker + `wizardState.startCenter`, zeigt Koordinatentext), `resetStartCenter()` (entfernt Marker, löscht Koordinatenanzeige, setzt `startCenter` zurück), `updateStartCenterVisibility()` (zeigt/versteckt `#startcenter-section` basierend auf Bundesland-Auswahl), `zoomStartCenterToSelection()` (analoger Zoom für zweite Karte), `renderZoomChips()` (rendert Maßstäbe als Chips mit ×-Button, aktualisiert `wizardState.zoomLevels`), Event-Listener für zoom-add-top/zoom-add-bottom und layer-pills-toggle
- `toggleBundesland()` aktualisiert: ruft jetzt `resetStartCenter()` + `updateStartCenterVisibility()` auf, initialisiert StartCenter-Karte mit 50ms Timeout nach Auswahl
- `patchShowStep()`-IIFE erweitert: initialisiert jetzt auch StartCenter-Karte (wenn Bundesland gewählt) und rendert Zoom-Chips
- `frontend/index.html` ergänzt: `#startcenter-section` (initial `display:none`) mit `#map-startcenter` und `#startcenter-coords`, `.zoom-panel` mit `#zoom-chips` + Buttons, `.toggle-row` mit Layer-Pills-Toggle (Checkbox + CSS-Slider)
- `frontend/css/styles.css` ergänzt: `.startcenter-section`, `.startcenter-map` (300px Höhe), `.startcenter-coords` (monospace), `.zoom-panel`, `.zoom-chips`, `.zoom-chip`, `.zoom-chip-remove`, `.zoom-actions`, vollständiger Toggle-Switch (`.toggle-row`, `.toggle-label`, `.toggle-name`, `.toggle-desc`, `.toggle-switch`, `.toggle-input`, `.toggle-slider`)

**Verifikation:** "1. check, 2. check, 3. check, 4. check, 5. check, 6. check, alles klappt richtig gut" — alle 6 Punkte bestätigt: StartCenter-Karte erscheint nach Bundesland-Auswahl vorgezoomt, Klick setzt Marker + Koordinaten, `wizardState.startCenter` korrekt, Bundesland-Wechsel setzt zurück, Zoom-Chips funktionieren mit +/- Buttons, Layer-Pills-Toggle aktualisiert `wizardState.layerPills`.

**Verständnis-Check:** "Warum wird der StartCenter auch beim Hinzufügen eines Bundeslandes zurückgesetzt?" → "Weil der vorherige Punkt außerhalb der neuen Auswahl liegen könnte" ✓ Richtig.

**Probleme:** Keine.

---

### Step 5: Schritt 2A — map.js: Leaflet-Karte, Bundesland-Polygone, Auswahl, CRS-Vorschlag

**Was gebaut wurde:**
- `main.py` ergänzt: `app.mount("/data", StaticFiles(directory="data"), name="data")` — damit kann der Browser `data/` per fetch() erreichen
- `data/crs_mapping.json` erstellt — alle 16 Bundesländer mit EPSG-Codes, proj4-Strings und primary-Flag (UTM 32N für westliche, UTM 33N für östliche Bundesländer; WGS 84 immer optional)
- `data/bundeslaender.geojson` erstellt — 16 vereinfachte Rechteck-Polygone in GeoJSON-Format; Renderreihenfolge nach Fläche (Bayern zuerst, Berlin/HH/HB zuletzt), damit kleine Bundesländer durch Click-Priorität erreichbar sind
- `frontend/js/map.js` neu angelegt: Leaflet-Karte mit OSM-Tiles auf Deutschland zentriert (lat 51.2, lng 10.4, zoom 6), GeoJSON-Polygone laden und rendern, Click-Toggle (selected/default Stil), Hover-Effekt, Tooltip mit Bundesland-Name, `wizardState.bundeslaender` aktualisieren, Zoom auf Auswahl per `fitBounds()`, CRS aus `crs_mapping.json` laden und deduplizieren, CRS-Panel rendern mit Checkboxen, `wizardState.crs.available/selected/primary` befüllen, StartCenter-Reset bei Bundesland-Wechsel, `showStep`-Wrapper für verzögerte Karten-Initialisierung
- `frontend/index.html` ergänzt: Leaflet CSS + JS CDN in `<head>`, step-2 Panel ersetzt (Kartencontainer, selected-summary, CRS-Panel mit crs-list), `<script src="/static/js/map.js">` eingebunden
- `frontend/css/styles.css` ergänzt: `.map-container` (420px Höhe), `.selected-summary`, `.crs-panel`, `.crs-list`, `.crs-item`, `.crs-label`, `.crs-checkbox`, `.crs-epsg`, `.crs-title`, `.crs-badge`, `.bundesland-tooltip`

**Verifikation:** "1. check, 2. check, 3. check, 4. check alles wie beschrieben. Richtig cool" — alle 4 Punkte bestätigt: Schritt 1 → 2 Navigation funktioniert, Karte sichtbar, Bayern-Klick → Hervorhebung + CRS-Panel mit EPSG:25832 primär, wizardState.bundeslaender korrekt in Konsole.

**Verständnis-Check:** "Leaflet braucht einen sichtbaren Container" ✓ Richtig. Leaflet liest offsetWidth/offsetHeight beim Start — ist der Container display:none, berechnet die Karte Dimensionen von 0×0.

**Probleme:** Keine. Vereinfachte Rechteck-Polygone statt BKG VG250-Daten — für den Wizard ausreichend, Klick-Funktionalität korrekt durch Renderreihenfolge (große Bundesländer zuerst, kleine zuletzt).

---

### Step 4: Schritt 1 vollständig — Projektname, Dummy-Logo, Footer-Felder

**Was gebaut wurde:**
- `frontend/assets/logo-dummy.png` erstellt — 220×60 px blauer Platzhalter (Python-generiertes PNG, #1a4a7a)
- `frontend/index.html` Step-1-Panel vollständig ersetzt: Willkommenstext, Projektname-Eingabefeld (Placeholder "Mein Projekt", `required-marker` *), Logo-Section mit `logo-dummy.png` + Hinweistext "Du kannst das Logo später durch dein eigenes ersetzen", Footer-Section mit drei optionalen Feldern (Kontakt-URL, Impressum-URL, Lizenz-URL) + optionaler Hinweistext; "Weiter"-Button initial `disabled`
- `frontend/js/wizard.js` ergänzt: `projectNameInput`-Listener (aktualisiert `wizardState.projectName` + setzt `next1Btn.disabled` je nach Leerzeichen-getrimmtem Wert), drei Footer-Listener (Kontakt, Impressum, Lizenz → `wizardState.footer`)
- `frontend/css/styles.css` ergänzt: `.btn-primary:disabled` (grau, not-allowed), `.form-group`, `.form-input` (inkl. Focus-Ring), `.required-marker`, `.logo-section`, `.logo-preview`, `.footer-section`, `.optional-hint`

**Verifikation:** "1. check, 2. check, 3. check, 4. check alles da und funktioniert wie beschrieben" — Button initial grau, wird blau bei Eingabe, `wizardState.footer` in Konsole befüllbar, Eingaben bleiben beim Vor-/Zurück-Navigieren erhalten.

**Verständnis-Check:** "Der Button wäre beim Laden aktiv, obwohl das Feld noch leer ist" ✓ Richtig. `disabled` im HTML setzt den Startzustand — wizard.js reagiert nur auf input-Events, nicht auf den initialen Zustand.

**Probleme:** Keine. `frontend/assets/`-Verzeichnis existierte noch nicht — Python-Skript legte es mit `os.makedirs` an.

---

### Step 3: wizard.js — wizardState, Navigation, Schritt-Indikator, Validierung, beforeunload

**Was gebaut wurde:**
- `frontend/js/wizard.js` neu angelegt: vollständiges `wizardState`-Objekt (alle Felder aus dem Spec-Datenmodell inkl. tools, services, crs, footer, zoomLevels), `showStep(n)`-Funktion (setzt alle Panels auf `display:none`, zeigt nur Panel n, aktualisiert Schritt-Indikator), Event-Listener für alle 5 "Weiter"-Buttons und 5 "Zurück"-Buttons, Pflichtfeld-Validierung (Schritt 1→2: `projectName` nicht leer; Schritt 2→3: `bundeslaender.length >= 1`), `beforeunload`-Listener, initialer `showStep(1)`-Aufruf
- `frontend/index.html` ergänzt: `<script src="/static/js/wizard.js">` vor `</body>` eingebunden

**Verifikation:** "2. check, 3. check, 4. check, 5. check, läuft alles wie beschrieben" — alle 5 Punkte bestätigt: nur Schritt 1 beim Laden sichtbar, Alert bei leerem Namen, Schritt-Wechsel per Konsole funktioniert, Zurück-Navigation funktioniert, beforeunload-Warnung erscheint.

**Verständnis-Check:** "Warum steht `showStep(1)` am Ende von wizard.js?" → Richtig: "Alle 6 Panels wären beim Laden sichtbar" — kein CSS versteckt die Panels, erst showStep() setzt display:none. ✓

**Probleme:** Keine.

---

### Step 2: Frontend-Grundgerüst — index.html mit 6 Schritt-Panels + styles.css

**Was gebaut wurde:**
- `frontend/index.html` komplett ersetzt: Header mit `.wizard-header` + `#step-indicator`, 6 `<section>`-Elemente (`id="step-1"` bis `id="step-6"`), jede Section mit `<h2>`, Inhalts-Platzhalter, `.step-nav` mit `.nav-left`/`.nav-right`-Struktur; Schritt 1 hat nur "Weiter", Schritt 6 hat nur "Zurück", alle anderen haben beide Buttons
- `frontend/css/styles.css` neu angelegt: Desktop-Layout (`min-width: 1024px`), professionelles Behörden-Blau (`#1a4a7a`), sticky Header, alle 6 Panels sichtbar (kein `display: none`), Button-Styling (primary + secondary), `space-between`-Layout für Navigation

**Verifikation:** "es ist alles zu sehen und das Blau gefällt mir. Fehlermeldungen in rot sehe ich nicht. Nur diese Meldung: Failed to connect to ATBC background." — Browser-Erweiterungs-Meldung, kein Code-Fehler. Alle 6 Panels sichtbar, Layout funktioniert.

**Verständnis-Check:** "Warum lautet der CSS-Pfad `/static/css/styles.css` statt `/css/styles.css`?" → Richtig beantwortet: "FastAPI mountet frontend/ als /static/" ✓

**Probleme:** Keine. `frontend/css/`-Verzeichnis existierte noch nicht — Write-Tool legte es beim Erstellen der Datei automatisch an.

---

## /checklist

**Build-Präferenzen:**
- Modus: Schritt-für-Schritt — bewusste Entscheidung, Sebastian will verstehen, nicht nur bauen; Begründung: "Spätestens wenn irgendetwas hinzukommen soll, ist es besser wenn ich verstehe, was da im Einzelnen vor sich geht"
- Verständnis-Checks: Ja — Sebastian sofort einverstanden
- Verifikation: Ja nach jedem Item — "Einen Test nach jedem Schritt finde ich sehr sinnvoll"
- Git: Nach jedem Item, Sebastian: "Unbedingt Git einsetzen"
- Check-in-Kadenz: Learning-driven

**Sequenzierungs-Logik:**
- Sebastian startete mit Datenvorbereitung (baselayers.json) — richtiger Instinkt: Daten-Blocker früh erkennen
- Bei Code-Sequenz zunächst auf Zeilen-Ebene gedacht ("Imports zuerst") — nach Nachfrage auf Komponenten-Ebene gehoben: "Server muss zuerst laufen"
- Erkannte selbst: ohne laufenden Server kann nichts getestet werden → main.py ist Item 1
- Gesamtsequenz (Items 0–12) ohne Widerspruch akzeptiert

**Checkliste:**
- 12 Build-Items + 1 Datenvorbereitung (Item 0)
- Item 0: Keine Code-Aufgabe — 3 Datei-Vorbereitungen (baselayers.json, 16 OSM-Screenshots, Templates kopieren)
- Schritt 2 in zwei Items aufgeteilt (2A: Karte + Bundesland-Auswahl; 2B: StartCenter + Zoom + Layer-Pills) — zu groß für ein Item
- Item 8 (services.js + /api/proxy) ist das komplexeste Item — eng gekoppelt, sinnvoll zusammen
- Geschätzte Dauer pro Item: 25–40 Minuten

**Devpost-Submission:**
- Wow-Moment klar identifiziert: Schritt 5 (Vorschau) — "Ich habe das jetzt konfiguriert und das ist es, was mich persönlich weiterbringt"
- Key Screenshot: Vorschau-Panel mit Bundesland-Hintergrundbild
- GitHub: Konto vorhanden, möchte Integration automatisiert — wird als Teil von Item 1 eingerichtet

**Deepening Rounds:** 0 — Sebastian wollte direkt zur Checkliste. Klare, pragmatische Entscheidung nach dem Gutcheck ("klingt nachvollziehbar").

**Aktives Steuern:** Sebastian hat die Datenvorbereitung selbst als erste Priorität erkannt — proaktive Risikoerkennung. Begründung für Schritt-für-Schritt war eigenständig und durchdacht. Keine passiven Zustimmungen.

## /spec

**Technische Entscheidungen:**
- Stack: FastAPI (Python) + Vanilla HTML/CSS/JS + Leaflet.js 1.9.4 + SortableJS
- Kein Frontend-Framework — bewusste Entscheidung, Wizard ist sequenzielles Formular ohne Framework-Bedarf
- Deployment: Ionos VPS + eigene Domain (nicht Railway/Render) — Sebastian hat bestehenden VPS, kein Cold-Start, keine Nutzungslimits; sofort als professionelle Lösung priorisiert
- CRS proj4-Strings: hardcoded Lookup-Tabelle (Option A) statt epsg.io-API → ausfallsicher
- State-Persistenz: beforeunload-Warnung statt localStorage — reicht für Use Case, keine Komplexität
- Vorschau-Hintergründe: statische OSM-Screenshots (16 Dateien) — einheitlicher Look, klare Lizenz
- Desktop-first, min-width 1024px — Zielgruppe konfiguriert am PC, mobile nicht zielführend

**Offene Fragen aus dem PRD, geklärt:**
1. Default-Werkzeuge: Legende, Ansicht teilen, Messen, Koordinaten-Werkzeug, Zeichnen, WMS hinzufügen (Sebastian ergänzte Zeichnen + WMS hinzufügen)
2. Schritt 3 (Portal-Layout) gestrichen — kein eigener Wizard-Schritt, Wizard jetzt 6 Schritte
3. OLLAMA-Check: nicht im Kern-Scope, bleibt in "mehr Zeit"-Liste

**Wizard-Architektur (Kernprinzip):** wizardState-Objekt lebt im Browser, Server hat keinen Zustand — nur 2 API-Aufrufe: /api/proxy (GetCapabilities) und /api/download (ZIP-Generierung). Sebastian bestätigte: "Der Browser ist das Gehirn."

**Confidence:** Sebastian war bei allen Technologie-Entscheidungen sehr klar und schnell. Hat aktiv entschieden, nicht passiv zugestimmt. Besonders der VPS-Hinweis war sein eigener Input — proaktive Ressourcen-Einbringung.

**Deepening Rounds:** 1 Runde — 4 Fragen:
1. Browser-Reload → beforeunload (klare, schnelle Entscheidung)
2. Proj4-Strings → Option A Lookup-Tabelle ("ausfallsicher, weil die Daten vorliegen")
3. Vorschau-Hintergründe → OSM-Screenshots ("einheitlicher Look, keine Lizenzprobleme")
4. Desktop vs. Mobile → Desktop-only ("wer das Masterportal einrichtet, macht das am PC")

**Aufgaben vor dem Build (nicht blockierend, aber früh starten):**
- baselayers.json: Bundesland-spezifische Hintergrundkarten recherchieren
- 16 OSM-Screenshots erstellen
- rest-services.json + style_v3.json aus echtem Projekt als Vorlagen sichern

## /prd

**Gegenüber dem Scope hinzugekommen:**
- Kartenbasiskonfiguration als eigener Block: Zoom-Stufen (nur Maßstäbe, kein Resolution-Wert), Layer-Pills An/Aus, StartCenter per Karten-Klick — alle drei aus der echten config.json abgeleitet
- Bundesland-Polygone als vordefinierte Auswahl (statt freiem Polygon-Zeichnen) — Sebastians eigene Idee, deutlich einfacher
- Mehrere Bundesländer auswählbar → alle verfügbaren CRS werden zusammengeführt
- StartCenter wird auf ausgewähltes Bundesland vorgezoomt — Verbindung zwischen Schritt 2 und Schritt 3 erkannt
- Pflichtfelder: Projektname (Placeholder "Mein Projekt") + mindestens ein Bundesland
- Footer als optionaler, übersprungbarer Block
- Dummy-Logo als Blocker-Vermeidung — Sebastians proaktive Entscheidung, die Nutzer-Abbrüche verhindert
- Layer-Auswahl: Titel + Abstract (nicht technischer Name), Drag-&-Drop-Sortierung, Suche in der Layer-Liste
- ODIS WFS-Explorer als Referenz-Link im Dienste-Schritt
- Fehlerbehandlung: Link auf Geoportal des gewählten Bundeslandes bei URL-Fehler
- ZIP-Struktur: vollständiges Paket (config.json, config.js, index.html, services.json, rest-services.json, style_v3.json) mit korrekter Ordnerstruktur entsprechend der relativen Pfade in config.js
- README.md im ZIP mit Deployment-Anleitung
- Basemap.de als bundesweiter Standard-Hintergrund + Bundesland-spezifische Hintergrundkarten als Preset

**"Was passiert wenn..."-Momente, die Sebastian überrascht haben:**
- Mehrere Bundesländer → CRS-Konflikt: Sebastian erkannte sofort, dass Masterportal mehrere namedProjections unterstützt — kluge Antwort
- Bundesland-Wechsel beim Zurückgehen → StartCenter zurücksetzen, Rest behalten: klare, logische Entscheidung
- ZIP-Struktur: relativen Pfade aus config.js müssen im ZIP gespiegelt werden — Sebastian bestätigte sofort
- KI-gestützte Filter-Konfiguration: Sebastian war begeistert von der Idee, erkannte aber selbst, dass es über den Kern-Scope hinausgeht

**Scope-Guard-Momente:**
- Filter-Werkzeug: Sebastian wollte es mit KI-Hilfe konfigurierbar machen → als Kern-Feature zurückgewiesen → für "mehr Zeit"-Liste verschoben. Keine Gegenwehr, sofortige Zustimmung.
- "Bestehende Konfiguration bearbeiten"-Modus: Neue Idee von Sebastian → sofort als Scope-Erweiterung erkannt und für später zurückgestellt.

**Deepening Rounds:** 1 Runde — Sebastian wollte eine weitere Vertiefung. Aus der Runde kamen: ZIP-README bestätigt, ZIP-Ordnerstruktur geklärt, Bundesland-spezifische Hintergrundkarten als Daten-Aufgabe identifiziert, Layer-Suche + WFS-Explorer-Link ergänzt.

**Aktives Steuern:** Sehr stark. Sebastian hat an mehreren Stellen den Wizard aktiv weiterentwickelt (Bundesland-Polygone statt freiem Zeichnen, Dummy-Logo-Lösung, KI für Filter). Hat aber auch klar priorisiert, wenn Komplexität drohte zu wachsen. Die config.json aus dem realen Projekt war ein entscheidender Kontext-Beitrag.

## /scope

**Ideenentwicklung:** Sebastian kam mit einer bereits gut durchdachten Idee: browser-basierter Wizard zur Masterportal-Konfiguration mit Download-Output. Die Grundstruktur (Wizard → Service-Integration → Download) stand von Anfang an fest.

**Schlüsselentscheidungen:**
- Output = ZIP-Paket mit JSON-Konfigurationsdateien (nicht eine laufende Instanz) — Sebastian hat das selbst klar abgegrenzt
- KI (OLLAMA) nur gezielt einsetzen: WMS/WFS-Parsing und optionaler Chat-Feintuning — nicht für den gesamten Wizard-Flow
- Regionale Service-Datenbank rausgeschnitten: Sebastian erkannte selbst, dass er keine funktionierende öffentliche API kannte — proaktive Scope-Bereinigung
- Live-Vorschau als Iframe-Mockup (kein echtes Masterportal) — realistisch und ausreichend

**Pushback / Schärfung:** Die Frage "Was geniert das Tool am Ende?" hat den Output sofort geklärt. Die Frage nach der regionalen Service-API hat eine versteckte Komplexitätsfalle aufgedeckt, die Sebastian ohne Zögern aus dem Scope gestrichen hat.

**Deepening Rounds:** Keine — Sebastian wollte direkt zum Dokument. Die Pflichtfragen haben bereits ausreichend Kontext geliefert.

**Aktives Steuern:** Sebastian hat stark eigenverantwortlich gesteuert. Er hat die KI-Rolle selbst eingeschränkt ("nicht überall KI") und die Cuts selbst priorisiert. Keine passiven Zustimmungen — klare, begründete Entscheidungen.

## /onboard

**Technische Erfahrung:** Python-Grundlagen aus Kursen, kein Erfahrung mit größeren Projekten. Starke Domänenkenntnisse im Masterportal (JSON-Configs, GeoJSON, Styling, Dienste einbinden). Beginner-Level im Coding, aber kein absoluter Neuling.

**Lernziele:** Möchte lernen, wie man ein Projekt strukturiert plant, bevor man mit dem Coden anfängt — insbesondere Technologieauswahl und Feature-Priorisierung. Sieht den Planungsprozess als Kernkompetenz, die er mitnehmen will.

**Kreative Sensibilität:** Schätzt durchdachte, tiefe Tools (Journalit, Bild-In), reagiert aber allergisch auf verschachtelte Komplexität. Markdown-affin. KI-Tool-Enthusiast. Flüssige, gut ausgeführte Erfahrungen zählen mehr als Feature-Fülle.

**SDD-Vorerfahrung:** Keine. Klassisches "erst loslaufen, dann planen"-Muster — hat mehrfach zu Neustarts geführt. Ist sich dessen bewusst und motiviert, das zu ändern.

**Energie und Engagement:** Reflektiert und offen. Hat den Wert des Prozesses bereits im Onboarding erkannt ("Ich habe ehrlich gesagt jetzt schon etwas gelernt"). Kommuniziert auf Deutsch.
