# Masterportal Konfigurations-Assistent — Product Requirements

## Problem Statement

GIS-Fachkräfte und Einsteiger, die ein Masterportal aufsetzen möchten, scheitern regelmäßig an der manuellen JSON-Konfiguration: mehrere Dateien müssen fehlerfrei erstellt, aufeinander abgestimmt und korrekt deployed werden. Dieser Prozess ist fehleranfällig, zeitintensiv und für Einsteiger kaum zugänglich — obwohl sie die fachlichen GIS-Grundlagen (WMS/WFS, Koordinatensysteme, Geodaten) bereits mitbringen. Das Tool führt sie Schritt für Schritt durch alle Konfigurationsentscheidungen und liefert am Ende ein sofort einsetzbares ZIP-Paket.

---

## User Stories

### Epic 1: Wizard-Start und Projektidentität

- Als GIS-Einsteiger möchte ich beim Öffnen des Tools sofort verstehen, was mich erwartet, damit ich nicht überfordert starte.
  - [ ] Der Willkommensscreen zeigt einen kurzen Einführungstext ("Masterportal Wizard — dein erstes Portal in wenigen Schritten")
  - [ ] Ein Eingabefeld für den Projektnamen ist sichtbar mit Placeholder-Text ("Mein Projekt" o.ä.) in grau
  - [ ] Projektname ist Pflichtfeld — "Weiter"-Button ist erst aktiv, wenn ein Name eingegeben wurde
  - [ ] Der eingegebene Projektname erscheint später in `index.html` als Seitentitel

- Als Einsteiger möchte ich ein Portal-Logo hinterlegen können, ohne dass mich ein fehlendes Logo blockiert.
  - [ ] Ein Dummy-Logo ist vorausgewählt und sofort im Download verwendbar
  - [ ] Ein sichtbarer Hinweis erklärt: "Du kannst das Logo später durch dein eigenes ersetzen"
  - [ ] Kein Pflichtfeld — Nutzer kann ohne eigenes Logo fortfahren

- Als Einsteiger möchte ich optionale Footer-Informationen (Kontakt, Impressum) eintragen können, ohne dass fehlende Einträge den Wizard blockieren.
  - [ ] Der Footer-Schritt zeigt Felder für mindestens: Kontakt-URL/E-Mail, Impressum-URL, Lizenz-URL
  - [ ] Alle Footer-Felder sind optional — es gibt einen "Überspringen"-Button
  - [ ] Leere Footer-Felder erzeugen keinen Eintrag in der Konfiguration

---

### Epic 2: Region und Kartenbasiskonfiguration

- Als Einsteiger möchte ich meine Arbeitsregion auf einer Karte auswählen, damit das Portal automatisch das richtige Koordinatensystem erhält.
  - [ ] Eine interaktive Karte zeigt vorgegebene Bundesland-Polygone für Deutschland
  - [ ] Ein oder mehrere Bundesländer sind durch Klick auswählbar; ausgewählte Bundesländer werden visuell hervorgehoben
  - [ ] Bundesland-Auswahl ist Pflichtfeld — "Weiter" ist erst aktiv, wenn mindestens ein Bundesland gewählt wurde
  - [ ] Bei Änderung der Bundesland-Auswahl werden alle anderen Wizard-Daten beibehalten (außer StartCenter, das zurückgesetzt wird)

- Als Einsteiger möchte ich ein passendes Koordinatensystem vorgeschlagen bekommen, das ich bestätigen oder anpassen kann.
  - [ ] Nach Bundesland-Auswahl werden alle für die gewählten Bundesländer verfügbaren CRS automatisch vorgeschlagen und vorausgewählt
  - [ ] Bei Mehrfach-Auswahl verschiedener Bundesländer werden alle verfügbaren CRS aller gewählten Bundesländer gelistet (Masterportal unterstützt mehrere `namedProjections`)
  - [ ] Ein Dropdown erlaubt die manuelle Auswahl weiterer CRS oder das Abwählen vorgeschlagener CRS
  - [ ] Das primäre Koordinatensystem (für `mapView.epsg`) ist klar als solches markiert

