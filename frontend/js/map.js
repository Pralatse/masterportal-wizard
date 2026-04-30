// map.js — Leaflet-Karte & Bundesland-Auswahl (Schritt 2A + 2B)

let mapBundesland = null;
let bundeslandLayers = {};
let crsData = null;
let mapStartCenter = null;
let startCenterMarker = null;

const STYLE_DEFAULT  = { fillColor: '#b8d4ea', fillOpacity: 0.5,  weight: 1.5, color: '#4a7ba7' };
const STYLE_HOVER    = { fillColor: '#7aafd4', fillOpacity: 0.65, weight: 2,   color: '#2a6090' };
const STYLE_SELECTED = { fillColor: '#1a4a7a', fillOpacity: 0.7,  weight: 2.5, color: '#0f2d4d' };

function initBundeslandMap() {
    if (mapBundesland) { mapBundesland.invalidateSize(); return; }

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
                    layer.bindTooltip(name, { sticky: true, className: 'bundesland-tooltip' });
                    layer.on({
                        click:     () => toggleBundesland(name),
                        mouseover: () => { if (!wizardState.bundeslaender.includes(name)) layer.setStyle(STYLE_HOVER); },
                        mouseout:  () => { if (!wizardState.bundeslaender.includes(name)) layer.setStyle(STYLE_DEFAULT); }
                    });
                }
            }).addTo(mapBundesland);

            // Restore selection if user navigated back
            wizardState.bundeslaender.forEach(name => {
                if (bundeslandLayers[name]) bundeslandLayers[name].setStyle(STYLE_SELECTED);
            });
            if (wizardState.bundeslaender.length > 0) zoomToSelection();
        });
}

function initStartCenterMap() {
    if (!document.getElementById('map-startcenter')) return;

    if (!mapStartCenter) {
        mapStartCenter = L.map('map-startcenter', { scrollWheelZoom: true })
            .setView([51.2, 10.4], 6);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapStartCenter);

        mapStartCenter.on('click', (e) => {
            const { lat, lng } = e.latlng;
            wizardState.startCenter = {
                lat: parseFloat(lat.toFixed(6)),
                lng: parseFloat(lng.toFixed(6))
            };
            if (startCenterMarker) {
                startCenterMarker.setLatLng(e.latlng);
            } else {
                startCenterMarker = L.marker(e.latlng).addTo(mapStartCenter);
            }
            const el = document.getElementById('startcenter-coords');
            if (el) el.textContent = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
        });
    } else {
        mapStartCenter.invalidateSize();
    }

    zoomStartCenterToSelection();

    // Restore existing marker on back-navigation
    if (wizardState.startCenter.lat !== null) {
        const latlng = [wizardState.startCenter.lat, wizardState.startCenter.lng];
        if (startCenterMarker) {
            startCenterMarker.setLatLng(latlng);
        } else {
            startCenterMarker = L.marker(latlng).addTo(mapStartCenter);
        }
        const el = document.getElementById('startcenter-coords');
        if (el) el.textContent = `Lat: ${wizardState.startCenter.lat.toFixed(5)}, Lng: ${wizardState.startCenter.lng.toFixed(5)}`;
    }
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

    resetStartCenter();
    updateStartCenterVisibility();
    zoomToSelection();
    await updateCrsSuggestions();
    updateSelectionDisplay();

    if (wizardState.bundeslaender.length > 0) {
        setTimeout(initStartCenterMap, 50);
    }
}

function resetStartCenter() {
    wizardState.startCenter = { lat: null, lng: null };
    if (startCenterMarker && mapStartCenter) {
        mapStartCenter.removeLayer(startCenterMarker);
        startCenterMarker = null;
    }
    const el = document.getElementById('startcenter-coords');
    if (el) el.textContent = '';
}

function updateStartCenterVisibility() {
    const section = document.getElementById('startcenter-section');
    if (!section) return;
    section.style.display = wizardState.bundeslaender.length > 0 ? 'block' : 'none';
}

function zoomToSelection() {
    if (wizardState.bundeslaender.length === 0) { mapBundesland.setView([51.2, 10.4], 6); return; }
    const layers = wizardState.bundeslaender.map(n => bundeslandLayers[n]).filter(Boolean);
    if (layers.length === 0) return;
    const bounds = layers.reduce((acc, l) => acc.extend(l.getBounds()), L.latLngBounds([]));
    if (bounds.isValid()) mapBundesland.fitBounds(bounds, { padding: [30, 30] });
}

