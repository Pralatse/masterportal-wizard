# Masterportal Konfigurations-Assistent

## Idea
Ein browser-basierter Wizard, der Einsteiger Schritt für Schritt durch die Masterportal-Konfiguration führt und ein fertiges, aufeinander abgestimmtes JSON-Konfigurationspaket zum Download erzeugt.

## Who It's For
**Primäre Zielgruppe:** GIS-Einsteiger und Fachkräfte, die das Masterportal nutzen möchten, aber keine Erfahrung mit manueller JSON-Konfiguration haben. Sie kennen grundlegende GIS-Konzepte (WMS/WFS-Dienste, Koordinatensysteme, Geodaten) — aber das manuelle Erstellen und Abstimmen der Konfigurationsdateien ist eine hohe Einstiegshürde.

**Problem:** Das Masterportal wird ausschließlich über JSON-Dateien konfiguriert. Diese müssen manuell erstellt, aufeinander abgestimmt und fehlerfrei sein — ein fehleranfälliger, zeitintensiver Prozess, der Einsteiger abschreckt.

**Unerfülltes Bedürfnis:** Ein geführtes, strukturiertes Tool, das Konfigurationsentscheidungen in verständliche Schritte aufteilt und am Ende ein einsatzbereites Paket liefert.

## Inspiration & References
- [Masterportal Dokumentation (Bitbucket)](https://bitbucket.org/geowerkstatt-hamburg/masterportal) — Konfigurationsstruktur, Werkzeugliste, CRS-Optionen
- Formular-basierte Setup-Wizards (z. B. WordPress-Installer, Vite/CRA Project-Init) — UX-Struktur und Schrittführung als Vorbild
- WMS/WFS GetCapabilities-Standard (OGC) — technische Grundlage für automatische Layer-Extraktion

**Design-Energie:** Klar, minimalistisch, keine tiefen Verschachtelungen. Jeder Schritt ist für sich überschaubar. Mächtig, aber strukturiert — orientiert an Sebastians eigenem Geschmack und seiner Zielgruppe.

## Goals
- Einsteigern ermöglichen, ein konfiguriertes Masterportal aufzusetzen, ohne JSON-Dateien manuell zu verstehen
- Einen greifbaren, sofort nutzbaren Output liefern (ZIP-Download)
- Die häufigsten Konfigurationsentscheidungen (Region, Layout, Dienste) in einem geführten Flow abdecken
- OLLAMA gezielt einsetzen — nicht als Allheilmittel, sondern dort, wo es echten Mehrwert bringt: Service-Parsing und optionales KI-Chat-Feintuning

## What "Done" Looks Like
Ein Nutzer öffnet das Tool im Browser und durchläuft 5–7 Schritte:

1. **Begrüßung** — Projektname, kurze Einführung
2. **Region** — Adresseingabe oder Polygon auf Karte → CRS wird automatisch bestimmt (vorgegebene Mapping-Tabelle Region → UTM-Zone)
3. **UI-Layout** — Linke Spalte konfigurieren (Themenbaum, Extras), rechte Spalte (Werkzeuge)
4. **Werkzeuge** — Auswahl aus vorgegebener Liste (aus Masterportal-Dokumentation)
5. **Geodatendienste** — WMS- oder WFS-URL eingeben → GetCapabilities wird automatisch ausgelesen → Layer werden zur Auswahl angeboten → Auswahl wird in Config geschrieben
6. **Vorschau** — Iframe-Mockup zeigt grob die konfigurierte Panel-Struktur (kein echtes Masterportal, nur Layout-Visualisierung)
7. **Download** — ZIP-Paket mit allen aufeinander abgestimmten Masterportal-Konfigurationsdateien

Optional (wenn Zeit bleibt): KI-Chat-Interface (OLLAMA) für Feintuning — CSS, Schriften, Styling per natürlicher Sprache.

## What's Explicitly Cut
- **Regionale Service-Datenbank / Auto-Vorschläge:** Keine vorgegebene Liste regionaler GDI-Dienste. Nutzer geben URLs selbst ein. *Rationale: Externe APIs unsicher, Pflege aufwändig — kein Must-have für den Kern-Use-Case.*
- **Laufende Masterportal-Instanz:** Das Tool startet kein Masterportal — nur Config-Export. *Rationale: Webserver-Setup gehört nicht zur Aufgabe des Konfigurators; der Nutzer spielt das Paket selbst ein.*
- **Vollständige CSS-Individualisierung im Wizard:** CSS-Anpassungen nur über optionalen KI-Chat, nicht als Wizard-Schritt. *Rationale: Zu viele Freiheitsgrade für eine geführte Abfrage.*
- **Absolute Anfänger ohne GIS-Grundwissen:** Zielgruppe kennt WMS/WFS-Konzepte. Das Tool ist keine GIS-Einführung. *Rationale: Hält den Scope scharf; eine breitere Zielgruppe würde die UX verwässern.*

## Loose Implementation Notes
- **Frontend:** Browser-basiert (HTML/JS, leichtes Framework) — Wizard als einzelne, klare Schritte/Panels
- **Backend:** Python (z. B. FastAPI) für WMS/WFS GetCapabilities-Parsing und JSON-Konfigurationsgenerierung
- **KI-Integration (OLLAMA):** Nicht für den Wizard-Flow — gezielt für (a) Interpretation von Service-Responses wenn nötig und (b) optionaler KI-Chat für Styling am Ende
- **CRS-Bestimmung:** Vorgegebene Mapping-Tabelle (Region → UTM-Zone), keine KI erforderlich
- **Output:** ZIP-Download mit config.json und weiteren Masterportal-Konfigurationsdateien
- **Iframe-Vorschau:** Statisches HTML/CSS-Mockup, das die konfigurierte Panel-Struktur widerspiegelt — kein echtes Masterportal