- Als Einsteiger möchte ich den Kartenmittelpunkt meines Portals festlegen, ohne Koordinaten manuell eintippen zu müssen.
  - [ ] Eine Karte ist auf die ausgewählten Bundesländer vorgezoomt
  - [ ] Ein Klick auf die Karte setzt den StartCenter-Punkt; Koordinaten werden automatisch übernommen
  - [ ] Der gesetzte Punkt wird visuell als Marker angezeigt
  - [ ] Beim Wechsel des Bundeslandes wird der StartCenter-Marker zurückgesetzt

- Als Einsteiger möchte ich die Zoom-Stufen meines Portals in verständlichen Maßstäben konfigurieren.
  - [ ] Die Zoom-Stufen werden ausschließlich als Maßstabszahlen angezeigt (z.B. 1:150.000, 1:100.000 usw.) — keine technischen Resolution-Werte
  - [ ] Eine vorgegebene Standardliste ist vorausgefüllt und direkt bestätigbar
  - [ ] Buttons "+1 Stufe oben" und "+1 Stufe unten" erlauben das Erweitern der Maßstabsrange
  - [ ] Resolution- und ZoomLevel-Werte werden intern automatisch berechnet

- Als Einsteiger möchte ich Layer-Pills (aktive Layer als Bubbles am oberen Kartenrand) ein- oder ausschalten können.
  - [ ] Ein Toggle-Schalter zeigt "Layer-Pills: Ein / Aus"
  - [ ] Standard-Voreinstellung: Ein
  - [ ] Eine kurze Beschreibung erklärt, was Layer-Pills sind

---

### Epic 3: Portal-Layout und Identität

- Als Einsteiger möchte ich die Konfiguration des Portal-Layouts ohne tief verschachtelte Einstellungen vornehmen.
  - [ ] Karten-Steuerungs-Elemente (Zoom-Buttons, Vollbild, Vor/Zurück, Einfrieren, Gesamtansicht) sind als Standardkonfiguration gesetzt — kein Nutzer-Eingriff erforderlich
  - [ ] Suchleiste ist als Standard konfiguriert (Themenbaum-Suche + komootPhoton-Adresssuche) — kein Nutzer-Eingriff erforderlich
  - [ ] Themenbaum-Einstellungen (addLayerButton, singleBaselayer, showFolderPath) sind als sinnvolle Standardwerte gesetzt

---

### Epic 4: Werkzeugauswahl

- Als Einsteiger möchte ich aus einer verständlichen Liste von Portal-Werkzeugen auswählen, was mein Portal können soll.
  - [ ] Jedes Werkzeug wird als Toggle-Schalter dargestellt (grau = aus, grün = ein)
  - [ ] Zu jedem Werkzeug gibt es einen Namen und eine kurze Beschreibung seiner Funktion
  - [ ] Folgende Werkzeuge stehen zur Auswahl: Legende, Ansicht teilen (inkl. QR-Code), WMS hinzufügen, Datei-Import, Maßstabsschalter, Koordinaten-Werkzeug, Messen, Zeichnen, Pufferanalyse
  - [ ] PDF-Druck ist ebenfalls als Toggle angeboten, aber mit einem sichtbaren Warnhinweis: "Erfordert zusätzliche Server-Einrichtung (mapfish + Tomcat)"
  - [ ] Filter-Werkzeug ist nicht im Wizard verfügbar (zu projektspezifisch für eine geführte Konfiguration)

---

### Epic 5: Geodatendienste einbinden

- Als Einsteiger möchte ich WMS- oder WFS-Dienste per URL einbinden, ohne die Konfiguration manuell schreiben zu müssen.
  - [ ] Ein "+" -Button fügt einen neuen Dienst-Block hinzu; maximal 3 Dienste können hinzugefügt werden
  - [ ] Pro Dienst: Auswahl des Typs (WMS / WFS), dann URL-Eingabefeld
  - [ ] Nach URL-Eingabe und Bestätigung wird GetCapabilities automatisch abgerufen
  - [ ] Solange der Abruf läuft, wird ein Lade-Indikator angezeigt
  - [ ] Bei Erfolg erscheint die Layer-Liste mit Titel und Abstract (nicht technischer Layer-Name)

