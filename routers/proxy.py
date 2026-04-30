from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import httpx
import xml.etree.ElementTree as ET
import re
from urllib.parse import urlparse, urlencode, urlunparse, parse_qsl

router = APIRouter()

PRIVATE_HOST_RE = re.compile(
    r'^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|127\.|::1$|localhost)',
    re.IGNORECASE
)

WMS_NS = 'http://www.opengis.net/wms'
WFS_NS1 = 'http://www.opengis.net/wfs'
WFS_NS2 = 'http://www.opengis.net/wfs/2.0'


class ProxyRequest(BaseModel):
    url: str
    type: str  # "WMS" or "WFS"


def _validate_url(url: str) -> str:
    url = url.strip()
    if not url.startswith(('http://', 'https://')):
        raise HTTPException(status_code=422, detail="URL muss mit http:// oder https:// beginnen.")
    hostname = urlparse(url).hostname or ''
    if PRIVATE_HOST_RE.match(hostname):
        raise HTTPException(status_code=422, detail="Private IP-Adressen und localhost sind nicht erlaubt.")
    return url


def _add_getcapabilities_params(url: str, service_type: str) -> str:
    parsed = urlparse(url)
    params = dict(parse_qsl(parsed.query, keep_blank_values=True))
    upper_keys = {k.upper() for k in params}
    if 'SERVICE' not in upper_keys:
        params['SERVICE'] = service_type
    if 'REQUEST' not in upper_keys:
        params['REQUEST'] = 'GetCapabilities'
    return urlunparse(parsed._replace(query=urlencode(params)))


def _text(elem, *tags) -> str:
    for tag in tags:
        child = elem.find(tag)
        if child is not None and child.text:
            return child.text.strip()
    return ''


def _parse_wms(root: ET.Element) -> list:
    candidates = root.findall(f'.//{{{WMS_NS}}}Layer') or root.findall('.//Layer')
    layers = []
    for layer in candidates:
        name = _text(layer, f'{{{WMS_NS}}}Name', 'Name')
        if not name:
            continue
        title = _text(layer, f'{{{WMS_NS}}}Title', 'Title') or name
        abstract = _text(layer, f'{{{WMS_NS}}}Abstract', 'Abstract')
        layers.append({'name': name, 'title': title, 'abstract': abstract})
    return layers


def _parse_wfs(root: ET.Element) -> list:
    layers = []
    for ns in (WFS_NS2, WFS_NS1, None):
        tag = f'{{{ns}}}FeatureType' if ns else 'FeatureType'
        feature_types = root.findall(f'.//{tag}')
        if not feature_types:
            continue
        for ft in feature_types:
            name = _text(ft, f'{{{ns}}}Name', 'Name') if ns else _text(ft, 'Name')
            if not name:
                continue
            title = (_text(ft, f'{{{ns}}}Title', 'Title') if ns else _text(ft, 'Title')) or name
            abstract = (_text(ft, f'{{{ns}}}Abstract', 'Abstract') if ns else _text(ft, 'Abstract'))
            layers.append({'name': name, 'title': title, 'abstract': abstract})
        break
    return layers


@router.post("/proxy")
async def proxy_getcapabilities(req: ProxyRequest):
    url = _validate_url(req.url)
    service_type = req.type.upper()
    if service_type not in ('WMS', 'WFS'):
        raise HTTPException(status_code=422, detail="Typ muss WMS oder WFS sein.")

    url = _add_getcapabilities_params(url, service_type)

    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get(url, timeout=15.0)
            response.raise_for_status()
    except httpx.TimeoutException:
        raise HTTPException(status_code=422, detail="Timeout: Der Dienst hat nicht innerhalb von 15 Sekunden geantwortet.")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=422, detail=f"Der Dienst hat mit HTTP {e.response.status_code} geantwortet.")
    except httpx.RequestError as e:
        raise HTTPException(status_code=422, detail=f"Verbindungsfehler: Der Dienst ist nicht erreichbar.")

    try:
        root = ET.fromstring(response.content)
    except ET.ParseError:
        raise HTTPException(status_code=422, detail="Der Dienst hat keine gültige XML-Antwort zurückgegeben.")

    layers = _parse_wms(root) if service_type == 'WMS' else _parse_wfs(root)

    if not layers:
        raise HTTPException(status_code=422, detail="Keine Layer gefunden. Bitte die URL und den Dienst-Typ prüfen.")

    return {'layers': layers}
