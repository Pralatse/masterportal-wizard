import json

BASEMAP_SERVICES = [
    {
        "id": "basemap_de_farbe",
        "typ": "WMS",
        "name": "Basemap.de (Farbe)",
        "url": "https://sgx.geodatenzentrum.de/wms_basemapde",
        "layers": "de_basemapde_web_raster_farbe",
        "format": "image/png",
        "version": "1.3.0",
        "singleTile": False,
        "transparent": False,
    },
    {
        "id": "basemap_de_grau",
        "typ": "WMS",
        "name": "Basemap.de (Grau)",
        "url": "https://sgx.geodatenzentrum.de/wms_basemapde",
        "layers": "de_basemapde_web_raster_grau",
        "format": "image/png",
        "version": "1.3.0",
        "singleTile": False,
        "transparent": False,
    },
]


def generate_services_json(wizard_state: dict, baselayers: dict) -> str:
    services = list(BASEMAP_SERVICES)

    for bundesland in wizard_state.get("bundeslaender", []):
        for svc in baselayers.get(bundesland, []):
            services.append({
                "id": svc.get("id", f"bl_{bundesland}"),
                "typ": svc.get("typ", "WMS"),
                "name": svc.get("name", bundesland),
                "url": svc.get("url", ""),
                "layers": svc.get("layers", ""),
                "format": "image/png",
                "version": "1.3.0",
                "singleTile": False,
                "transparent": False,
            })

    for svc_block in wizard_state.get("services", []):
        svc_type = svc_block.get("type", "WMS")
        for layer in svc_block.get("layers", []):
            if not layer.get("selected", True):
                continue
            entry = {
                "id": "user_" + layer.get("name", "layer").replace(":", "_"),
                "typ": svc_type,
                "name": layer.get("title") or layer.get("name", "Layer"),
                "url": svc_block.get("url", ""),
                "format": "image/png",
                "version": "1.3.0",
                "singleTile": False,
                "transparent": True,
            }
            if svc_type == "WFS":
                entry["featureType"] = layer.get("name", "")
                entry["version"] = "2.0.0"
            else:
                entry["layers"] = layer.get("name", "")
            services.append(entry)

    return json.dumps(services, ensure_ascii=False, indent=2)
