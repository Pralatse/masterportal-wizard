// tools.js — Werkzeuge-Toggles (Schritt 3)

const TOOLS_CONFIG = [
    { key: 'legend',         name: 'Legende',              desc: 'Zeigt eine Kartenlegende mit Erklärungen zu den dargestellten Layern.' },
    { key: 'shareView',      name: 'Ansicht teilen',       desc: 'Erzeugt einen Link und QR-Code, mit dem der aktuelle Kartenausschnitt geteilt werden kann.' },
    { key: 'addWMS',         name: 'WMS hinzufügen',       desc: 'Ermöglicht Nutzern, eigene WMS-Dienste zur Karte hinzuzufügen.' },
    { key: 'measure',        name: 'Messen',               desc: 'Misst Strecken und Flächen direkt in der Karte.' },
    { key: 'coordToolkit',   name: 'Koordinaten-Werkzeug', desc: 'Zeigt Koordinaten beim Klick auf die Karte an und ermöglicht die Suche nach Koordinaten.' },
    { key: 'draw',           name: 'Zeichnen',             desc: 'Ermöglicht das Einzeichnen von Punkten, Linien und Flächen auf der Karte.' },
    { key: 'fileImport',     name: 'Datei-Import',         desc: 'Lädt lokale GeoJSON-, KML- oder GPX-Dateien in die Karte.' },
    { key: 'scaleSwitcher',  name: 'Maßstabsschalter',    desc: 'Zeigt einen Dropdown zur direkten Maßstabsauswahl an.' },
    { key: 'bufferAnalysis', name: 'Pufferanalyse',        desc: 'Erstellt Pufferzonen um ausgewählte Objekte auf der Karte.' },
    {
        key: 'pdfPrint',
        name: 'PDF-Druck',
        desc: 'Druckt den aktuellen Kartenausschnitt als PDF-Datei.',
        warning: 'Erfordert zusätzliche Server-Einrichtung (mapfish + Tomcat)'
    }
];

function renderToolsPanel() {
    const list = document.getElementById('tools-list');
    if (!list) return;
    list.innerHTML = '';
    TOOLS_CONFIG.forEach(tool => {
        const div = document.createElement('div');
        div.className = 'tool-item';
        const checked = wizardState.tools[tool.key] ? 'checked' : '';
        const warningHTML = tool.warning
            ? `<p class="tool-warning">⚠ ${tool.warning}</p>`
            : '';
        div.innerHTML = `
            <label class="toggle-label" for="tool-${tool.key}">
                <span class="toggle-text">
                    <span class="toggle-name">${tool.name}</span>
                    <span class="toggle-desc">${tool.desc}</span>
                </span>
                <span class="toggle-switch">
                    <input type="checkbox" id="tool-${tool.key}" class="toggle-input" ${checked}>
                    <span class="toggle-slider"></span>
                </span>
            </label>
            ${warningHTML}`;
        const cb = div.querySelector(`#tool-${tool.key}`);
        cb.addEventListener('change', () => {
            wizardState.tools[tool.key] = cb.checked;
        });
        list.appendChild(div);
    });
}

renderToolsPanel();
