/* ============================================
   WASIMASI — Application Logic
   SPA Navigation, Modals, Simulated Flows
   ============================================ */

// --- Navigation State ---
const screenHistory = [];
let currentRole = null;

// --- Screen Management ---
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById(screenId);
  if (screen) {
    screenHistory.push(screenId);
    screen.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function goBack() {
  if (screenHistory.length < 2) return;
  screenHistory.pop();
  const prev = screenHistory.pop() || 'screen-login';
  showScreen(prev);
}

// --- Login ---
function enterAsOwner() {
  currentRole = 'owner';
  showScreen('screen-owner-dashboard');
}

function enterAsClinic() {
  currentRole = 'clinic';
  showScreen('screen-clinic-panel');
}

function logout() {
  currentRole = null;
  screenHistory.length = 0;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-login').classList.add('active');
}

// --- Modal System ---
function openModal(html) {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-body').innerHTML = html;
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// Ctrl+K for search (clinic panel)
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    const searchInput = document.getElementById('clinicSearch');
    if (searchInput) searchInput.focus();
  }
});

// --- Pet Data ---
const PETS = {
  milanesa: {
    name: 'Milanesa',
    species: 'Felino',
    breed: 'Doméstico',
    sex: 'Hembra',
    age: '2 años',
    weight: '4.2 kg',
    dni: 'WM-2024-F887',
    owner: 'Camila Romero',
    ownerDni: 'DNI 72458961',
    color: 'Naranja atigrado',
    microchip: '985-124-567-890',
    vaccines: [
      { name: 'Triple Felina', date: '15 Mar 2024', next: '15 Mar 2025', status: 'Completo' },
      { name: 'Rabia', date: '15 Mar 2024', next: '15 Mar 2025', status: 'Completo' },
      { name: 'Leucemia Felina', date: '10 Ene 2024', next: '10 Ene 2025', status: 'Completo' },
      { name: 'Desparasitación', date: '02 Jun 2026', next: '02 Sep 2026', status: 'Pendiente' },
    ]
  },
  inti: {
    name: 'Inti Raymi',
    species: 'Alpaca',
    breed: 'Huacaya',
    sex: 'Macho',
    age: '4 años, 2 meses',
    weight: '42.5 kg',
    dni: 'ALP-2021-9844',
    owner: 'Diego Quispe',
    ownerDni: 'DNI 71234567',
    color: 'Blanco crema',
    microchip: '985-234-678-901',
    vaccines: [
      { name: 'Covexin 8 (Clostridiosis)', date: '14 Mar 2024', next: '14 Mar 2025', status: 'Completo' },
      { name: 'Vacuna Polivalente', date: '12 Oct 2023', next: '12 Oct 2024', status: 'Completo' },
      { name: 'Desparasitación', date: '05 Ago 2023', next: '05 Feb 2024', status: 'Vencido' },
    ]
  },
  pachakuti: {
    name: 'Pachakuti',
    species: 'Canino',
    breed: 'Perro de Montaña',
    sex: 'Macho',
    age: '3 años',
    weight: '28 kg',
    dni: 'WM-2023-C449',
    owner: 'Diego Quispe',
    ownerDni: 'DNI 71234567',
    color: 'Marrón y negro',
    microchip: '985-345-789-012',
    vaccines: [
      { name: 'Quadriple Canina', date: '20 Jun 2024', next: '20 Jun 2025', status: 'Completo' },
      { name: 'Rabia', date: '20 Jun 2024', next: '20 Jun 2025', status: 'Completo' },
      { name: 'Bordetella', date: '20 Jun 2024', next: '20 Jun 2025', status: 'Completo' },
      { name: 'Desparasitación', date: '15 Ene 2026', next: '15 Abr 2026', status: 'Pendiente' },
    ]
  }
};