function zoomStartCenterToSelection() {
    if (!mapStartCenter) return;
    if (wizardState.bundeslaender.length === 0) { mapStartCenter.setView([51.2, 10.4], 6); return; }
    const layers = wizardState.bundeslaender.map(n => bundeslandLayers[n]).filter(Boolean);
    if (layers.length === 0) return;
    const bounds = layers.reduce((acc, l) => acc.extend(l.getBounds()), L.latLngBounds([]));
    if (bounds.isValid()) mapStartCenter.fitBounds(bounds, { padding: [20, 20] });
}

async function updateCrsSuggestions() {
    if (!crsData) {
        const resp = await fetch('/data/crs_mapping.json');
        crsData = await resp.json();
    }
    const crsMap = {};
    for (const stateName of wizardState.bundeslaender) {
        for (const crs of (crsData[stateName] || [])) {
            if (!crsMap[crs.epsg]) crsMap[crs.epsg] = { ...crs, primary: false };
        }
    }
    const available = Object.values(crsMap);
    let primaryEpsg = '';
    if (wizardState.bundeslaender.length > 0) {
        const firstState = crsData[wizardState.bundeslaender[0]] || [];
        const primaryEntry = firstState.find(c => c.primary);
        if (primaryEntry) primaryEpsg = primaryEntry.epsg;
    }
    if (!primaryEpsg && available.length > 0) primaryEpsg = available[0].epsg;
    available.forEach(c => { c.primary = (c.epsg === primaryEpsg); });
    wizardState.crs.available = available;
    wizardState.crs.selected  = available.map(c => c.epsg);
    wizardState.crs.primary   = primaryEpsg;
    renderCrsPanel(available);
}

function renderCrsPanel(available) {
    const panel = document.getElementById('crs-panel');
    const list  = document.getElementById('crs-list');
    if (available.length === 0) { panel.style.display = 'none'; return; }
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
            </label>`;
        const cb = div.querySelector('input');
        cb.addEventListener('change', () => {
            if (cb.checked) { if (!wizardState.crs.selected.includes(crs.epsg)) wizardState.crs.selected.push(crs.epsg); }
            else { wizardState.crs.selected = wizardState.crs.selected.filter(e => e !== crs.epsg); }
        });
        list.appendChild(div);
    });
}

function updateSelectionDisplay() {
    const el = document.getElementById('selected-bundeslaender');
    if (!el) return;
    el.textContent = wizardState.bundeslaender.length === 0 ? '' : 'Ausgewählt: ' + wizardState.bundeslaender.join(', ');
}

function renderZoomChips() {
    const container = document.getElementById('zoom-chips');
    if (!container) return;
    container.innerHTML = '';
    wizardState.zoomLevels.forEach((scale, idx) => {
        const chip = document.createElement('span');
        chip.className = 'zoom-chip';
        const removeBtn = wizardState.zoomLevels.length > 1
            ? `<button class="zoom-chip-remove" title="Entfernen">×</button>`
            : '';
        chip.innerHTML = `1 : ${scale.toLocaleString('de-DE')}${removeBtn}`;
        const btn = chip.querySelector('.zoom-chip-remove');
        if (btn) {
            btn.addEventListener('click', () => {
                wizardState.zoomLevels.splice(idx, 1);
                renderZoomChips();
            });
        }
        container.appendChild(chip);
    });
}

// Zoom level buttons
const zoomAddTopBtn    = document.getElementById('zoom-add-top');
const zoomAddBottomBtn = document.getElementById('zoom-add-bottom');
const layerPillsToggle = document.getElementById('layer-pills-toggle');

if (zoomAddTopBtn) {
    zoomAddTopBtn.addEventListener('click', () => {
        wizardState.zoomLevels.unshift(wizardState.zoomLevels[0] * 2);
        renderZoomChips();
    });
}
if (zoomAddBottomBtn) {
    zoomAddBottomBtn.addEventListener('click', () => {
        const last = wizardState.zoomLevels[wizardState.zoomLevels.length - 1];
        const next = Math.round(last / 2);
        if (next >= 100) {
            wizardState.zoomLevels.push(next);
            renderZoomChips();
        }
    });
}
if (layerPillsToggle) {
    layerPillsToggle.checked = wizardState.layerPills;
    layerPillsToggle.addEventListener('change', () => {
        wizardState.layerPills = layerPillsToggle.checked;
    });
}

// Wrap showStep from wizard.js to trigger map inits when step 2 becomes visible
(function patchShowStep() {
    const orig = window.showStep;
    window.showStep = function (n) {
        orig(n);
        if (n === 2) {
            setTimeout(() => {
                initBundeslandMap();
                updateStartCenterVisibility();
                if (wizardState.bundeslaender.length > 0) initStartCenterMap();
                renderZoomChips();
            }, 50);
        }
    };
})();
