import json


def generate_config_js(wizard_state: dict) -> str:
    crs_data = wizard_state.get("crs", {})
    # selected = list of EPSG strings, available = list of full CRS objects
    selected_epsgs = crs_data.get("selected", [])
    available = crs_data.get("available", [])
    crs_by_epsg = {e.get("epsg"): e for e in available if isinstance(e, dict)}

    named_projections = []
    epsg_seen = set()
    for epsg in selected_epsgs:
        entry = crs_by_epsg.get(epsg, {})
        title = entry.get("title", "")
        proj4 = entry.get("proj4", "")
        named_projections.append([epsg, "+title=" + title + " " + proj4])
        epsg_seen.add(epsg)

    if "EPSG:4326" not in epsg_seen:
        named_projections.append(
            ["EPSG:4326", "+title=WGS 84 (long/lat) +proj=longlat +ellps=WGS84 +datum=WGS84 +no_defs"]
        )

    proj_lines = ",\n        ".join(json.dumps(p, ensure_ascii=False) for p in named_projections)

    lines = [
        "// eslint-disable-next-line no-unused-vars",
        "const Config = {",
        "    alerting: {",
        '        fetchBroadcastUrl: "./resources/newsFeedPortalAlerts.json"',
        "    },",
        "    namedProjections: [",
        "        " + proj_lines,
        "    ],",
        '    ignoredKeys: ["uuid", "BOUNDEDBY", "SHAPE", "SHAPE_LENGTH", "SHAPE_AREA", "OBJECTID", "GLOBALID", "GEOMETRY", "SHP", "SHP_AREA", "SHP_LENGTH", "GEOM"],',
        '    layerConf: "../Portal_Allgemein/resources/services.json",',
        '    restConf: "../Portal_Allgemein/resources/rest-services.json",',
        '    portalConf: "./config.json",',
        '    styleConf: "../Portal_Allgemein/resources/style_v3.json",',
        '    wfsImgPath: "../Portal_Allgemein/resources/img/",',
        "    portalLanguage: {",
        "        enabled: true,",
        "        debug: false,",
        "        languages: {",
        '            de: "Deutsch",',
        '            en: "English"',
        "        },",
        '        fallbackLanguage: "de",',
        '        loadPath: "../mastercode/3_20_0/locales/{lng}/common.json",',
        '        changeLanguageOnStartWhen: ["querystring", "localStorage", "htmlTag"]',
        "    }",
        "};",
        "",
    ]
    return "\n".join(lines)
