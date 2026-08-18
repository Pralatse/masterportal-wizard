# Masterportal Wizard

**Ein grafischer Konfigurationsassistent für das Masterportal – Perfekt für den Einstieg in die eigene Masterportal-Instanz.**

---

## 📌 Überblick

Der **Masterportal Wizard** ist ein webbasiertes Tool, das Nutzer:innen durch die erste Konfiguration eines Masterportals führt. Mit nur **6 einfachen Schritten** können auch unerfahrene Nutzer eine funktionsfähige Grundkonfiguration erstellen und als ZIP-Datei herunterladen – ohne tiefgehende Kenntnisse der Masterportal-Konfigurationsdateien.

### ✨ Was der Wizard bietet

- **Schneller Einstieg**: Keine manuelle Bearbeitung von JSON- oder JS-Dateien nötig
- **Grundkonfiguration**: Alle essenziellen Einstellungen für ein funktionierendes Portal
- **Regionale Anpassung**: Bundesland-spezifische Hintergrundkarten und Koordinatensysteme
- **Vorschau-Funktion**: Visualisierung der Konfiguration vor dem Download
- **Flexible Werkzeugauswahl**: Aktivierung der gewünschten Masterportal-Werkzeuge
- **Geodatendienste-Integration**: Einfaches Hinzufügen von WMS/WFS-Diensten

### ⚠️ Was der Wizard nicht abdeckt

Der Wizard zielt darauf ab, Nutzer:innen **schnell handlungsfähig** zu machen. Er bietet eine **Grundkonfiguration**, die funktioniert – aber nicht jede denkbare Option des Masterportals abbildet. Für fortgeschrittene Anpassungen (z. B. komplexe Filterkonfigurationen, individuelle Styling-Anpassungen) müssen die generierten Dateien nachträglich manuell bearbeitet werden.

---

## 🏗️ Architektur

### Technologie-Stack

| Komponente | Technologie | Version | Zweck |
|------------|-------------|---------|-------|
| Backend | FastAPI | 0.109+ | REST-API, Proxy für GetCapabilities |
| Frontend | Vanilla HTML/CSS/JS | – | Wizard-Oberfläche |
| Kartenansicht | Leaflet.js | 1.9.4 | Interaktive Karte für Bundesland-Auswahl |
| Drag & Drop | SortableJS | 1.15.6 | Sortierung von Layern |
| Styling | CSS3 | – | Responsives Design |

### Projektstruktur

```
my_project/
├── main.py                    # FastAPI-Anwendung (Eintiegspunkt)
├── requirements.txt           # Python-Abhängigkeiten
├── data/
│   ├── baselayers.json       # Bundesland-spezifische Hintergrundkarten
│   ├── bundeslaender.geojson  # GeoJSON-Polygone der Bundesländer
│   └── crs_mapping.json       # CRS-Zuordnung pro Bundesland
├── frontend/
│   ├── index.html            # Haupt-HTML-Datei
│   ├── css/
│   │   └── styles.css        # Alle Styles für den Wizard
│   ├── js/
│   │   ├── wizard.js          # State-Management & Navigation
│   │   ├── map.js             # Leaflet-Karte & Bundesland-Auswahl
│   │   ├── tools.js           # Werkzeug-Konfiguration
│   │   ├── services.js        # Geodatendienste-Integration
│   │   ├── preview.js         # Vorschau-Funktion
│   │   └── download.js        # ZIP-Download-Logik
│   └── assets/
│       ├── logo-dummy.png    # Platzhalter-Logo
│       └── preview-maps/      # Bundesland-Hintergrundbilder
├── generators/
│   ├── __init__.py
│   ├── config_json.py         # Generiert config.json
│   ├── config_js.py           # Generiert config.js
│   ├── index_html.py          # Generiert index.html
│   ├── services_json.py       # Generiert services.json
│   └── readme_md.py           # Generiert README.md für Download
├── routers/
│   ├── __init__.py
│   ├── proxy.py               # GetCapabilities-Proxy
│   └── download.py            # ZIP-Generierung
├── templates/
│   ├── rest-services.json    # Template für REST-Services
│   ├── style_v3.json         # Style-Konfiguration
│   └── newsFeedPortalAlerts.json # NewsFeed-Template
└── deploy/
    ├── masterportal-wizard.service  # systemd-Service-Datei
    └── nginx-masterportal-wizard.conf # nginx-Konfiguration
```

