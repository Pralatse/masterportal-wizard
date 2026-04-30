const wizardState = {
  projectName: "",
  footer: { contact: "", imprint: "", license: "" },

  bundeslaender: [],
  crs: { available: [], selected: [], primary: "" },
  startCenter: { lat: null, lng: null },
  zoomLevels: [500000, 250000, 150000, 100000, 60000, 30000, 15000, 7500, 3500, 1500],
  layerPills: true,

  tools: {
    legend: true,
    shareView: true,
    measure: true,
    coordToolkit: true,
    draw: true,
    addWMS: true,
    fileImport: false,
    scaleSwitcher: false,
    bufferAnalysis: false,
    pdfPrint: false
  },

  services: []
};

const TOTAL_STEPS = 6;
let currentStep = 1;

function showStep(n) {
  document.querySelectorAll('.step-panel').forEach(panel => {
    panel.style.display = 'none';
  });
  document.getElementById('step-' + n).style.display = 'block';
  document.getElementById('step-indicator').textContent = 'Schritt ' + n + ' von ' + TOTAL_STEPS;
  currentStep = n;
}

function goNext(from) {
  if (from === 1 && !wizardState.projectName.trim()) {
    alert('Bitte gib einen Projektnamen ein.');
    return;
  }
  if (from === 2 && wizardState.bundeslaender.length === 0) {
    alert('Bitte wähle mindestens ein Bundesland aus.');
    return;
  }
  showStep(from + 1);
}

function goBack(from) {
  showStep(from - 1);
}

document.getElementById('next-1').addEventListener('click', () => goNext(1));
document.getElementById('next-2').addEventListener('click', () => goNext(2));
document.getElementById('next-3').addEventListener('click', () => goNext(3));
document.getElementById('next-4').addEventListener('click', () => goNext(4));
document.getElementById('next-5').addEventListener('click', () => goNext(5));

document.getElementById('back-2').addEventListener('click', () => goBack(2));
document.getElementById('back-3').addEventListener('click', () => goBack(3));
document.getElementById('back-4').addEventListener('click', () => goBack(4));
document.getElementById('back-5').addEventListener('click', () => goBack(5));
document.getElementById('back-6').addEventListener('click', () => goBack(6));

// Step 1 inputs → wizardState + button state
const projectNameInput = document.getElementById('project-name');
const next1Btn = document.getElementById('next-1');

projectNameInput.addEventListener('input', () => {
  wizardState.projectName = projectNameInput.value;
  next1Btn.disabled = !wizardState.projectName.trim();
});

document.getElementById('footer-contact').addEventListener('input', (e) => {
  wizardState.footer.contact = e.target.value;
});
document.getElementById('footer-imprint').addEventListener('input', (e) => {
  wizardState.footer.imprint = e.target.value;
});
document.getElementById('footer-license').addEventListener('input', (e) => {
  wizardState.footer.license = e.target.value;
});

window.addEventListener('beforeunload', (e) => {
  if (wizardState.projectName || wizardState.bundeslaender.length > 0) {
    e.preventDefault();
  }
});

showStep(1);
