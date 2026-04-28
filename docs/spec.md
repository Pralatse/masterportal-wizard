# Masterportal Konfigurations-Assistent — Technical Spec

## Stack

| Komponente | Technologie | Version | Docs |
|---|---|---|---|
| Backend | [FastAPI](https://fastapi.tiangolo.com/) | 0.136.1 | Python 3.10+ erforderlich |
| ASGI-Server | [uvicorn](https://www.uvicorn.org/) | aktuell | Produktionsbetrieb |
| HTTP-Client | [httpx](https://www.python-httpx.org/) | aktuell | Async GetCapabilities-Abruf |
| XML-Parser | `xml.etree.ElementTree` | built-in | Teil der Python-Standardbibliothek |
| ZIP-Generator | `zipfile` | built-in | Teil der Python-Standardbibliothek |
| Frontend | Vanilla HTML5 / CSS3 / JS (ES6+) | — | Kein Framework, absichtlich |
| Karte | [Leaflet.js](https://leafletjs.com/) | 1.9.4 stabil | 2.0-Alpha noch nicht verwenden |
| Drag & Drop | [SortableJS](https://sortablejs.github.io/Sortable/) | aktuell | Layer-Sortierung |
| Reverse Proxy | nginx | aktuell | Produktionsbetrieb |
| SSL | Let's Encrypt (certbot) | — | Kostenloses HTTPS |

**Warum kein Frontend-Framework:** Der Wizard ist ein sequenzielles Formular mit einem zentralen State-Objekt. Kein Routing, keine komplexen Komponenten-Hierarchien — Vanilla JS reicht aus und hält die Komplexität niedrig.

---

## Runtime & Deployment

**Entwicklung:** `uvicorn main:app --reload` → `http://localhost:8000`

**Produktion:**
- Ionos VPS (Linux)
- nginx als Reverse Proxy (Port 80/443 → Port 8000)
- uvicorn als ASGI-Server (systemd-verwalteter Prozess)
- Let's Encrypt für HTTPS
- Eigene Domain (Sebastians Ionos-Domain)

**Mindestanforderung Endgerät:** Desktop oder Laptop, Mindestbreite 1024px. Keine Optimierung für Tablet oder Smartphone — die Zielgruppe konfiguriert das Masterportal am PC.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Browser (Nutzer)                            │
│                                                                     │
│  index.html ─── wizard.js ─── map.js ─── services.js ─── download.js│
│                     │                                               │
│              wizardState { }   ←── zentrales Datenobjekt            │
│                     │                                               │
└─────────────────────┼───────────────────────────────────────────────┘
                      │ API-Aufrufe (nur 2 Momente)
          ┌───────────┼───────────────┐
          │           │               │
          ▼           ▼               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    FastAPI (main.py)                                 │
│                                                                     │
│  GET  /              → liefert frontend/index.html                  │
│  POST /api/proxy     → ruft WMS/WFS GetCapabilities ab              │
│  POST /api/download  → generiert und gibt ZIP zurück                │
│                                                                     │
│  generators/         → Python-Funktionen erzeugen Config-Dateien    │
│  data/               → CRS-Tabelle, GeoJSON, Baselayer-Daten        │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ HTTP (nur für /api/proxy)
                               ▼
                    ┌──────────────────────┐
                    │  WMS / WFS Dienst    │
                    │  (externe Server,    │
                    │   Behörden-GDI)      │
                    └──────────────────────┘
```

**Datenflussprinzip:** `wizardState` lebt ausschließlich im Browser. Der Server hat keinen Sitzungszustand. Beim `/api/proxy`-Aufruf sendet der Browser die URL, bekommt die Layer-Liste zurück und aktualisiert `wizardState`. Beim `/api/download`-Aufruf sendet der Browser den gesamten `wizardState`, bekommt die ZIP-Datei zurück.

---

## Frontend

### wizard.js — State Management & Schritt-Navigation

Implementiert `prd.md > Epic 8: Wizard-Navigation` sowie die Pflichtfeld-Validierung aus `prd.md > Epic 1`.

**Aufgaben:**
- Definiert und hält das `wizardState`-Objekt (vollständiges Schema: siehe Abschnitt *Data Model*)
- Steuert, welches Step-Panel sichtbar ist (`showStep(n)`)
- Validiert Pflichtfelder vor jedem Schritt-Wechsel:
  - Schritt 1 → 2: `wizardState.projectName` muss nicht leer sein
  - Schritt 2 → 3: `wizardState.bundeslaender.length >= 1`
- Rendert den Schritt-Indikator ("Schritt 2 von 6")
- Setzt beim Bundesland-Wechsel `wizardState.startCenter` zurück (alle anderen Felder behalten)
- Registriert `beforeunload`-Event-Listener, der eine Browser-Warnung auslöst, sobald Eingaben gemacht wurden

```javascript
window.addEventListener('beforeunload', (e) => {
  if (wizardState.projectName || wizardState.bundeslaender.length > 0) {
    e.preventDefault();
  }
});
```

### map.js — Leaflet-Karte & Bundesland-Auswahl

Implementiert `prd.md > Epic 2: Region und Kartenbasiskonfiguration` (Bundesland-Auswahl, StartCenter).

**Aufgaben:**
- Initialisiert Leaflet-Karte auf Deutschland-Übersicht
- Lädt `bundeslaender.geojson` und rendert alle 16 Bundesland-Polygone
- Klick auf Polygon: togglet Auswahl, aktualisiert `wizardState.bundeslaender`
  - Ausgewählt: Polygon hervorgehoben (Farbe/Opacity)
  - Beim ersten Klick: CRS-Vorschlag aus `crs_mapping.json` laden → `wizardState.crs` befüllen
  - Karte zoomt auf alle ausgewählten Bundesländer
- Klick auf die Karte im StartCenter-Panel: setzt `wizardState.startCenter`, zeigt Marker
- Bei Bundesland-Wechsel: Marker entfernen, `wizardState.startCenter = { lat: null, lng: null }`

**Zwei Karten-Instanzen:**
1. Bundesland-Auswahl (Schritt 2, oberer Bereich)
2. StartCenter-Karte (Schritt 2, unterer Bereich) — vorgezoomt auf ausgewählte Bundesländer

### services.js — WMS/WFS Dienste & Layer-Auswahl

Implementiert `prd.md > Epic 5: Geodatendienste einbinden`.

**Aufgaben:**
- Rendert Dienst-Blöcke (max. 3; "+"-Button bis Limit erreicht)
- Pro Block: Typ-Auswahl (WMS/WFS), URL-Eingabefeld, Lade-Indikator
- Bei URL-Bestätigung: `POST /api/proxy` aufrufen mit `{ url, type }`
- Erfolg: Layer-Liste rendern (Titel + Abstract, Checkbox, Drag-Handle)
  - SortableJS auf Layer-Liste initialisieren
  - Bei WFS: ODIS-Explorer-Link einblenden
- Fehler: Fehlermeldung + Link zum Geoportal des gewählten Bundeslandes einblenden
- Layer entfernen: Checkbox-Klick oder "×"-Button
- Layer-Reihenfolge: per Drag & Drop (SortableJS) oder Pfeiltasten
- Änderungen sofort in `wizardState.services[n].layers` spiegeln

### download.js — Download auslösen

Implementiert `prd.md > Epic 7: Download und Deployment`.

**Aufgaben:**
- "Download"-Button: sendet `POST /api/download` mit dem gesamten `wizardState` als JSON
- Zeigt Lade-Indikator während der Server das ZIP generiert
- Bei Antwort: Browser-Download des ZIP auslösen (Blob-Download via `<a>` element)
- Bei Fehler: Fehlermeldung anzeigen

---

## Backend

### main.py — App-Einstiegspunkt

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from routers import proxy, download

app = FastAPI()
app.include_router(proxy.router, prefix="/api")
app.include_router(download.router, prefix="/api")
app.mount("/static", StaticFiles(directory="frontend"), name="static")

@app.get("/")
def root():
    return FileResponse("frontend/index.html")
```

Alle Dateien unter `frontend/` werden als statische Dateien serviert. `index.html` wird für `/` zurückgegeben.

### routers/proxy.py — GetCapabilities-Proxy

Implementiert die technische Grundlage für `prd.md > Epic 5`.

**Endpunkt:** `POST /api/proxy`

```
Eingehend:  { "url": "https://...", "type": "WMS" | "WFS" }
Ausgehend:  { "layers": [ { "name": "...", "title": "...", "abstract": "..." } ] }
Fehler:     HTTP 422 + { "error": "..." }
```

**Ablauf:**
1. URL validieren: muss `http://` oder `https://` beginnen, keine privaten IP-Ranges (Sicherheit)
2. GetCapabilities-Parameter anhängen falls fehlend:
   - WMS: `?SERVICE=WMS&REQUEST=GetCapabilities`
   - WFS: `?SERVICE=WFS&REQUEST=GetCapabilities`
3. `httpx.AsyncClient` ruft URL ab (Timeout: 15 Sekunden)
4. XML-Response parsen mit `xml.etree.ElementTree`:
   - WMS: `<Layer>`-Elemente mit Kind-`<Name>`, `<Title>`, `<Abstract>`
   - WFS: `<FeatureType>`-Elemente mit `<Name>`, `<Title>`, `<Abstract>`
5. Liste zurückgeben

**WMS XML-Namespace-Beispiel:**
```python
ns = {'wms': 'http://www.opengis.net/wms'}
layers = root.findall('.//wms:Layer[wms:Name]', ns)
```

### routers/download.py — ZIP-Generator

Implementiert `prd.md > Epic 7`.

**Endpunkt:** `POST /api/download`

```
Eingehend:  { wizardState (vollständig) }
Ausgehend:  ZIP-Datei (application/zip, Dateiname: [projectName].zip)
```

**Ablauf:**
1. `wizardState` als Pydantic-Modell validieren
2. Alle Generators aufrufen:
   - `config_json.py` → `config.json`
   - `config_js.py` → `config.js`
   - `services_json.py` → `services.json`
   - `index_html.py` → `index.html`
   - `readme_md.py` → `README.md`
3. Statische Vorlagen kopieren:
   - `templates/rest-services.json` → unverändert übernehmen
   - `templates/style_v3.json` → unverändert übernehmen
   - `templates/newsFeedPortalAlerts.json` → unverändert übernehmen
4. Alle Dateien in ZIP mit korrekter Ordnerstruktur packen (siehe ZIP-Layout unten)
5. ZIP als `StreamingResponse` zurückgeben

**ZIP-Ordnerstruktur** (spiegelt `config.js`-Pfade):
```
[projektName]/
  config.json
  config.js
  index.html
  resources/
    newsFeedPortalAlerts.json
Portal_Allgemein/
  resources/
    services.json
    rest-services.json
    style_v3.json
README.md
```

---

## Generators

Alle Generators sind reine Python-Funktionen: `def generate_X(wizard_state: dict) -> str`.
Sie erzeugen einen String (JSON oder HTML/JS), der dann in das ZIP gepackt wird.

### generators/config_json.py

Erzeugt die Haupt-Portalkonfiguration. Implementiert `prd.md > Epic 2, 3, 4`.

Wesentliche Mapping-Logik:
- `mapView.epsg` ← `wizardState.crs.primary`
- `mapView.startCenter` ← `[wizardState.startCenter.lng, wizardState.startCenter.lat]`
- `mapView.options.scales` ← `wizardState.zoomLevels`
- `mapView.options.resolutions` ← automatisch berechnet aus Scales (Formel: `scale / (0.00028 * 1000)`)
- `layerPills.active` ← `wizardState.layerPills`
- `mainMenu.sections[].elements[]` ← nur Tools mit `true` im `wizardState.tools`
- `portalFooter` ← nur befüllen wenn `wizardState.footer`-Felder nicht leer

Vorlage-Struktur orientiert sich an `C:\Users\sebas\Documents\BA_Spandau\01_Masterportal\aktueller_Stand\Produktion\2025-0001\config.json`.

### generators/config_js.py

Erzeugt die technische Einstiegskonfiguration. Implementiert `prd.md > Epic 7`.

Wesentliche Mapping-Logik:
- `namedProjections` ← aus `crs_mapping.json` für alle `wizardState.crs.selected` CRS
- Pfade: hardcoded relative Pfade entsprechend ZIP-Ordnerstruktur
  - `layerConf: "../Portal_Allgemein/resources/services.json"`
  - `restConf: "../Portal_Allgemein/resources/rest-services.json"`
  - `styleConf: "../Portal_Allgemein/resources/style_v3.json"`

### generators/services_json.py

Erzeugt die Layer-Dienste-Liste. Implementiert `prd.md > Epic 7`.

Bestandteile:
1. Basemap.de-Dienste (bundesweit, farbig + s/w) — hardcoded, immer enthalten
2. Bundesland-spezifische Hintergrundkarten — aus `baselayers.json` für `wizardState.bundeslaender`
3. Nutzer-Dienste — aus `wizardState.services[].layers` (nur ausgewählte Layer)

Layer-IDs: beschreibende Strings (z.B. `"basemap_de_farbe"`, `"berlin_stadtplan"`), keine numerischen IDs.

### generators/index_html.py

Simpel: Standard-Masterportal-`index.html`-Vorlage, `<title>` wird durch `wizardState.projectName` ersetzt.

### generators/readme_md.py

Erzeugt eine `README.md` im ZIP mit:
- Welche Datei in welchen Ordner gehört
- Explizit: `mastercode/` muss auf derselben Verzeichnisebene liegen wie `[Projektname]/` und `Portal_Allgemein/`
- Deployment-Schritte in einfacher Sprache

---

## Data Model

### wizardState (JavaScript-Objekt im Browser)

```javascript
const wizardState = {
  // Schritt 1
  projectName: "",
  footer: { contact: "", imprint: "", license: "" },

  // Schritt 2
  bundeslaender: [],            // z.B. ["Berlin", "Brandenburg"]
  crs: {
    available: [],              // auto aus crs_mapping.json
    selected: [],               // Nutzer-Auswahl (default = available)
    primary: ""                 // erstes Element, für mapView.epsg
  },
  startCenter: { lat: null, lng: null },
  zoomLevels: [500000, 250000, 150000, 100000, 60000, 30000, 15000, 7500, 3500, 1500],
  layerPills: true,

  // Schritt 3
  tools: {
    legend: true,
    shareView: true,
    measure: true,
    coordToolkit: true,
    draw: true,
    addWMS: true,
    fileImport: false,
    scaleSwitcher: false,
    bufferAnalysis: false,
    pdfPrint: false
  },

  // Schritt 4
  services: [
    // max. 3 Einträge
    {
      id: "uuid-...",
      type: "WMS",              // oder "WFS"
      url: "",
      status: "idle",          // "idle" | "loading" | "success" | "error"
      layers: [
        {
          name: "",            // technischer Name (intern, nicht angezeigt)
          title: "",           // angezeigt
          abstract: "",        // angezeigt
          selected: true,
          order: 0             // für Drag-&-Drop-Sortierung
        }
      ],
      error: null
    }
  ]
}
```

### data/bundeslaender.geojson

GeoJSON mit allen 16 Bundesland-Polygonen. Quelle: [BKG VG250-Datensatz](https://gdz.bkg.bund.de/) (Bundesamt für Kartographie und Geodäsie), kostenlos, amtlich.

Jedes Feature hat mindestens:
```json
{
  "type": "Feature",
  "properties": { "name": "Berlin" },
  "geometry": { ... }
}
```

### data/crs_mapping.json

Lookup-Tabelle: Bundesland → verfügbare CRS mit proj4-Strings. Hardcoded, kein externer API-Aufruf.

```json
{
  "Berlin": [
    {
      "epsg": "EPSG:25833",
      "title": "UTM 33N (ETRS89)",
      "proj4": "+proj=utm +zone=33 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs",
      "primary": true
    },
    {
      "epsg": "EPSG:4326",
      "title": "WGS 84 (geographisch)",
      "proj4": "+proj=longlat +datum=WGS84 +no_defs",
      "primary": false
    }
  ],
  "Bayern": [
    {
      "epsg": "EPSG:25832",
      "title": "UTM 32N (ETRS89)",
      "proj4": "+proj=utm +zone=32 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs",
      "primary": true
    },
    {
      "epsg": "EPSG:25833",
      "title": "UTM 33N (ETRS89)",
      "proj4": "+proj=utm +zone=33 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs",
      "primary": false
    },
    {
      "epsg": "EPSG:4326",
      "title": "WGS 84 (geographisch)",
      "proj4": "+proj=longlat +datum=WGS84 +no_defs",
      "primary": false
    }
  ]
  // ... alle 16 Bundesländer
}
```

UTM-Zonen nach Bundesland:
- **EPSG:25832 (UTM 32N):** BW, BY, HB, HH, HE, NI, NRW, RP, SL, SH + anteilig BB, MV, SN, ST, TH
- **EPSG:25833 (UTM 33N):** BE, BB, MV, SN, ST, TH + anteilig BY
- **EPSG:4326** ist immer optional verfügbar

### data/baselayers.json

Bundesland-spezifische Hintergrundkarten als Masterportal-Layer-Objekte. **Offene Aufgabe vor dem Build** — Dienste müssen je Bundesland recherchiert werden (Landesgeoportale).

Format:
```json
{
  "Berlin": [
    {
      "id": "berlin_stadtplan",
      "typ": "WMS",
      "url": "https://...",
      "layers": "...",
      "name": "Berlin Stadtplan"
    }
  ]
}
```

---

## Wizard-Schritte & PRD-Mapping

| Schritt | Titel | PRD-Epic | Pflichtfeld? |
|---|---|---|---|
| 1 | Willkommen & Projektname | Epic 1 | Projektname |
| 2 | Region & Karteneinstellungen | Epic 2 | Bundesland (min. 1) |
| 3 | Werkzeuge | Epic 4 | Nein |
| 4 | Geodatendienste | Epic 5 | Nein (optional) |
| 5 | Vorschau | Epic 6 | — |
| 6 | Download | Epic 7 | — |

**Step 3 (Portal-Layout) aus `prd.md`** wird nicht als eigener Wizard-Schritt umgesetzt. Die Standardkonfiguration (Controls, Suche, Themenbaum) wird in Schritt 5 (Vorschau) als "automatisch konfiguriert"-Liste angezeigt.

---

## File Structure

```
masterportal-wizard/
├── main.py                           # FastAPI: App, Router, statische Dateien
├── routers/
│   ├── __init__.py
│   ├── proxy.py                      # POST /api/proxy
│   └── download.py                   # POST /api/download
├── generators/
│   ├── __init__.py
│   ├── config_json.py                # Erzeugt config.json
│   ├── config_js.py                  # Erzeugt config.js (namedProjections)
│   ├── services_json.py              # Erzeugt services.json
│   ├── index_html.py                 # Erzeugt index.html
│   └── readme_md.py                  # Erzeugt README.md
├── data/
│   ├── bundeslaender.geojson         # BKG VG250 — 16 Bundesland-Polygone
│   ├── crs_mapping.json              # Bundesland → CRS + proj4-Strings
│   └── baselayers.json               # Bundesland-spezifische Hintergrundkarten
├── templates/                        # Statische Vorlagen (unveränderlich ins ZIP)
│   ├── rest-services.json
│   ├── style_v3.json
│   └── newsFeedPortalAlerts.json
├── frontend/
│   ├── index.html                    # Wizard (alle 6 Schritte als Panels)
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── wizard.js                 # State, Navigation, Validierung
│   │   ├── map.js                    # Leaflet, Bundesland-Auswahl, StartCenter
│   │   ├── services.js               # Dienste, API-Aufrufe, Layer-Liste
│   │   └── download.js               # ZIP-Download auslösen
│   └── assets/
│       ├── logo-dummy.png
│       └── preview-maps/
│           ├── berlin.jpg            # OSM-Screenshot Berlin
│           ├── bayern.jpg
│           └── ...                   # 16 Dateien gesamt
├── requirements.txt                  # fastapi, uvicorn, httpx, python-multipart
├── docs/                             # Hackathon-Artefakte
│   ├── scope.md
│   ├── prd.md
│   └── spec.md
└── process-notes.md
```

---

## Key Technical Decisions

**1. Vanilla JS statt Framework**
Entschieden: kein React, Vue oder ähnliches. Begründung: Der Wizard ist ein sequenzielles Formular ohne Routing oder komplexe Komponentenbäume. Vanilla JS hält den Build einfach und für einen Beginner nachvollziehbar. Akzeptierter Tradeoff: bei zukünftiger Erweiterung (z.B. Edit-Mode) könnte ein Framework sinnvoll werden.

**2. VPS statt Hosted Service**
Entschieden: Ionos VPS + eigene Domain statt Railway/Render. Begründung: Kein Cold-Start, keine Nutzungslimits, niedrige Folgekosten, eigene Domain für professionellen Eindruck. Akzeptierter Tradeoff: Deployment-Schritte sind manueller und müssen einmalig korrekt eingerichtet werden.

**3. Hardcoded CRS-Lookup statt epsg.io-API**
Entschieden: `crs_mapping.json` mit allen relevanten deutschen CRS und proj4-Strings. Begründung: Ausfallsicher, keine externe Abhängigkeit, die deutschen Koordinatensysteme ändern sich nicht. Akzeptierter Tradeoff: bei Bedarf nach neuen CRS muss die Datei manuell ergänzt werden.

**4. beforeunload-Warnung statt localStorage**
Entschieden: Browser-native Warnung beim Verlassen. Begründung: Reicht für den Use Case, keine zusätzliche Komplexität. Akzeptierter Tradeoff: Kein automatisches Wiederherstellen bei Reload.

**5. Statische OSM-Screenshots für Vorschau**
Entschieden: 16 JPEG-Dateien, einmalig aus OpenStreetMap erstellt. Begründung: Einheitlicher Look, klare ODbL-Lizenz, keine Leaflet-Instanz in der Vorschau. Akzeptierter Tradeoff: Bilder müssen vor dem Build vorbereitet werden, nicht live-aktuell.

---

## Deployment — Schritt-für-Schritt (Ionos VPS)

```bash
# 1. Pakete installieren (einmalig)
sudo apt update
sudo apt install python3.12 python3.12-venv nginx certbot python3-certbot-nginx git

# 2. Projekt auf Server laden
git clone https://github.com/<username>/masterportal-wizard.git /var/www/masterportal-wizard
cd /var/www/masterportal-wizard

# 3. Python-Umgebung
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 4. systemd-Service anlegen
sudo nano /etc/systemd/system/masterportal-wizard.service
```

```ini
[Unit]
Description=Masterportal Wizard
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/masterportal-wizard
ExecStart=/var/www/masterportal-wizard/venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
# 5. nginx-Konfiguration
sudo nano /etc/nginx/sites-available/masterportal-wizard
```

```nginx
server {
    listen 80;
    server_name deine-domain.de;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/masterportal-wizard /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# 6. HTTPS aktivieren
sudo certbot --nginx -d deine-domain.de

# 7. Service starten
sudo systemctl enable masterportal-wizard
sudo systemctl start masterportal-wizard
```

---

## Dependencies & External Services

| Abhängigkeit | Typ | Zweck | Kosten / Limit |
|---|---|---|---|
| [FastAPI](https://fastapi.tiangolo.com/) | Python-Paket | Backend-Framework | kostenlos (MIT) |
| [uvicorn](https://www.uvicorn.org/) | Python-Paket | ASGI-Server | kostenlos |
| [httpx](https://www.python-httpx.org/) | Python-Paket | Async HTTP-Client für Proxy | kostenlos |
| [Leaflet.js 1.9.4](https://leafletjs.com/) | JS-Library | Interaktive Karte | kostenlos (BSD) |
| [SortableJS](https://sortablejs.github.io/Sortable/) | JS-Library | Drag & Drop | kostenlos (MIT) |
| [BKG VG250](https://gdz.bkg.bund.de/) | Datei | Bundesland-GeoJSON | kostenlos (dl-de/by-2-0) |
| OpenStreetMap | Screenshots | Vorschau-Hintergrundbilder | kostenlos (ODbL + Attribution) |
| Ionos VPS | Hosting | Produktionsbetrieb | Sebastians bestehender VPS |
| Let's Encrypt | SSL | HTTPS-Zertifikat | kostenlos |
| WMS/WFS-Dienste | Extern | GetCapabilities-Abruf | öffentliche Dienste, kein Limit |

**Kein OpenAI, kein Supabase, keine Datenbank** — das Tool ist vollständig zustandslos auf dem Server.

---

## Open Issues

**1. baselayers.json — Recherche-Aufgabe vor dem Build**
Für jedes der 16 Bundesländer muss mindestens ein WMS-Hintergrundkartendienst recherchiert und als Layer-Objekt eingetragen werden. Quellen: jeweilige Landesgeoportale. Basemap.de (bundesweit, BKG) ist bereits bekannt und wird immer eingebunden.

**2. Preview-Screenshots — Vorbereitung vor dem Build**
16 OSM-Screenshots (einen pro Bundesland) müssen erstellt und als `frontend/assets/preview-maps/[bundesland].jpg` gespeichert werden. Namenskonvention muss mit dem `name`-Property in `bundeslaender.geojson` übereinstimmen (lowercase, keine Leerzeichen: `nordrhein-westfalen.jpg`).

**3. rest-services.json und style_v3.json — Vorlagen sichern**
Die aktuellen Versionen dieser Dateien aus dem echten Masterportal-Projekt (`C:\Users\sebas\Documents\BA_Spandau\01_Masterportal\aktueller_Stand\Produktion\2025-0001`) sollten als Vorlagen in `templates/` kopiert werden, bevor der Build beginnt.