### Datenfluss

```
Browser (wizardState) ↔ FastAPI Server
         │                    │
         │                    ├─ /api/proxy (GetCapabilities)
         │                    └─ /api/download (ZIP-Generierung)
         │
         └─ Generierte Dateien:
              ├── config.json
              ├── config.js
              ├── index.html
              ├── services.json
              └── README.md
```

**Wichtig**: Der gesamte Zustand (wizardState) lebt im Browser. Der Server hat keinen Zustand und dient nur als API-Endpunkt.

---

## 🚀 Schnellstart

### Voraussetzungen

- Python 3.9+
- Node.js (nicht nötig, alle Frontend-Abhängigkeiten werden über CDN geladen)
- Git (optional, für Versionierung)

### Installation

1. **Repository klonen und Verzeichnis wechseln:**
   ```bash
   git clone https://github.com/pralatse/masterportal-wizard.git
   cd masterportal-wizard
   ```

2. **Python-Abhängigkeiten installieren:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Umgebungsvariablen (optional):**
   ```bash
   export UVICORN_HOST=0.0.0.0
   export UVICORN_PORT=8000
   ```

4. **Server starten:**
   ```bash
   uvicorn main:app --reload
   ```

5. **Im Browser öffnen:**
   [http://localhost:8000](http://localhost:8000)

---

## 🎯 Schritt-für-Schritt Anleitung

### Schritt 1: Willkommen & Projektname

**Zweck**: Grundlegende Projektinformationen festlegen

**Felder:**
- **Projektname** (Pflichtfeld): Name Ihres Masterportals (z. B. "Mein Geoportal")
- **Logo**: Platzhalter-Logo (kann später ersetzt werden)
- **Footer-Informationen** (optional):
  - Kontakt-URL oder E-Mail
  - Impressum-URL
  - Lizenz-URL

**Hinweis**: Der "Weiter"-Button ist deaktiviert, bis ein Projektnamen eingegeben wurde.

---

### Schritt 2: Region & Karteneinstellungen

**Zweck**: Geografische Ausrichtung und grundlegende Karteneinstellungen festlegen

#### Bundesland-Auswahl
- **Interaktive Karte**: Klicken Sie auf ein oder mehrere Bundesländer, um diese auszuwählen
- **Automatische CRS-Vorschläge**: Basierend auf den ausgewählten Bundesländern werden passende Koordinatensysteme vorgeschlagen
- **CRS-Anpassung**: Sie können die Auswahl manuell anpassen

#### StartCenter (optional)
- **Karte**: Zweite interaktive Karte zur Festlegung des Startmittelpunkts
- **Funktionsweise**: Klicken Sie auf die Karte, um einen Marker zu setzen
- **Koordinaten**: Die gewählten Koordinaten werden angezeigt
- **Automatischer Zoom**: Die Karte zoomt automatisch auf das ausgewählte Bundesland

#### Zoom-Stufen
- **Voreingestellt**: 10 Standard-Zoomstufen (500.000 bis 1.500)
- **Anpassung**:
  - "+ Stufe oben": Fügt eine größere Zoomstufe hinzu
  - "+ Stufe unten": Fügt eine kleinere Zoomstufe hinzu
  - **×**: Entfernt einzelne Zoomstufen

#### Layer-Pills
- **Toggle-Schalter**: Aktiviert/Deaktiviert die Anzeige von Hintergrundkarten als Schaltflächen über der Karte
- **Standard**: Aktiviert

---

### Schritt 3: Werkzeuge

**Zweck**: Auswahl der verfügbaren Werkzeuge für Nutzer:innen des Portals

**Verfügbare Werkzeuge:**

| Werkzeug | ID | Standard | Beschreibung |
|----------|-----|----------|--------------|
| Legende | `legend` | ✅ | Zeigt die Legende der sichtbaren Layer an |
| Ansicht teilen | `shareView` | ✅ | Ermöglicht das Teilen der aktuellen Kartenansicht |
| Messen | `measure` | ✅ | Misst Distanzen und Flächen |
| Koordinaten-Werkzeug | `coordToolkit` | ✅ | Zeigt Koordinaten an und konvertiert zwischen Systemen |
| Zeichnen | `draw` | ✅ | Ermöglicht das Zeichnen von Geometrien |
| WMS hinzufügen | `addWMS` | ✅ | Ermöglicht das Hinzufügen externer WMS-Dienste |
| Datei-Import | `fileImport` | ❌ | Import von Geodaten-Dateien |
| Maßstabswechsler | `scaleSwitcher` | ❌ | Wechsel zwischen verschiedenen Maßstäben |
| Puffer-Analyse | `bufferAnalysis` | ❌ | Erstellt Puffer um ausgewählte Features |
| PDF-Druck | `pdfPrint` | ❌ | Druckt die aktuelle Ansicht als PDF |

**Hinweis**: Die ersten 6 Werkzeuge sind standardmäßig aktiviert. Sie können beliebig aktiviert oder deaktiviert werden.

---

### Schritt 4: Geodatendienste

**Zweck**: Integration externer WMS- oder WFS-Dienste

**Funktionen:**
- **Dienst hinzufügen**: Bis zu 3 Geodatendienste können hinzugefügt werden
- **Dienst-Typ**: Wählen Sie zwischen WMS (Web Map Service) und WFS (Web Feature Service)
- **URL-Eingabe**: Geben Sie die URL des Dienstes ein
- **GetCapabilities-Abfrage**: Der Wizard fragt automatisch die Metadaten des Dienstes ab

#### Layer-Auswahl
- **Liste der verfügbaren Layer**: Nach erfolgreicher Abfrage werden alle Layer des Dienstes angezeigt
- **Titel & Abstract**: Für jeden Layer werden Titel und Beschreibung angezeigt
- **Sortierung**: Layer können per Drag & Drop sortiert werden
- **ODIS-Explorer-Link**: Bei WFS-Diensten wird ein Link zum ODIS WFS-Explorer angezeigt

#### Fehlerbehandlung
- **Ungültige URL**: Es erscheint eine Fehlermeldung mit Hinweis auf das Geoportal des ausgewählten Bundeslandes
- **Timeout**: Dienste, die nicht innerhalb von 15 Sekunden antworten, werden als nicht erreichbar markiert

---

### Schritt 5: Vorschau

**Zweck**: Visualisierung der getroffenen Einstellungen

**Anzeige:**
- **Layout**: Mockup des Masterportal-Layouts mit Seitenleisten und Kartenbereich
- **Themenbaum**: Zeigt die ausgewählten Layer aus Schritt 4 an
- **Werkzeuge**: Zeigt die aktivierten Werkzeuge aus Schritt 3 an
- **Hintergrund**: Bundesland-spezifisches Hintergrundbild (basierend auf Schritt 2)

**Hinweis**: Dies ist eine **statische Vorschau** – kein echtes Masterportal. Sie dient zur Überprüfung der Konfiguration.

---

### Schritt 6: Download

**Zweck**: Herunterladen der generierten Konfiguration

**ZIP-Inhalt:**
```
[Projektname]/
├── config.json           # Haupt-Portalkonfiguration
├── config.js             # CRS- und Pfad-Konfiguration
├── index.html            # Einstiegsseite
└── Portal_Allgemein/
    └── resources/
        ├── services.json     # Layer-Dienste
        ├── rest-services.json # REST-Services
        └── style_v3.json      # Style-Konfiguration
```

**Zusätzlich:**
- `README.md` – Deployment-Anleitung

**Download-Button**: Klicken Sie auf "Konfiguration herunterladen", um das ZIP zu generieren und herunterzuladen.

---

## 📁 Generierte Konfiguration

### Dateien im Detail

#### config.json

Die Hauptkonfigurationsdatei des Masterportals. Enthält:

- **portalConfig.map**:
  - `baselayerSwitcher`: Aktivierung des Hintergrundkarten-Wechslers
  - `controls`: Aktivierung von Zoom, Vollbild, Orientation
  - `mapView`: Startzentrum, Zoomstufen, CRS
  - `layerPills`: Anzeige der Layer-Pills

- **portalConfig.tree**:
  - `addLayerButton`: Button zum Hinzufügen von Layern
  - `singleBaselayer`: Nur eine Hintergrundkarte gleichzeitig aktiv
  - `showFolderPath`: Anzeige des Pfads in der Baumstruktur

- **portalConfig.mainMenu**:
  - `title`: Projektname
  - `searchBar`: Suchfunktion mit Komoot-Photon
  - `sections`: Menüabschnitte

- **portalConfig.secondaryMenu**:
  - `sections`: Aktivierte Werkzeuge

- **portalConfig.portalFooter**:
  - `urls`: Footer-Links (Kontakt, Impressum, Lizenz)

- **layerConfig**:
  - `baselayer.elements`: Hintergrundkarten (Basemap.de + bundeslandspezifisch)
  - `subjectlayer.elements`: Fachdaten-Layer aus Schritt 4

#### config.js

Enthält:
- **namedProjections**: CRS-Definitionen mit proj4-Strings
- ** Pfad-Konfigurationen**: Relative Pfade zu Ressourcen

#### services.json

Enthält:
- **Basemap.de-Dienste**: Standard-Hintergrundkarten
- **Bundesland-spezifische Dienste**: Aus `data/baselayers.json`
- **Nutzer-Dienste**: Aus Schritt 4 hinzugefügte Dienste

#### index.html

Standard-Masterportal-HTML mit:
- Titel (Projektname)
- Einbindung aller notwendigen Skripte und Styles

---

## 🔧 Deployment

### Lokales Testen

Nach dem Download der ZIP-Datei:

1. **ZIP extrahieren:**
   ```bash
   unzip mein-projekt.zip -d mein-projekt/
   ```

2. **Struktur prüfen:**
   ```
   mein-projekt/
   ├── config.json
   ├── config.js
   ├── index.html
   └── Portal_Allgemein/
       └── resources/
           ├── services.json
           ├── rest-services.json
           └── style_v3.json
   ```

3. **In Masterportal integrieren:**
   - Kopieren Sie die Dateien in Ihr Masterportal-Verzeichnis
   - Achten Sie auf die Ordnerstruktur (insbesondere `Portal_Allgemein/resources/`)

### Produktiv-Deployment

#### Option 1: Eigener Server

1. **Masterportal herunterladen:**
   ```bash
   git clone https://github.com/terrestris/masterportal.git
   ```

2. **Generierte Dateien kopieren:**
   - `config.json` → `masterportal/portal/
   - `config.js` → `masterportal/portal/
   - `index.html` → `masterportal/portal/
   - `services.json` → `masterportal/Portal_Allgemein/resources/`

3. **Webserver konfigurieren:**
   - Apache / nginx / IIS: Verzeichnis auf `masterportal/portal/` zeigen lassen

#### Option 2: Docker (falls unterstützt)

```bash
# Beispiel für Docker-Deployment
# (Anpassung an Ihre spezifische Masterportal-Installation nötig)
docker run -d \
  -p 8080:80 \
  -v /pfad/zu/ihrer/konfiguration:/var/www/html/portal \
  masterportal-image
```

### systemd-Service (für Produktion)

Die Datei `deploy/masterportal-wizard.service` enthält ein Beispiel für einen systemd-Service:

```ini
[Unit]
Description=Masterportal Wizard
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/masterportal-wizard
ExecStart=/var/www/masterportal-wizard/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

### nginx-Konfiguration

Die Datei `deploy/nginx-masterportal-wizard.conf` enthält ein Beispiel für nginx:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /data/ {
        alias /var/www/masterportal-wizard/data/;
    }
    
    location /static/ {
        alias /var/www/masterportal-wizard/frontend/;
    }
}
```

---

## 🛠️ Anpassung & Erweiterungen

### Eigene Hintergrundkarten hinzufügen

1. **data/baselayers.json bearbeiten:**
   ```json
   {
     "Mehr Bundesland": [
       {
         "id": "meine_karte",
         "typ": "WMS",
         "url": "https://ihre-url.de/wms",
         "layers": "layer_name",
         "name": "Meine Karte"
       }
     ]
   }
   ```

2. **CRS-Mapping anpassen:**
   Bearbeiten Sie `data/crs_mapping.json`, um neue Bundesländer oder CRS hinzuzufügen:
   ```json
   {
     "Neues Bundesland": {
       "epsg": ["EPSG:25832", "EPSG:4326"],
       "primary": "EPSG:25832",
       "proj4": {
         "EPSG:25832": "+proj=utm +zone=32 +ellps=GRS80 +units=m +no_defs",
         "EPSG:4326": "+proj=longlat +datum=WGS84 +no_defs"
       }
     }
   }
   ```

### Neue Werkzeuge hinzufügen

1. **frontend/js/tools.js bearbeiten:**
   ```javascript
   const TOOLS_CONFIG = [
     // ... bestehende Werkzeuge ...
     {
       key: "neuesWerkzeug",
       name: "Neues Werkzeug",
       desc: "Beschreibung des neuen Werkzeugs",
       warning: "Hinweis oder Warnung (optional)"
     }
   ];
   ```

2. **generators/config_json.py anpassen:**
   Fügen Sie die Konfiguration für das neue Werkzeug hinzu:
   ```python
   TOOL_CONFIGS = {
       # ... bestehende Konfigurationen ...
       "neuesWerkzeug": {"type": "neuerTyp", "icon": "bi-neo-icon"}
   }
   ```

###Benutzerdefinierte Validierung

Die Validierung findet in `frontend/js/wizard.js` statt. Sie können eigene Validierungsregeln hinzufügen:

```javascript
function goNext(from) {
  // ... bestehende Validierungen ...
  
  if (from === 4 && wizardState.services.length === 0) {
    alert('Bitte fügen Sie mindestens einen Geodatendienst hinzu.');
    return;
  }
  
  showStep(from + 1);
}
```

---

## 📊 Beispiele

### Beispiel 1: Einfaches Portal für Berlin

**Schritte:**
1. Projektname: "Berlin Geoportal"
2. Bundesland: Berlin
3. Werkzeuge: Legende, Messen, Koordinaten-Werkzeug
4. Geodatendienste: Keine (nur Basemap.de)
5. Vorschau prüfen
6. Download

**Ergebnis:**
- portalConfig.mapView.epsg: "EPSG:25833" (UTM 33N für Berlin)
- layerConfig.baselayer: Basemap.de + Berlin Stadtplan
- portalConfig.secondaryMenu: 3 Werkzeuge

### Beispiel 2: Komplexes Portal für Bayern

**Schritte:**
1. Projektname: "Bayerische Geodaten"
2. Bundesland: Bayern
3. StartCenter: München (Lat: 48.1351, Lng: 11.5820)
4. Zoom-Stufen: 1.000.000, 500.000, 250.000, 100.000
5. Werkzeuge: Alle standardmäßig + Datei-Import
6. Geodatendienste: 2 WMS-Dienste (BayernAtlas)
7. Download

**Ergebnis:**
- portalConfig.mapView.startCenter: [11.5820, 48.1351]
- portalConfig.mapView.options: 4 Zoomstufen
- layerConfig.subjectlayer: 2 Nutzer-Layer
- services.json: Basemap.de + Bayern-spezifisch + 2 Nutzer-Dienste

---

## 🔍 Fehlerbehebung

### Häufige Probleme

| Problem | Ursache | Lösung |
|---------|---------|--------|
| "Weiter"-Button bleibt deaktiviert | Kein Projektnamen eingegeben | Geben Sie einen Projektnamen ein |
| Bundesland-Auswahl funktioniert nicht | Karte nicht geladen | Prüfen Sie die Browser-Konsole auf Fehler |
| GetCapabilities-Timeout | Dienst nicht erreichbar | Prüfen Sie die URL, versuchen Sie einen anderen Dienst |
| ZIP-Download fehlgeschlagen | Server-Fehler | Prüfen Sie die Server-Logs |
| CRS-Optionen nicht sichtbar | Kein Bundesland ausgewählt | Wählen Sie mindestens ein Bundesland aus |

### Browser-Konsole prüfen

Öffnen Sie die Entwickler-Tools (F12) und prüfen Sie die Konsole auf Fehler:

```
# Typische Fehlermeldungen:
- "422 Unprocessable Entity": Ungültige Eingabe (z. B. URL ohne http://)
- "404 Not Found": Ressource nicht gefunden (z. B. /data/baselayers.json)
- "CORS error": Versuch, direkt auf externe Dienste zuzugreifen (sollte über /api/proxy laufen)
```

### Server-Logs prüfen

Wenn Sie den Server lokal betreiben:
```bash
# Terminal, in dem uvicorn läuft
# Fehler werden direkt ausgegeben

# Für detaillierte Logs:
uvicorn main:app --reload --log-level debug
```

---

## 📚 Hintergrundwissen

### Masterportal-Konfiguration

Das Masterportal verwendet mehrere Konfigurationsdateien:

1. **config.json**: Hauptkonfiguration (Portal-Einstellungen, Layer, Werkzeuge)
2. **config.js**: JavaScript-Konfiguration (CRS, Pfade)
3. **services.json**: Definition der verfügbaren Geodatendienste
4. **index.html**: Einstiegsseite

### CRS (Koordinatensysteme)

- **EPSG:25832**: UTM Zone 32N (West-Deutschland)
- **EPSG:25833**: UTM Zone 33N (Ost-Deutschland)
- **EPSG:4326**: WGS84 (geografisch, Lat/Lng)
- **EPSG:3857**: Web Mercator (Google Maps)

Die Wahl des CRS hängt vom Bundesland ab:
- Westliche Bundesländer (z. B. NRW, Niedersachsen): EPSG:25832
- Östliche Bundesländer (z. B. Bayern, Sachsen): EPSG:25833
- Stadtstaaten (Berlin, Hamburg, Bremen): EPSG:25833

### GetCapabilities

- **WMS GetCapabilities**: Abfrage der Metadaten eines WMS-Dienstes
- **WFS GetCapabilities**: Abfrage der Metadaten eines WFS-Dienstes
- **Parameter**: `SERVICE=WMS&REQUEST=GetCapabilities` (WMS) oder `SERVICE=WFS&REQUEST=GetCapabilities` (WFS)

Der Wizard fügt diese Parameter automatisch hinzu und parst die Antwort, um die verfügbaren Layer zu extrahieren.

---

## 🤝 Mitwirken

### Beitrag leisten

1. **Forken Sie das Repository:**
   ```bash
   git fork https://github.com/pralatse/masterportal-wizard.git
   ```

2. **Feature-Branch erstellen:**
   ```bash
   git checkout -b feature/neue-funktion
   ```

3. **Änderungen commiten:**
   ```bash
   git commit -m "Füge neue Funktion hinzu"
   ```

4. **Push & Pull Request:**
   ```bash
   git push origin feature/neue-funktion
   ```

### Code-Standards

- **Python**: PEP 8
- **JavaScript**: Standard JS (kein TypeScript)
- **CSS**: BEM-Methodik (Block Element Modifier)
- **HTML**: Semantisches HTML5

### Tests

Aktuell gibt es keine automatisierten Tests. Tests können hinzugefügt werden:

```bash
# Beispiel für zukünftige Tests
pytest tests/
```

---

## 📜 Lizenz

Dieses Projekt steht unter der **MIT-Lizenz**.

```
MIT License

Copyright (c) 2025 Sebastian Pralat

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Danksagungen

- **Masterportal Community**: Für die Bereitstellung des Open-Source-Masterportals
- **Leaflet.js**: Für die einfache und flexible Kartenimplementierung
- **FastAPI**: Für das schnelle und moderne Backend-Framework
- **Alle Geodatenanbieter**: Für die Bereitstellung von WMS/WFS-Diensten

---

## 📞 Kontakt & Unterstützung

### Fragen & Feedback

- **Issues**: [GitHub Issues](https://github.com/pralatse/masterportal-wizard/issues)
- **E-Mail**: pralat85@gmx.net

### Beitragen

Sie sind herzlich eingeladen, an der Weiterentwicklung mitzuwirken. Schauen Sie sich die offenen Issues an oder schlagen Sie neue Features vor!

---

**Viel Erfolg mit Ihrem Masterportal!** 🎉