- Als Einsteiger möchte ich die verfügbaren Layer eines Dienstes einfach sichten, auswählen und sortieren können.
  - [ ] Layer werden als scrollbare vertikale Liste angezeigt (Titel + Abstract aus GetCapabilities)
  - [ ] Eine Suchfunktion innerhalb der Layer-Liste ermöglicht das schnelle Finden nach Namen
  - [ ] Einzelne Layer können aus der Liste entfernt werden
  - [ ] Die Reihenfolge der verbleibenden Layer ist per Drag-&-Drop und per Pfeiltasten änderbar
  - [ ] Bei WFS-Diensten: Ein Link zum ODIS WFS-Explorer ist sichtbar als Referenz ("Dienst vorab erkunden")

- Als Einsteiger möchte ich bei einer ungültigen URL eine hilfreiche Fehlermeldung erhalten, die mir zeigt, wo ich die korrekte URL finden kann.
  - [ ] Bei nicht erreichbarer URL oder fehlgeschlagenem GetCapabilities erscheint die Meldung: "URL konnte nicht verarbeitet werden — bitte prüfe die Adresse"
  - [ ] Zusätzlich wird ein Link zum Geoportal des in Schritt 2 ausgewählten Bundeslandes angezeigt als Orientierungshilfe
  - [ ] Das URL-Feld bleibt editierbar zur sofortigen Korrektur

---

### Epic 6: Vorschau

- Als Einsteiger möchte ich vor dem Download sehen, wie mein Portal grob aussehen wird.
  - [ ] Ein statisches Iframe-Mockup zeigt die Panel-Struktur des konfigurierten Portals
  - [ ] Linke Seitenleiste ist ausgeklappt dargestellt: Themenbaum mit den eingebundenen Layer-Namen, Suchleiste
  - [ ] Rechte Seitenleiste ist ausgeklappt dargestellt: die ausgewählten Werkzeuge in der konfigurierten Reihenfolge
  - [ ] Der Kartenhintergrund zeigt ein statisches Bild, das zum gewählten Bundesland passt
  - [ ] Die Vorschau ist nicht interaktiv — kein echtes Masterportal, nur Layout-Visualisierung

---

### Epic 7: Download und Deployment

