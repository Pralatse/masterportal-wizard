// services.js — Geodatendienste (Schritt 4)

const GEOPORTAL_LINKS = {
    'Baden-Württemberg': 'https://www.geoportal-bw.de/',
    'Bayern': 'https://geoportal.bayern.de/',
    'Berlin': 'https://fbinter.stadt-berlin.de/fb/',
    'Brandenburg': 'https://geoportal.brandenburg.de/',
    'Bremen': 'https://geoportal.bremen.de/',
    'Hamburg': 'https://geodienste.hamburg.de/',
    'Hessen': 'https://gds.hessen.de/',
    'Mecklenburg-Vorpommern': 'https://www.geoportal-mv.de/',
    'Niedersachsen': 'https://www.geoportal.niedersachsen.de/',
    'Nordrhein-Westfalen': 'https://www.geoportal.nrw/',
    'Rheinland-Pfalz': 'https://www.geoportal.rlp.de/',
    'Saarland': 'https://www.geoportal.saarland.de/',
    'Sachsen': 'https://www.geoportal.sachsen.de/',
    'Sachsen-Anhalt': 'https://www.geodatenportal.sachsen-anhalt.de/',
    'Schleswig-Holstein': 'https://geoportal.schleswig-holstein.de/',
    'Thüringen': 'https://www.geoportal-th.de/'
};

function _geoportalUrl() {
    const bl = wizardState.bundeslaender[0];
    return bl ? (GEOPORTAL_LINKS[bl] || null) : null;
}

function _updateAddButton() {
    const btn = document.getElementById('add-service-btn');
    if (btn) btn.style.display = wizardState.services.length >= 3 ? 'none' : '';
}

function _renderLayerList(serviceObj, container) {
    container.innerHTML = '';
    const header = document.createElement('p');
    header.className = 'layer-list-header';
    header.textContent = serviceObj.layers.length + ' Layer gefunden:';
    container.appendChild(header);

    const ul = document.createElement('ul');
    ul.className = 'layer-list';

    serviceObj.layers.forEach((layer, idx) => {
        const li = document.createElement('li');
        li.className = 'layer-item';
        const absHtml = layer.abstract
            ? `<p class="layer-abstract">${layer.abstract}</p>`
            : '';
        li.innerHTML = `
            <span class="drag-handle" title="Ziehen zum Umsortieren">⠿</span>
            <div class="layer-info">
                <label class="layer-label">
                    <input type="checkbox" class="layer-checkbox" ${layer.selected ? 'checked' : ''}>
                    <span class="layer-title">${layer.title || layer.name}</span>
                </label>
                ${absHtml}
            </div>`;
        li.querySelector('.layer-checkbox').addEventListener('change', (e) => {
            serviceObj.layers[idx].selected = e.target.checked;
        });
        ul.appendChild(li);
    });

    container.appendChild(ul);

    if (typeof Sortable !== 'undefined') {
        new Sortable(ul, {
            handle: '.drag-handle',
            animation: 150,
            onEnd(evt) {
                const moved = serviceObj.layers.splice(evt.oldIndex, 1)[0];
                serviceObj.layers.splice(evt.newIndex, 0, moved);
                serviceObj.layers.forEach((l, i) => { l.order = i; });
            }
        });
    }
}

async function _fetchLayers(serviceObj, block) {
    const urlInput = block.querySelector('.service-url-input');
    const fetchBtn = block.querySelector('.service-fetch-btn');
    const spinner = block.querySelector('.service-spinner');
    const layersDiv = block.querySelector('.service-layers');
    const errorDiv = block.querySelector('.service-error');
    const odisLink = block.querySelector('.service-odis-link');

    const url = urlInput.value.trim();
    if (!url) return;

    serviceObj.url = url;
    serviceObj.status = 'loading';
    serviceObj.layers = [];
    serviceObj.error = null;

    fetchBtn.disabled = true;
    fetchBtn.textContent = 'Lädt…';
    spinner.style.display = '';
    layersDiv.style.display = 'none';
    errorDiv.style.display = 'none';
    odisLink.style.display = 'none';

    try {
        const res = await fetch('/api/proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, type: serviceObj.type })
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || `HTTP ${res.status}`);
        }
        const data = await res.json();
        serviceObj.status = 'success';
        serviceObj.layers = data.layers.map((l, i) => ({ ...l, selected: true, order: i }));

        spinner.style.display = 'none';
        _renderLayerList(serviceObj, layersDiv);
        layersDiv.style.display = '';
        if (serviceObj.type === 'WFS') odisLink.style.display = '';

    } catch (err) {
        serviceObj.status = 'error';
        serviceObj.error = err.message;
        spinner.style.display = 'none';

        const gpUrl = _geoportalUrl();
        const gpHtml = gpUrl
            ? `<a href="${gpUrl}" target="_blank" class="service-link">Zum Geoportal des Bundeslandes ↗</a>`
            : '';
        errorDiv.innerHTML = `<p class="service-error-text">Fehler: ${err.message}</p>${gpHtml}`;
        errorDiv.style.display = '';
    } finally {
        fetchBtn.disabled = false;
        fetchBtn.textContent = 'Abrufen';
    }
}

function _addServiceBlock() {
    if (wizardState.services.length >= 3) return;

    const serviceObj = {
        id: 'svc-' + Date.now(),
        type: 'WMS',
        url: '',
        status: 'idle',
        layers: [],
        error: null
    };
    wizardState.services.push(serviceObj);

    const container = document.getElementById('services-container');
    const block = document.createElement('div');
    block.className = 'service-block';
    block.dataset.id = serviceObj.id;
    block.innerHTML = `
        <div class="service-header">
            <select class="service-type-select">
                <option value="WMS">WMS</option>
                <option value="WFS">WFS</option>
            </select>
            <input type="text" class="service-url-input form-input" placeholder="https://…">
            <button class="btn btn-secondary service-fetch-btn">Abrufen</button>
            <button class="btn btn-secondary service-remove-btn" title="Dienst entfernen">×</button>
        </div>
        <div class="service-spinner" style="display:none;">
            <span class="spinner-circle"></span>
        </div>
        <div class="service-layers" style="display:none;"></div>
        <div class="service-odis-link" style="display:none;">
            <a href="https://odis-berlin.de/" target="_blank" class="service-link">WFS-Layer im ODIS-Explorer erkunden ↗</a>
        </div>
        <div class="service-error" style="display:none;"></div>`;

    const typeSelect = block.querySelector('.service-type-select');
    const urlInput = block.querySelector('.service-url-input');
    const fetchBtn = block.querySelector('.service-fetch-btn');
    const removeBtn = block.querySelector('.service-remove-btn');

    typeSelect.addEventListener('change', () => { serviceObj.type = typeSelect.value; });
    urlInput.addEventListener('input', () => { serviceObj.url = urlInput.value; });
    fetchBtn.addEventListener('click', () => _fetchLayers(serviceObj, block));
    urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') _fetchLayers(serviceObj, block);
    });
    removeBtn.addEventListener('click', () => {
        block.remove();
        wizardState.services = wizardState.services.filter(s => s.id !== serviceObj.id);
        _updateAddButton();
    });

    container.appendChild(block);
    _updateAddButton();
    urlInput.focus();
}

document.getElementById('add-service-btn').addEventListener('click', _addServiceBlock);
_updateAddButton();