// --- PET DNI Modal ---
function openPetModal(petKey) {
  const pet = PETS[petKey];
  if (!pet) return;

  const html = `
    <div class="dni-card">
      <div class="dni-header">
        <span class="material-symbols-outlined">badge</span>
        <h2>Wasimasi</h2>
      </div>
      <div class="dni-badge">${pet.dni}</div>
      <div class="dni-pet-name">${pet.name}</div>
      <div class="dni-details">
        <div class="dni-field">
          <span class="dni-label">Especie</span>
          <span class="dni-value">${pet.species}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Raza</span>
          <span class="dni-value">${pet.breed}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Sexo</span>
          <span class="dni-value">${pet.sex}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Edad</span>
          <span class="dni-value">${pet.age}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Color</span>
          <span class="dni-value">${pet.color}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Microchip</span>
          <span class="dni-value">${pet.microchip}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Propietario</span>
          <span class="dni-value">${pet.owner}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Doc. Propietario</span>
          <span class="dni-value">${pet.ownerDni}</span>
        </div>
      </div>
      <div class="dni-qr">
        <span class="material-symbols-outlined">qr_code_scanner</span>
      </div>
      <div class="dni-issued">Emitido por Wasimasi · Registro Nacional de Mascotas</div>
      <div class="dni-seal">
        <span class="material-symbols-outlined">verified</span>
        Documento Digital Verificado
      </div>
    </div>
  `;
  openModal(html);
}

// --- Vaccination Card Modal ---
function openVaccinationModal(petKey) {
  const pet = PETS[petKey];
  if (!pet) return;

  let rows = pet.vaccines.map(v => `
    <tr>
      <td>${v.name}</td>
      <td>${v.date}</td>
      <td>${v.next}</td>
      <td>
        <span class="vaccine-status ${v.status === 'Completo' ? 'completed' : ''}">
          <span class="material-symbols-outlined" style="font-size:1rem;">
            ${v.status === 'Completo' ? 'check_circle' : 'schedule'}
          </span>
          ${v.status}
        </span>
      </td>
    </tr>
  `).join('');

  const html = `
    <div class="vaccine-card">
      <div class="vaccine-header">
        <span class="material-symbols-outlined" style="font-size:2rem; margin-bottom:0.5rem;">vaccines</span>
        <h2>Carnet de Vacunación</h2>
        <p>Wasimasi — Registro Nacional de Vacunación</p>
      </div>
      <div class="vaccine-pet-info">
        <span class="material-symbols-outlined">pets</span>
        ${pet.name} · ${pet.dni}
      </div>
      <table class="vaccine-table">
        <thead>
          <tr>
            <th>Vacuna</th>
            <th>Fecha Aplicación</th>
            <th>Próxima Dosis</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
  openModal(html);
}

// --- Toast Notification ---
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// --- Clinic Search Simulation ---
let searchTimeout = null;
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('clinicSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      clearTimeout(searchTimeout);
      const val = this.value.trim();
      if (val.toLowerCase().includes('inti') || val.toLowerCase().includes('alp')) {
        searchTimeout = setTimeout(() => {
          showToast('Paciente encontrado: Inti Raymi (ALP-2021-9844)');
        }, 600);
      } else if (val.length >= 3) {
        searchTimeout = setTimeout(() => {
          showToast('Buscando paciente...');
        }, 400);
      }
    });
  }

  // --- Form Submission Simulation ---
  const form = document.getElementById('attentionForm');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = document.getElementById('submitBtn');
      const text = document.getElementById('submitText');
      const spinner = document.getElementById('submitSpinner');
      btn.disabled = true;
      text.textContent = 'Guardando...';
      spinner.style.display = 'inline-block';
      setTimeout(() => {
        spinner.style.display = 'none';
        text.textContent = '¡Registro Guardado!';
        btn.style.background = '#3a6753';
        btn.style.boxShadow = '0 4px 0 0 #1e3d2f';
        showToast('✅ Atención médica registrada exitosamente');
        setTimeout(() => {
          text.textContent = 'Finalizar y Guardar Registro';
          btn.style.background = '';
          btn.style.boxShadow = '';
          btn.disabled = false;
          form.reset();
        }, 2000);
      }, 1500);
    });
  }

  // Keyboard shortcut hint for Ctrl+K
  const searchHint = document.querySelector('.search-hint');
  if (searchHint) {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    searchHint.textContent = isMac ? '⌘K' : 'Ctrl+K';
  }
});

// --- Click outside modal to close ---
document.addEventListener('click', (e) => {
  const overlay = document.getElementById('modal-overlay');
  if (e.target === overlay) closeModal();
});