- Als Einsteiger möchte ich ein vollständiges, sofort einsetzbares Konfigurationspaket herunterladen.
  - [ ] Ein "Download"-Button erzeugt ein ZIP-Paket
  - [ ] Das ZIP enthält die folgende Ordnerstruktur, die den relativen Pfaden der `config.js` entspricht:
    ```
    [Projektname]/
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
  - [ ] `services.json` enthält: Basemap.de-Dienste (bundesweit, farbig + s/w) + Bundesland-spezifische Hintergrundkarten + alle vom Nutzer eingebundenen WMS/WFS-Dienste
  - [ ] `config.js` enthält die `namedProjections` aus den in Schritt 2 ausgewählten CRS
  - [ ] `index.html` enthält den in Schritt 1 eingegebenen Projektnamen als `<title>`
  - [ ] Layer-IDs in `services.json` tragen beschreibende Namen (Dienstname), keine numerischen IDs

- Als Einsteiger möchte ich verstehen, wie ich das ZIP-Paket in meine Masterportal-Installation einspiele.
  - [ ] Die `README.md` im ZIP erklärt: welche Datei in welchen Ordner gehört
  - [ ] Die README nennt explizit: "`mastercode/` muss auf derselben Verzeichnisebene liegen wie `[Projektname]/` und `Portal_Allgemein/`"
  - [ ] Die README beschreibt den Deployment-Schritt in einfacher Sprache ohne Fachjargon

---

### Epic 8: Wizard-Navigation

- Als Einsteiger möchte ich jederzeit zu einem vorherigen Schritt zurückgehen können, ohne meine bisherigen Eingaben zu verlieren.
  - [ ] Jeder Schritt zeigt einen "Zurück"-Button (außer Schritt 1)
  - [ ] Alle bereits gemachten Eingaben bleiben beim Zurückgehen erhalten
  - [ ] Ausnahme: Wird in Schritt 2 das Bundesland geändert, wird der StartCenter-Marker zurückgesetzt; alle anderen Eingaben bleiben erhalten
  - [ ] Ein Schritt-Indikator (z.B. "Schritt 3 von 7") zeigt den aktuellen Fortschritt

---

## What We're Building

Die vollständige Wizard-Strecke mit 7 Schritten:

1. **Willkommen & Projektname** — Pflichtfeld Projektname, Dummy-Logo, optionaler Footer
2. **Region & Karteneinstellungen** — Bundesland-Auswahl (Pflicht), CRS-Vorschlag + Override, StartCenter-Karte, Zoom-Stufen, Layer-Pills
3. **Portal-Layout** — Standardkonfiguration für Controls, Suche, Themenbaum; kein Nutzer-Eingriff
4. **Werkzeuge** — Toggle-Schalter mit Beschreibungen; PDF-Druck mit Warnhinweis
5. **Geodatendienste** — max. 3 Dienste, GetCapabilities-Abruf, Layer-Auswahl mit Suche, Drag-&-Drop-Sortierung, Fehlerbehandlung mit Geoportal-Link
6. **Vorschau** — Statisches Layout-Mockup mit Bundesland-Hintergrundbild
7. **Download** — ZIP mit vollständiger Ordnerstruktur, services.json, README

Dazu: durchgängige Vor-/Zurück-Navigation, Pflichtfeld-Validierung (Projektname + Bundesland), Schritt-Indikator.

---

## What We'd Add With More Time

- **KI-gestützte Filter-Konfiguration:** OLLAMA führt den Nutzer durch die Einrichtung des Filter-Werkzeugs in Verbindung mit einem WFS-Dienst — fragt Attribute ab, schlägt Filter-Typen vor, schreibt die Konfiguration
- **Bestehende Konfiguration bearbeiten:** Upload vorhandener Config-Dateien → Wizard wird mit aktuellen Werten vorausgefüllt → nur geänderte Dateien werden neu generiert
- **Mehr als 3 Dienste:** Erweiterung des Dienste-Schritts für komplexere Portale
- **Optionaler KI-Chat (OLLAMA) für Styling:** CSS, Schriften, Farben per natürlicher Sprache anpassen — als letzter optionaler Schritt nach dem Download

---

## Non-Goals

- **Keine laufende Masterportal-Instanz:** Das Tool startet kein Masterportal — es erzeugt nur Config-Dateien. Der Nutzer spielt das Paket selbst ein.
- **Keine regionale Dienst-Datenbank:** Nutzer geben WMS/WFS-URLs selbst ein. Keine automatischen Service-Vorschläge aus GDI-Portalen.
- **Kein Filter-Werkzeug im Kern-Wizard:** Das Filter-Tool erfordert projektspezifische Layer-Attribute und ist für eine geführte Konfiguration ohne KI-Hilfe nicht zumutbar.
- **Keine vollständige CSS-Individualisierung im Wizard:** Styling-Anpassungen gehören in den optionalen KI-Chat, nicht in den geführten Flow.
- **Keine Zielgruppe ohne GIS-Grundkenntnisse:** Das Tool erklärt keine GIS-Konzepte (WMS, WFS, CRS). Nutzer kennen diese Begriffe bereits.

---

## Open Questions

- **Welche Tools sind standardmäßig vorausgewählt** im Werkzeuge-Schritt? (Muss vor /spec entschieden werden — beeinflusst die generierte `config.json`)
- **Bundesland-spezifische Hintergrundkarten:** Welche Dienste stehen pro Bundesland zur Verfügung? (Daten-Recherche-Aufgabe vor dem Build — beeinflusst die `services.json`-Templates)
- **Schritt 3 (Portal-Layout) ist sehr dünn** für einen eigenen Wizard-Schritt. Könnte mit Schritt 1 oder 2 zusammengeführt werden — entscheiden in /spec.
- **OLLAMA-Verfügbarkeit:** Soll der Wizard beim Start prüfen, ob OLLAMA lokal läuft, und entsprechend reagieren? (Kann bis Build-Zeit warten)
