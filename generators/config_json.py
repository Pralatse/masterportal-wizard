import json

TOOL_CONFIGS = {
    "legend": {"type": "legend"},
    "shareView": {"type": "shareView", "icon": "bi-share", "qrShare": True},
    "measure": {"type": "measure", "icon": "bi-arrows-vertical"},
    "coordToolkit": {"type": "coordToolkit", "zoomLevel": 5, "showDescription": True},
    "draw": {"type": "draw_old"},
    "addWMS": {"type": "addWMS", "icon": "bi-cloud-plus"},
    "fileImport": {"type": "fileImport"},
    "scaleSwitcher": {"type": "scaleSwitcher", "icon": "bi-arrows-fullscreen"},
    "bufferAnalysis": {"type": "bufferAnalysis"},
    "pdfPrint": {"type": "print"},
}

_PIXELS_PER_METER_96DPI = 96 / 0.0254  # 3779.527...

# IDs of Basemap.de layers — must match services_json.py
_BASEMAP_IDS = ["basemap_de_farbe", "basemap_de_grau"]


def _find_rest_id(rest_services: list, url_hint: str, fallback: str) -> str:
    for svc in rest_services:
        if url_hint in svc.get("url", ""):
            return svc.get("id", fallback)
    return fallback


def generate_config_json(wizard_state: dict, baselayers: dict = None, rest_services: list = None) -> str:
    baselayers = baselayers or {}
    rest_services = rest_services or []
    komoot_id = _find_rest_id(rest_services, "komoot", "RS-komoot")

    # ── mapView ──────────────────────────────────────────────────────────────
    primary_crs = wizard_state.get("crs", {}).get("primary", "EPSG:25832")
    start = wizard_state.get("startCenter", {})
    lat, lng = start.get("lat"), start.get("lng")
    center = [lng, lat] if (lat is not None and lng is not None) else [10.4, 51.2]

    zoom_levels = wizard_state.get(
        "zoomLevels",
        [500000, 250000, 150000, 100000, 60000, 30000, 15000, 7500, 3500, 1500],
    )
    options = [
        {
            "resolution": round(scale / _PIXELS_PER_METER_96DPI, 8),
            "scale": scale,
            "zoomLevel": i,
        }
        for i, scale in enumerate(sorted(zoom_levels, reverse=True))
    ]

    # ── tools ─────────────────────────────────────────────────────────────────
    tools_state = wizard_state.get("tools", {})
    secondary_tools = [cfg for key, cfg in TOOL_CONFIGS.items() if tools_state.get(key, False)]

    layer_pills = wizard_state.get("layerPills", True)
    project_name = wizard_state.get("projectName", "Mein Portal")

    # ── portalFooter ──────────────────────────────────────────────────────────
    footer_state = wizard_state.get("footer", {})
    footer_urls = []
    label_map = {"contact": "Kontakt", "imprint": "Impressum", "license": "Lizenz"}
    for key, label in label_map.items():
        val = footer_state.get(key, "")
        if val:
            footer_urls.append({"url": val, "alias": label})

    # ── layerConfig: baselayer ────────────────────────────────────────────────
    baselayer_elements = [
        {"id": "basemap_de_farbe", "visibility": True},
        {"id": "basemap_de_grau", "visibility": False},
    ]
    for bundesland in wizard_state.get("bundeslaender", []):
        for svc in baselayers.get(bundesland, []):
            svc_id = svc.get("id")
            if svc_id:
                baselayer_elements.append({"id": svc_id, "visibility": False})

    # ── layerConfig: subjectlayer ──────────────────────────────────────────────
    subjectlayer_elements = []
    for svc_block in wizard_state.get("services", []):
        for layer in svc_block.get("layers", []):
            if not layer.get("selected", True):
                continue
            layer_id = "user_" + layer.get("name", "layer").replace(":", "_")
            subjectlayer_elements.append({"id": layer_id, "visibility": True})

    # ── assemble ──────────────────────────────────────────────────────────────
    config = {
        "portalConfig": {
            "map": {
                "baselayerSwitcher": {"active": True},
                "controls": {
                    "zoom": True,
                    "fullScreen": True,
                    "orientation": False,
                },
                "mapView": {
                    "epsg": primary_crs,
                    "startCenter": center,
                    "startZoomLevel": 3,
                    "options": options,
                },
            },
            "layerPills": {"active": layer_pills},
            "tree": {
                "addLayerButton": {"active": True, "buttonTitle": "Themen hinzufügen"},
                "singleBaselayer": True,
                "showFolderPath": True,
                "backgroundsHeaderText": "Hintergrundkarten",
                "datalayerHeaderText": "Fachdaten",
            },
            "mainMenu": {
                "expanded": True,
                "title": {"text": project_name},
                "searchBar": {
                    "minCharacters": 3,
                    "placeholder": "Suche nach Adresse und Themen",
                    "searchInterfaces": [
                        {"type": "topicTree", "hitTemplate": "layer"},
                        {
                            "serviceId": komoot_id,
                            "type": "komootPhoton",
                            "limit": 20,
                            "lang": "de",
                            "resultEvents": {"onClick": ["setMarker", "zoomToResult"]},
                        },
                    ],
                },
                "sections": [[]],
            },
            "secondaryMenu": {
                "expanded": False,
                "sections": [secondary_tools] if secondary_tools else [[]],
            },
        },
        "layerConfig": {
            "baselayer": {"elements": baselayer_elements},
            "subjectlayer": {"elements": subjectlayer_elements},
        },
    }

    if footer_urls:
        config["portalConfig"]["portalFooter"] = {
            "scaleLine": True,
            "scaleLineWidth": 3,
            "urls": footer_urls,
        }

    return json.dumps(config, ensure_ascii=False, indent=2)
