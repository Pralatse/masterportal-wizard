def generate_readme_md(wizard_state: dict) -> str:
    name = wizard_state.get("projectName", "Mein Portal")
    safe = name.replace(" ", "_")
    bundeslaender = ", ".join(wizard_state.get("bundeslaender", [])) or "—"
    primary_crs = wizard_state.get("crs", {}).get("primary", "EPSG:25832")

    return f"""# {name} — Deployment-Anleitung

Generiert mit dem Masterportal Konfigurations-Assistenten.

## Enthaltene Dateien

```
{safe}/
  config.json          ← Haupt-Portalkonfiguration (Kartensicht, Werkzeuge, Footer)
  config.js            ← Technische Konfiguration (CRS, Pfade)
  index.html           ← Einstiegsseite des Portals
  resources/
    newsFeedPortalAlerts.json  ← Benachrichtigungen (Standard-Vorlage)

Portal_Allgemein/
  resources/
    services.json      ← Layer-Dienste (Basemap.de + Bundesland + eigene Dienste)
    rest-services.json ← REST-Dienste (Suche, WPS, etc.)
    style_v3.json      ← Kartenstile

README.md              ← Diese Datei
```

## Voraussetzungen

Das Masterportal-Basiscode-Paket (`mastercode/`) muss auf **derselben Verzeichnisebene** liegen
wie `{safe}/` und `Portal_Allgemein/`. Beispiel:

```
webserver-root/
  mastercode/
    3_20_0/
      js/
      css/
      locales/
  {safe}/        ← dieser Ordner
  Portal_Allgemein/
```

## Deployment-Schritte

1. **ZIP entpacken** in das Stammverzeichnis des Webservers (oder einen Unterordner).
2. **mastercode/** sicherstellen — herunterladen von https://masterportal.org/download
   und auf derselben Ebene wie `{safe}/` ablegen.
3. **Webserver konfigurieren** — der Ordner muss über HTTP erreichbar sein.
   Einfachste Option: nginx, Apache, oder `python -m http.server`.
4. **Portal aufrufen** — Browser öffnen und `{safe}/index.html` aufrufen.

## Konfigurationsübersicht

| Einstellung | Wert |
|---|---|
| Projektname | {name} |
| Bundesland | {bundeslaender} |
| Koordinatenreferenzsystem | {primary_crs} |

## Hinweise

- **StartCenter**: Die Kartenansicht startet beim konfigurierten Mittelpunkt.
  Für projizierte CRS (UTM) sollte der StartCenter ggf. manuell in `config.json`
  unter `mapView.startCenter` in Projektkoordinaten angepasst werden.
- **Logo**: Eigenes Logo unter `{safe}/resources/img/` ablegen und in `config.json`
  unter `mainMenu.title.logo` den Pfad eintragen.
- **Dienste erweitern**: Weitere WMS/WFS-Dienste können in
  `Portal_Allgemein/resources/services.json` ergänzt werden.
"""
