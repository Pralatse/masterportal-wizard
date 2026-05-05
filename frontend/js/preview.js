// preview.js — Schritt 5 Vorschau-Mockup

function renderPreview() {
    const mapArea = document.getElementById('preview-map-area');
    const layerList = document.getElementById('preview-layer-list');
    const toolsSidebar = document.getElementById('preview-tools-sidebar');

    // 1. Background image: first selected Bundesland → lowercase filename
    const bl = wizardState.bundeslaender[0];
    if (bl) {
        const filename = bl.toLowerCase() + '.jpg';
        mapArea.style.backgroundImage = `url('/static/assets/preview-maps/${filename}')`;
    } else {
        mapArea.style.backgroundImage = 'none';
    }

    // 2. Layer list from selected layers across all services
    layerList.innerHTML = '';
    const activeLayers = [];
    wizardState.services.forEach(svc => {
        svc.layers.filter(l => l.selected).forEach(l => {
            activeLayers.push(l.title || l.name);
        });
    });
    if (activeLayers.length === 0) {
        const p = document.createElement('p');
        p.className = 'preview-empty';
        p.textContent = 'Keine Dienste eingebunden';
        layerList.appendChild(p);
    } else {
        activeLayers.forEach(name => {
            const div = document.createElement('div');
            div.className = 'preview-layer-item';
            div.textContent = name;
            layerList.appendChild(div);
        });
    }

    // 3. Active tools — rendered with section title
    toolsSidebar.innerHTML = '<p class="preview-section-label">Werkzeuge</p>';
    const activeTools = TOOLS_CONFIG.filter(t => wizardState.tools[t.key]);
    if (activeTools.length === 0) {
        const p = document.createElement('p');
        p.className = 'preview-empty';
        p.textContent = 'Keine Werkzeuge aktiv';
        toolsSidebar.appendChild(p);
    } else {
        activeTools.forEach(tool => {
            const div = document.createElement('div');
            div.className = 'preview-tool-item';
            div.textContent = tool.name;
            toolsSidebar.appendChild(div);
        });
    }
}

// Re-render whenever step 5 becomes visible
(function () {
    const _orig = window.showStep;
    window.showStep = function (n) {
        _orig(n);
        if (n === 5) renderPreview();
    };
}());
