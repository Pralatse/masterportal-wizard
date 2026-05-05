import io
import json
import zipfile
from pathlib import Path
from typing import Any, Dict

from fastapi import APIRouter
from fastapi.responses import Response

from generators import config_json, config_js, services_json, index_html, readme_md

router = APIRouter()

_BASE_DIR = Path(__file__).parent.parent


@router.post("/download")
async def download(wizard_state: Dict[str, Any]):
    project_name = wizard_state.get("projectName", "mein-portal")
    safe_name = project_name.replace(" ", "_")

    with open(_BASE_DIR / "data" / "baselayers.json", encoding="utf-8") as f:
        baselayers = json.load(f)

    templates_dir = _BASE_DIR / "templates"
    rest_services_text = (templates_dir / "rest-services.json").read_text(encoding="utf-8")
    rest_services_data = json.loads(rest_services_text)
    style = (templates_dir / "style_v3.json").read_text(encoding="utf-8")
    news = (templates_dir / "newsFeedPortalAlerts.json").read_text(encoding="utf-8")

    config_json_content = config_json.generate_config_json(wizard_state, baselayers, rest_services_data)
    config_js_content = config_js.generate_config_js(wizard_state)
    services_json_content = services_json.generate_services_json(wizard_state, baselayers)
    index_html_content = index_html.generate_index_html(wizard_state)
    readme_content = readme_md.generate_readme_md(wizard_state)

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(f"{safe_name}/config.json", config_json_content)
        zf.writestr(f"{safe_name}/config.js", config_js_content)
        zf.writestr(f"{safe_name}/index.html", index_html_content)
        zf.writestr(f"{safe_name}/resources/newsFeedPortalAlerts.json", news)
        zf.writestr("Portal_Allgemein/resources/services.json", services_json_content)
        zf.writestr("Portal_Allgemein/resources/rest-services.json", rest_services_text)
        zf.writestr("Portal_Allgemein/resources/style_v3.json", style)
        zf.writestr("README.md", readme_content)

    return Response(
        content=buf.getvalue(),
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}.zip"'},
    )
