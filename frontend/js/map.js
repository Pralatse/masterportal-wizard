// map.js — Leaflet-Karte & Bundesland-Auswahl (Schritt 2A)

let mapBundesland = null;
let bundeslandLayers = {}; // name → Leaflet layer
let crsData = null;

const STYLE_DEFAULT = {
    fillColor: '#b8d4ea',
    fillOpacity: 0.5,
    weight: 1.5,
    color: '#4a7ba7'
};
const STYLE_HOVER = {
    fillColor: '#7aafd4',
    fillOpacity: 0.65,
    weight: 2,
    color: '#2a6090'
};
const STYLE_SELECTED = {
    fillColor: '#1a4a7a',
    fillOpacity: 0.7,
    weight: 2.5,
    color: '#0f2d4d'
};

function initBundeslandMap() {
    if (mapBundesland) {
        mapBundesland.invalidateSize();
        return;
    }

    mapBundesland = L.map('map-bundesland', { scrollWheelZoom: false })
        .setView([51.2, 10.4], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapBundesland);

    fetch('/data/bundeslaender.geojson')
        .then(r => r.json())
        .then(data => {
            L.geoJSON(data, {
                style: STYLE_DEFAULT,
                onEachFeature: (feature, layer) => {
                    const name = feature.properties.name;
                    bundeslandLayers[name] = layer;
                    layer.bindTooltip(name, {
                        sticky: true,
                        className: 'bundesland-tooltip'
                    });
                    layer.on({
                        click: () => toggleBundesland(name),
                        mouseover: () => {
                            if (!wizardState.bundeslaender.includes(name)) {
                                layer.setStyle(STYLE_HOVER);
                            }
                        },
                        mouseout: () => {
                            if (!wizardState.bundeslaender.includes(name)) {
                                layer.setStyle(STYLE_DEFAULT);
                            }
                        }
                    });
                }
            }).addTo(mapBundesland);

            // Restore selection if user navigated back
            wizardState.bundeslaender.forEach(name => {
                if (bundeslandLayers[name]) {
                    bundeslandLayers[name].setStyle(STYLE_SELECTED);
                }
            });
            if (wizardState.bundeslaender.length > 0) {
                zoomToSelection();
            }
        });
}

async function toggleBundesland(name) {
    const idx = wizardState.bundeslaender.indexOf(name);

    if (idx === -1) {
        wizardState.bundeslaender.push(name);
        if (bundeslandLayers[name]) bundeslandLayers[name].setStyle(STYLE_SELECTED);
    } else {
        wizardState.bundeslaender.splice(idx, 1);
        if (bundeslandLayers[name]) bundeslandLayers[name].setStyle(STYLE_DEFAULT);
    }

    // StartCenter reset on every Bundesland change
    wizardState.startCenter = { lat: null, lng: null };

    zoomToSelection();
    await updateCrsSuggestions();
    updateSelectionDisplay();
}

function zoomToSelection() {
    if (wizardState.bundeslaender.length === 0) {
        mapBundesland.setView([51.2, 10.4], 6);
        return;
    }
    const layers = wizardState.bundeslaender
        .map(n => bundeslandLayers[n])
        .filter(Boolean);
    if (layers.length === 0) return;
    const bounds = layers.reduce(
        (acc, l) => acc.extend(l.getBounds()),
        L.latLngBounds([])
    );
    if (bounds.isValid()) {
        mapBundesland.fitBounds(bounds, { padding: [30, 30] });
    }
}

async function updateCrsSuggestions() {
    if (!crsData) {
        const resp = await fetch('/data/crs_mapping.json');
        crsData = await resp.json();
    }

    // Collect and deduplicate CRS from all selected states
    const crsMap = {};
    for (const stateName of wizardState.bundeslaender) {
        const stateCrs = crsData[stateName] || [];
        for (const crs of stateCrs) {
            if (!crsMap[crs.epsg]) {
                crsMap[crs.epsg] = { ...crs, primary: false };
            }
        }
    }

    const available = Object.values(crsMap);

    // Primary = first primary entry of first selected state
    let primaryEpsg = '';
    if (wizardState.bundeslaender.length > 0) {
        const firstState = crsData[wizardState.bundeslaender[0]] || [];
        const primaryEntry = firstState.find(c => c.primary);
        if (primaryEntry) primaryEpsg = primaryEntry.epsg;
    }
    if (!primaryEpsg && available.length > 0) primaryEpsg = available[0].epsg;

    available.forEach(c => { c.primary = (c.epsg === primaryEpsg); });

    wizardState.crs.available = available;
    wizardState.crs.selected = available.map(c => c.epsg);
    wizardState.crs.primary = primaryEpsg;

    renderCrsPanel(available);
}

function renderCrsPanel(available) {
    const panel = document.getElementById('crs-panel');
    const list = document.getElementById('crs-list');

    if (available.length === 0) {
        panel.style.display = 'none';
        return;
    }

    panel.style.display = 'block';
    list.innerHTML = '';

    available.forEach(crs => {
        const div = document.createElement('div');
        div.className = 'crs-item';
        div.innerHTML = `
            <label class="crs-label">
                <input type="checkbox" class="crs-checkbox" value="${crs.epsg}"
                    ${wizardState.crs.selected.includes(crs.epsg) ? 'checked' : ''}>
                <span class="crs-info">
                    <span class="crs-epsg">${crs.epsg}</span>
                    <span class="crs-title">${crs.title}</span>
                    ${crs.primary ? '<span class="crs-badge">Primär</span>' : ''}
                </span>
            </label>
        `;
        const cb = div.querySelector('input');
        cb.addEventListener('change', () => {
            if (cb.checked) {
                if (!wizardState.crs.selected.includes(crs.epsg)) {
                    wizardState.crs.selected.push(crs.epsg);
                }
            } else {
                wizardState.crs.selected = wizardState.crs.selected.filter(e => e !== crs.epsg);
            }
        });
        list.appendChild(div);
    });
}

function updateSelectionDisplay() {
    const el = document.getElementById('selected-bundeslaender');
    if (!el) return;
    if (wizardState.bundeslaender.length === 0) {
        el.textContent = '';
    } else {
        el.textContent = 'Ausgewählt: ' + wizardState.bundeslaender.join(', ');
    }
}

// Wrap showStep from wizard.js to trigger map init when step 2 becomes visible
(function patchShowStep() {
    const orig = window.showStep;
    window.showStep = function (n) {
        orig(n);
        if (n === 2) {
            setTimeout(initBundeslandMap, 50);
        }
    };
})();
