(function () {
    const downloadBtn = document.getElementById('download-btn');
    const downloadStatus = document.getElementById('download-status');

    function updateSummary() {
        const el = document.getElementById('download-summary');
        if (!el) return;
        const name = wizardState.projectName || '—';
        const bl = wizardState.bundeslaender.join(', ') || '—';
        const crs = wizardState.crs.primary || '—';
        const activeTools = Object.entries(wizardState.tools).filter(([, v]) => v).length;
        const layerCount = wizardState.services.reduce((n, s) => n + s.layers.filter(l => l.selected).length, 0);
        el.innerHTML =
            '<table class="download-summary-table">' +
            '<tr><td>Projektname</td><td><strong>' + name + '</strong></td></tr>' +
            '<tr><td>Bundesland</td><td>' + bl + '</td></tr>' +
            '<tr><td>CRS</td><td>' + crs + '</td></tr>' +
            '<tr><td>Aktive Werkzeuge</td><td>' + activeTools + '</td></tr>' +
            '<tr><td>Eingebundene Layer</td><td>' + layerCount + '</td></tr>' +
            '</table>';
    }

    async function triggerDownload() {
        downloadBtn.disabled = true;
        downloadBtn.textContent = 'Wird generiert…';
        downloadStatus.textContent = '';
        downloadStatus.className = 'download-status';

        try {
            const res = await fetch('/api/download', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(wizardState),
            });

            if (!res.ok) {
                let msg = 'Fehler beim Generieren des ZIPs.';
                try {
                    const err = await res.json();
                    if (err.detail) msg = String(err.detail);
                } catch (_) {}
                downloadStatus.textContent = msg;
                downloadStatus.className = 'download-status download-error';
                return;
            }

            const blob = await res.blob();
            const safeName = (wizardState.projectName || 'portal').replace(/\s+/g, '_');
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = safeName + '.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            downloadStatus.textContent = 'ZIP erfolgreich heruntergeladen!';
            downloadStatus.className = 'download-status download-success';
        } catch (e) {
            downloadStatus.textContent = 'Netzwerkfehler: ' + e.message;
            downloadStatus.className = 'download-status download-error';
        } finally {
            downloadBtn.disabled = false;
            downloadBtn.textContent = 'Konfiguration herunterladen ↓';
        }
    }

    downloadBtn.addEventListener('click', triggerDownload);

    // Re-populate summary whenever step 6 becomes visible
    (function () {
        const _orig = window.showStep;
        window.showStep = function (n) {
            _orig(n);
            if (n === 6) updateSummary();
        };
    }());
}());
