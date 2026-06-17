/* ============================================
   WASIMASI — Application Logic
   SPA Navigation, Modals, Simulated Flows
   ============================================ */

// --- Navigation State ---
const screenHistory = [];
let currentRole = null;
let idClinica = 0;
let historialData = [];
let currentMascota = null;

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
  loadMascotas();
  actualizarHeaderUsuario();
}

function enterAsClinic() {
  currentRole = 'clinic';
  showScreen('screen-clinic-panel');
  cargarPacientesClinica();
  cargarEstadisticasClinica();
  cargarTodosPacientesClinica();
  actualizarHeaderUsuario();
}

function logout() {
  localStorage.clear();
  location.reload();
}

function actualizarHeaderUsuario() {
  const nombre = localStorage.getItem('nombre') || 'Usuario';
  document.querySelectorAll('.topbar-user').forEach(el => { el.textContent = nombre; });
}

function toggleDropdown(e) {
  e.stopPropagation();
  const parent = e.currentTarget.closest('.topbar-right');
  if (!parent) return;
  const dropdown = parent.querySelector('.user-dropdown');
  if (!dropdown) return;
  const isOpen = dropdown.style.display === 'block';
  document.querySelectorAll('.user-dropdown').forEach(d => d.style.display = 'none');
  dropdown.style.display = isOpen ? 'none' : 'block';
}

document.addEventListener('click', () => {
  document.querySelectorAll('.user-dropdown').forEach(d => d.style.display = 'none');
});

// --- Dark Mode ---
function toggleDarkMode() {
  const body = document.body;
  body.classList.toggle('dark-theme');
  const isDark = body.classList.contains('dark-theme');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  document.querySelectorAll('.dropdown-dark-icon').forEach(el => { el.textContent = isDark ? 'light_mode' : 'dark_mode'; });
  document.querySelectorAll('.dropdown-dark-text').forEach(el => { el.textContent = isDark ? 'Modo Claro' : 'Modo Oscuro'; });
}

function restaurarTema() {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
    document.querySelectorAll('.dropdown-dark-icon').forEach(el => { el.textContent = 'light_mode'; });
    document.querySelectorAll('.dropdown-dark-text').forEach(el => { el.textContent = 'Modo Claro'; });
  }
}

// --- Add Pet Modal ---
function abrirAddPet() {
  document.getElementById('add-pet-modal').classList.add('active');
}

function cerrarAddPet() {
  document.getElementById('add-pet-modal').classList.remove('active');
  document.getElementById('addPetForm').reset();
  const especieOtro = document.getElementById('especie_otra');
  if (especieOtro) especieOtro.style.display = 'none';
}

async function guardarMascota(e) {
  e.preventDefault();
  const btn = document.getElementById('addPetBtn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Guardando...';

  try {
    const especieSelect = document.getElementById('addPetEspecie');
    const especieOtro = document.getElementById('especie_otra');
    const especie = especieSelect.value === 'Otro'
      ? especieOtro.value.trim()
      : especieSelect.value;

    // Upload image first if a file is selected
    const fotoInput = document.getElementById('fotoMascota');
    let fotoUrl = '';
    if (fotoInput && fotoInput.files.length > 0) {
      const formDataImg = new FormData();
      formDataImg.append('foto', fotoInput.files[0]);
      const imgRes = await fetch('api/procesar_foto_mascota.php', {
        method: 'POST',
        body: formDataImg
      });
      const imgData = await imgRes.json();
      if (imgData.success) {
        fotoUrl = imgData.ruta_final;
      } else {
        showToast('Error al subir la imagen: ' + (imgData.message || 'Desconocido'));
        btn.disabled = false;
        btn.innerHTML = '<span class="material-symbols-outlined">add</span> Registrar Mascota';
        return;
      }
    }

    // Submit pet data as FormData
    const formData = new FormData();
    formData.append('id_usuario', parseInt(localStorage.getItem('id_usuario'), 10));
    formData.append('nombre', document.getElementById('addPetNombre').value.trim());
    formData.append('especie', especie);
    formData.append('raza', document.getElementById('addPetRaza').value.trim());
    formData.append('fecha_nacimiento', document.getElementById('addPetFecha').value);
    formData.append('sexo', document.getElementById('addPetSexo').value);
    formData.append('foto_url', fotoUrl);

    const res = await fetch('api/guardar_mascota.php', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();

    if (data.success) {
      cerrarAddPet();
      loadMascotas();
      showToast('Mascota registrada exitosamente');
    } else {
      showToast('Error: ' + (data.error || 'No se pudo guardar'));
      btn.disabled = false;
      btn.innerHTML = '<span class="material-symbols-outlined">add</span> Registrar Mascota';
    }
  } catch (e) {
    showToast('Error de conexión con el servidor');
    btn.disabled = false;
    btn.innerHTML = '<span class="material-symbols-outlined">add</span> Registrar Mascota';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const documento = document.getElementById('loginDocumento').value.trim();
  const password = document.getElementById('loginPassword').value;
  const rol = document.querySelector('input[name="loginRol"]:checked').value;
  const errorEl = document.getElementById('loginError');
  const btn = document.getElementById('loginBtn');

  errorEl.style.display = 'none';
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Ingresando...';

  try {
    const res = await fetch('api/login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documento, password, rol })
    });
    const data = await res.json();

    if (data.success) {
      localStorage.setItem('id_usuario', data.id_usuario);
      localStorage.setItem('rol', rol);
      localStorage.setItem('nombre', data.nombre);

      if (rol === 'dueno') {
        enterAsOwner();
      } else {
        idClinica = data.id_usuario;
        enterAsClinic();
      }
    } else {
      errorEl.textContent = data.error || 'Credenciales incorrectas';
      errorEl.style.display = 'block';
    }
  } catch (e) {
    errorEl.textContent = 'Error de conexión con el servidor';
    errorEl.style.display = 'block';
  }

  btn.disabled = false;
  btn.innerHTML = '<span class="material-symbols-outlined">login</span> Ingresar';
}

function restaurarSesion() {
  const rol = localStorage.getItem('rol');
  const id = localStorage.getItem('id_usuario');
  if (rol && id) {
    if (rol === 'dueno') {
      enterAsOwner();
    } else if (rol === 'clinica') {
      idClinica = parseInt(id, 10);
      enterAsClinic();
    }
    return true;
  }
  return false;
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

// --- Configuración de Cuenta ---
function abrirConfiguracion() {
  document.getElementById('config-modal').classList.add('active');
  document.body.style.overflow = 'hidden';
  document.getElementById('configTelefono').value = localStorage.getItem('telefono') || '';
  document.getElementById('configFoto').value = '';
  document.getElementById('configPassword').value = '';
}

function cerrarConfiguracion() {
  document.getElementById('config-modal').classList.remove('active');
  document.body.style.overflow = '';
}

document.getElementById('formConfiguracion')?.addEventListener('submit', guardarConfiguracion);

async function guardarConfiguracion(e) {
  e.preventDefault();
  const btn = document.getElementById('configBtn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Guardando...';

  try {
    const formData = new FormData();
    formData.append('id_usuario', localStorage.getItem('id_usuario'));
    formData.append('rol', localStorage.getItem('rol'));

    const fotoInput = document.getElementById('configFoto');
    if (fotoInput && fotoInput.files.length > 0) {
      formData.append('foto', fotoInput.files[0]);
    }

    const telefono = document.getElementById('configTelefono').value.trim();
    if (telefono) formData.append('telefono', telefono);

    const password = document.getElementById('configPassword').value;
    if (password) formData.append('password', password);

    const res = await fetch('api/actualizar_perfil.php', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();

    if (data.success) {
      if (data.foto_url) localStorage.setItem('foto_perfil', data.foto_url);
      if (data.telefono) localStorage.setItem('telefono', data.telefono);
      actualizarAvatarHeader(data.foto_url);
      cerrarConfiguracion();
      showToast('Perfil actualizado correctamente');
    } else {
      showToast('Error: ' + (data.error || 'No se pudo actualizar'));
    }
  } catch (e) {
    showToast('Error de conexión con el servidor');
  }

  btn.disabled = false;
  btn.innerHTML = '<span class="material-symbols-outlined">save</span> Guardar Cambios';
}

function actualizarAvatarHeader(fotoUrl) {
  if (!fotoUrl) return;
  document.querySelectorAll('.avatar').forEach(el => {
    el.innerHTML = `<img src="${fotoUrl}" alt="Foto perfil" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" />`;
  });
}

function restaurarAvatarHeader() {
  const fotoUrl = localStorage.getItem('foto_perfil');
  if (fotoUrl) actualizarAvatarHeader(fotoUrl);
}

// --- Pet Data (from API) ---
let mascotas = [];

function calcularEdad(fechaNacimiento) {
  const hoy = new Date();
  const nac = new Date(fechaNacimiento);
  let años = hoy.getFullYear() - nac.getFullYear();
  let meses = hoy.getMonth() - nac.getMonth();
  if (meses < 0) { años--; meses += 12; }
  if (años <= 0) return `${meses} meses`;
  return `${años} años, ${meses} meses`;
}

function getMascotaById(id) {
  return mascotas.find(m => m.id_mascota === id);
}

async function loadMascotas() {
  const idUsuario = localStorage.getItem('id_usuario');
  if (!idUsuario) {
    if (currentRole === 'owner') showScreen('screen-login');
    return;
  }

  try {
    const res = await fetch(`api/get_mascotas.php?id_usuario=${encodeURIComponent(idUsuario)}`);
    if (!res.ok) throw new Error('Error al cargar mascotas');
    mascotas = await res.json();
    if (currentRole === 'owner') renderPetGrid();
  } catch (e) {
    console.error('Error al obtener mascotas:', e);
    const loading = document.getElementById('pet-grid-loading');
    if (loading) loading.innerHTML = '<p style="color:var(--error);">Error al cargar mascotas</p>';
  }
}

function renderPetGrid() {
  const grid = document.getElementById('pet-grid');
  if (!grid) return;

  grid.innerHTML = '';

  if (mascotas.length === 0) {
    grid.innerHTML = '<div class="text-center" style="grid-column:1/-1;padding:2rem;"><p class="text-muted">No hay mascotas registradas</p></div>';
  }

  mascotas.forEach(m => {
    const card = document.createElement('div');
    card.className = 'pet-card';
    card.onclick = () => openPetModal(m.id_mascota);
    const edad = calcularEdad(m.fecha_nacimiento);
    const colorMap = { Felino: '#f5e6d3', Alpaca: '#f0ece0', Canino: '#d4c9b8' };
    const bgColor = colorMap[m.especie] || '#f5e6d3';
    const iconColor = m.especie === 'Felino' ? '#994126' : m.especie === 'Alpaca' ? '#3a6753' : '#795600';

    const fotoSrc = m.foto_url || 'imagenes/placeholder_mascota.svg';

    card.innerHTML = `
      <div class="pet-card-img" style="background:linear-gradient(135deg,${bgColor},${bgColor});overflow:hidden;">
        <img src="${fotoSrc}" alt="${m.nombre}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
        <span class="material-symbols-outlined pet-placeholder" style="font-size:64px;color:${iconColor};display:none;">pets</span>
      </div>
      <div class="pet-card-body">
        <div class="pet-card-header">
          <h3>${m.nombre}</h3>
          <span class="badge badge-tertiary">${m.especie}</span>
        </div>
        <p class="pet-card-spec">${m.sexo} · ${edad} · ${m.raza || 'Mestizo'}</p>
        <div class="pet-card-meta">
          <span><span class="material-symbols-outlined meta-icon">badge</span> ${m.codigo_dni}</span>
          <span class="badge ${m.estado === 'Activo' ? 'badge-success' : 'badge-warning'}">${m.estado}</span>
        </div>
        <div class="pet-card-actions">
          <span class="btn btn-small btn-outline" onclick="event.stopPropagation(); openPetModal(${m.id_mascota})">Ver DNI</span>
          <span class="btn btn-small btn-outline" onclick="event.stopPropagation(); openVaccinationModal(${m.id_mascota})">Vacunas</span>
          <span class="btn btn-small btn-primary" onclick="event.stopPropagation(); verHistorial(${m.id_mascota})">Historial</span>
        </div>
      </div>`;

    grid.appendChild(card);
  });

  const addCard = document.createElement('div');
  addCard.className = 'pet-card pet-card-add';
  addCard.onclick = () => abrirAddPet();
  addCard.innerHTML = '<div class="pet-card-add-inner"><span class="material-symbols-outlined add-icon">add</span><p>Agregar Nueva Mascota</p></div>';
  grid.appendChild(addCard);
}

// --- Clinic Patients ---
async function cargarPacientesClinica() {
  console.log("Cargando pacientes de la clínica...");
  const tbody = document.getElementById('clinica-pacientes-tbody');
  if (!tbody) return;

  try {
    const res = await fetch(`api/get_pacientes_clinica.php?id_clinica=${idClinica}`);
    if (!res.ok) throw new Error('Error al cargar pacientes');
    const pacientes = await res.json();

    if (pacientes.error) {
      console.error('Error SQL get_pacientes_clinica:', pacientes.message);
      throw new Error(pacientes.message);
    }

    if (pacientes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:1rem;color:var(--on-surface-variant);">No hay pacientes registrados</td></tr>';
      return;
    }

    const estadoMap = {
      'Activo': { class: 'badge-success', text: 'Saludable' },
      'Perdido': { class: 'badge-warning', text: 'Perdido' },
      'Fallecido': { class: 'badge-error', text: 'Fallecido' }
    };

    tbody.innerHTML = pacientes.map(p => {
      const inicial = p.paciente.charAt(0).toUpperCase();
      const colorMap = { Felino: '#f5e6d3', Alpaca: '#f0ece0', Canino: '#d4c9b8' };
      const avatarBg = colorMap[p.especie] || '#f5e6d3';
      const badge = estadoMap[p.estado] || { class: 'badge-info', text: p.estado };
      const ultimaVisita = p.ultima_visita
        ? new Date(p.ultima_visita).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
        : '—';

      return `
        <tr>
          <td><div class="cell-name"><div class="cell-avatar" style="background:${avatarBg};">${inicial}</div>${p.paciente}</div></td>
          <td><span class="badge badge-tertiary">${p.especie}</span></td>
          <td class="text-muted">${p.dni}</td>
          <td>${p.dueno}</td>
          <td>${ultimaVisita}</td>
          <td><span class="badge ${badge.class}">${badge.text}</span></td>
          <td><button class="btn btn-small btn-outline" onclick="verHistorial(${p.id_mascota})">Ver</button></td>
        </tr>`;
    }).join('');
  } catch (e) {
    console.error('Error al obtener pacientes:', e);
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:1rem;color:var(--error);">Error al cargar pacientes</td></tr>';
  }
}

// --- Clinic Stats ---
async function cargarEstadisticasClinica() {
  if (!idClinica) return;
  try {
    const res = await fetch(`api/get_estadisticas_clinica.php?id_clinica=${idClinica}`);
    if (!res.ok) throw new Error('Error');
    const data = await res.json();
    document.getElementById('stat-pacientes').textContent = data.pacientes_activos.toLocaleString('es-PE');
    document.getElementById('stat-vacunas').textContent = data.vacunas_hoy.toLocaleString('es-PE');
    document.getElementById('stat-informes').textContent = data.informes_clinicos.toLocaleString('es-PE');
  } catch (e) {
    console.error('Error al cargar estadísticas:', e);
  }
}

// --- All Clinic Patients (full list) ---
async function cargarTodosPacientesClinica() {
  if (!idClinica) return;
  const tbody = document.getElementById('full-pacientes-tbody');
  if (!tbody) return;

  try {
    const res = await fetch(`api/get_todos_pacientes_clinica.php?id_clinica=${idClinica}`);
    if (!res.ok) throw new Error('Error');
    const pacientes = await res.json();

    if (pacientes.error) {
      console.error('Error SQL get_todos_pacientes_clinica:', pacientes.message);
      throw new Error(pacientes.message);
    }

    if (pacientes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:1rem;color:var(--on-surface-variant);">No hay pacientes registrados</td></tr>';
      return;
    }

    tbody.innerHTML = pacientes.map(p => {
      const inicial = p.paciente.charAt(0).toUpperCase();
      const colorMap = { Felino: '#f5e6d3', Alpaca: '#f0ece0', Canino: '#d4c9b8' };
      const avatarBg = colorMap[p.especie] || '#f5e6d3';
      const edad = p.fecha_nacimiento ? calcularEdad(p.fecha_nacimiento) : '—';

      return `
        <tr>
          <td><div class="cell-name"><div class="cell-avatar" style="background:${avatarBg};">${inicial}</div>${p.paciente}</div></td>
          <td><span class="badge badge-tertiary">${p.especie}</span></td>
          <td>${edad}</td>
          <td class="text-muted">${p.dni || '—'}</td>
          <td>${p.dueno}</td>
          <td>${p.contacto || '—'}</td>
          <td><button class="btn btn-small btn-primary" onclick="verHistorial(${p.id_mascota})">Historial</button></td>
        </tr>`;
    }).join('');
  } catch (e) {
    console.error('Error al cargar todos los pacientes:', e);
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:1rem;color:var(--error);">Error al cargar pacientes</td></tr>';
  }
}

// --- Medical History ---
function verHistorial(id) {
  localStorage.setItem('mascota_activa', id);
  showScreen('screen-medical-history');
  cargarHistorialCompleto(id);
}

async function cargarHistorialCompleto(id) {
  const hero = document.getElementById('historial-profile-hero');
  const timeline = document.getElementById('historial-timeline');
  if (!hero || !timeline) return;

  hero.innerHTML = '<div class="text-center" style="padding:2rem;"><div class="spinner"></div></div>';
  timeline.innerHTML = '';

  try {
    const res = await fetch(`api/get_historial_completo.php?id_mascota=${id}`);
    if (!res.ok) throw new Error('Error');
    const data = await res.json();
    const m = data.mascota;
    const edad = calcularEdad(m.fecha_nacimiento);

    currentMascota = m;
    historialData = data.historial;

    hero.innerHTML = `
      <div class="profile-hero-avatar">
        <img src="${m.foto_url || 'imagenes/placeholder_mascota.svg'}" alt="Foto de ${m.nombre}" class="avatar-perfil-mascota" onerror="this.src='imagenes/placeholder_mascota.svg';" />
      </div>
      <div class="profile-hero-info">
        <h3>${m.nombre}</h3>
        <div class="profile-tags">
          <span class="badge badge-tertiary">${m.especie}</span>
          <span class="badge badge-outline">${m.sexo}</span>
          <span class="badge badge-outline">${edad}</span>
        </div>
        <div class="profile-details">
          <div class="profile-detail">
            <span class="detail-label">DNI Mascota</span>
            <span class="detail-value">${m.codigo_dni}</span>
          </div>
          <div class="profile-detail">
            <span class="detail-label">Raza</span>
            <span class="detail-value">${m.raza || 'Mestizo'}</span>
          </div>
          <div class="profile-detail">
            <span class="detail-label">Propietario</span>
            <span class="detail-value">${m.propietario}</span>
          </div>
          <div class="profile-detail">
            <span class="detail-label">Doc. Propietario</span>
            <span class="detail-value">${m.dni_propietario}</span>
          </div>
        </div>
      </div>`;

    // Fill year filter dynamically
    const yearSelect = document.getElementById('filter-year');
    const years = [...new Set(historialData.map(h => new Date(h.fecha_atencion).getFullYear()))].sort((a, b) => b - a);
    yearSelect.innerHTML = '<option value="all">Todos los años</option>' + years.map(y => `<option value="${y}">${y}</option>`).join('');
    yearSelect.value = 'all';
    yearSelect.onchange = renderTimeline;

    renderTimeline();
  } catch (e) {
    console.error('Error al cargar historial:', e);
    hero.innerHTML = '<div class="text-center" style="padding:2rem;color:var(--error);"><p>Error al cargar historial</p></div>';
  }
}

function renderTimeline() {
  const timeline = document.getElementById('historial-timeline');
  if (!timeline) return;

  const yearFilter = document.getElementById('filter-year');
  const selectedYear = yearFilter ? parseInt(yearFilter.value, 10) : null;

  const filtered = selectedYear
    ? historialData.filter(h => new Date(h.fecha_atencion).getFullYear() === selectedYear)
    : [...historialData];

  const colorMap = {
    'Consulta General': '#994126',
    'Vacunación': '#3a6753',
    'Cirugía': '#994126',
    'Trauma': '#ba1a1a',
    'Control': '#795600',
    'Laboratorio': '#795600'
  };

  if (filtered.length === 0) {
    timeline.innerHTML = '<div class="text-center" style="padding:2rem;"><p class="text-muted">Sin registros clínicos</p></div>';
  } else {
    timeline.innerHTML = filtered.map(h => {
      const bg = colorMap[h.motivo_consulta] || '#3a6753';
      const fecha = new Date(h.fecha_atencion).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
      const iconMap = {
        'Consulta General': 'stethoscope',
        'Vacunación': 'vaccines',
        'Cirugía': 'biotech',
        'Trauma': 'emergency',
        'Control': 'monitor_heart',
        'Laboratorio': 'biotech'
      };
      const icon = iconMap[h.motivo_consulta] || 'note_add';

      return `
        <div class="timeline-entry">
          <div class="timeline-dot"></div>
          <div class="timeline-card card">
            <div class="timeline-card-header" style="background:${bg};">
              <span class="material-symbols-outlined">${icon}</span>
              <span>${h.motivo_consulta}</span>
            </div>
            <div class="timeline-card-body">
              <div class="timeline-date">${fecha}</div>
              <p class="timeline-location"><span class="material-symbols-outlined">location_on</span> ${h.clinica || 'Clínica no especificada'}</p>
              <p class="timeline-doctor"><span class="material-symbols-outlined">stethoscope</span> ${h.nombre_doctor}</p>
              <div class="timeline-detail">
                <strong>Diagnóstico:</strong> ${h.diagnostico}
              </div>
              ${h.receta_conclusion ? `
              <div class="timeline-detail" style="margin-top:0.5rem;border-left-color:var(--tertiary);">
                <strong>Receta / Conclusión:</strong> ${h.receta_conclusion}
              </div>` : ''}
            </div>
          </div>
        </div>`;
    }).join('');
  }
}

function mostrarHistorial() {
  const id = parseInt(localStorage.getItem('mascota_activa'), 10);
  if (id) verHistorial(id);
  else showScreen('screen-medical-history');
}

// --- Register Attention ---
function irARegistro() {
  const id = parseInt(localStorage.getItem('mascota_activa'), 10);
  if (!id) {
    abrirVincularPaciente();
    return;
  }
  showScreen('screen-register-attention');
  cargarRegistroAtencion();
}

function cargarRegistroAtencion() {
  const id = parseInt(localStorage.getItem('mascota_activa'), 10);
  if (!id) return;

  document.getElementById('formIdMascota').value = id;
  document.getElementById('formFecha').value = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });

  const sidebar = document.getElementById('register-sidebar');
  if (!sidebar) return;

  fetch(`api/get_historial_completo.php?id_mascota=${id}`)
    .then(r => r.json())
    .then(data => {
      const m = data.mascota;
      const edad = calcularEdad(m.fecha_nacimiento);
      const ultimo = data.historial[0];

      sidebar.innerHTML = `
        <div class="card">
          <div class="card-header" style="background:linear-gradient(135deg,#3a6753,#2d5241);color:white;border-radius:16px 16px 0 0;padding:1rem 1.25rem;">
            <span class="material-symbols-outlined">pets</span>
            <h4 style="margin:0;">Paciente</h4>
          </div>
          <div class="card-body" style="text-align:center;">
            <img src="${m.foto_url || 'imagenes/placeholder_mascota.svg'}" alt="Foto de ${m.nombre}" class="avatar-perfil-mascota" onerror="this.src='imagenes/placeholder_mascota.svg';" style="margin:0 auto 0.75rem;" />
            <h3 style="margin:0.5rem 0 0.25rem;">${m.nombre}</h3>
            <p class="text-muted" style="margin:0;">${m.especie} · ${m.raza || 'Mestizo'} · ${m.sexo}</p>
            <div class="register-pet-stats">
              <div><span class="detail-label">Edad</span><span>${edad}</span></div>
              <div><span class="detail-label">DNI</span><span>${m.codigo_dni}</span></div>
              <div><span class="detail-label">Dueño</span><span>${m.propietario}</span></div>
            </div>
          </div>
        </div>
        <div class="card" style="margin-top:1rem;">
          <div class="card-header">
            <h4>Última Atención</h4>
          </div>
          <div class="card-body" style="padding:0.75rem 1.25rem;">
            ${ultimo ? `
              <div class="mini-timeline">
                <div class="mini-entry">
                  <div class="mini-dot" style="background:#3a6753;"></div>
                  <div class="mini-content">
                    <span class="mini-date">${new Date(ultimo.fecha_atencion).toLocaleDateString('es-PE')}</span>
                    <span class="mini-text">${ultimo.nombre_doctor} — ${ultimo.motivo_consulta}</span>
                  </div>
                </div>
              </div>` : '<p class="text-muted" style="font-size:0.85rem;">Sin atenciones previas</p>'}
          </div>
        </div>`;
    })
    .catch(() => {});
}

async function guardarHistorial(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  const text = document.getElementById('submitText');
  const spinner = document.getElementById('submitSpinner');

  btn.disabled = true;
  text.textContent = 'Guardando...';
  spinner.style.display = 'inline-block';

  try {
    const res = await fetch('api/guardar_historial.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id_mascota: parseInt(document.getElementById('formIdMascota').value, 10),
        id_clinica: idClinica || 1,
        nombre_doctor: localStorage.getItem('nombre') || 'Doctor de Turno',
        motivo_consulta: document.getElementById('formMotivo').value,
        diagnostico: document.getElementById('formDiagnostico').value,
        receta_conclusion: document.getElementById('formMedicacion').value
      })
    });
    const data = await res.json();

    if (data.success) {
      text.textContent = '¡Registro Guardado!';
      btn.style.background = '#3a6753';
      btn.style.boxShadow = '0 4px 0 0 #1e3d2f';
      showToast('Registro guardado exitosamente');
      alert('Registro guardado exitosamente');

      setTimeout(() => {
        document.getElementById('attentionForm').reset();
        document.getElementById('formFecha').value = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
        const petId = parseInt(localStorage.getItem('mascota_activa'), 10);
        verHistorial(petId);
      }, 1200);
    } else {
      showToast('Error: ' + (data.error || 'No se pudo guardar'));
      btn.disabled = false;
      text.textContent = 'Finalizar y Guardar Registro';
      spinner.style.display = 'none';
    }
  } catch (e) {
    showToast('Error de conexión con el servidor');
    btn.disabled = false;
    text.textContent = 'Finalizar y Guardar Registro';
    spinner.style.display = 'none';
  }
}

// --- Vincular Paciente (Doble Verificación) ---
function abrirVincularPaciente() {
  openModal(`
    <div style="padding:0.5rem;">
      <h3 style="margin:0 0 0.25rem;">Vincular Paciente</h3>
      <p class="text-muted" style="margin-bottom:1.25rem;">Ingresa el DNI del dueño para buscar sus mascotas</p>
      <form id="vincularForm">
        <div class="form-group">
          <label>DNI del Dueño</label>
          <input type="text" class="input" id="vincularDniDueno" placeholder="Ej. 12345678" required />
        </div>
        <div id="vincularError" style="color:var(--error);font-size:0.85rem;margin-bottom:0.75rem;display:none;"></div>
        <button type="submit" class="btn btn-primary btn-full" id="vincularBtn">
          <span class="material-symbols-outlined">search</span>
          Buscar y Vincular
        </button>
      </form>
      <div id="vincularResultados" style="margin-top:1rem;display:none;"></div>
    </div>
  `);
  document.getElementById('vincularForm').addEventListener('submit', buscarYVincular);
}

function seleccionarMascota(id) {
  closeModal();
  localStorage.setItem('mascota_activa', id);
  irARegistro();
}

async function buscarYVincular(e) {
  e.preventDefault();
  const btn = document.getElementById('vincularBtn');
  const errEl = document.getElementById('vincularError');
  const resultados = document.getElementById('vincularResultados');
  errEl.style.display = 'none';
  resultados.style.display = 'none';
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Buscando...';

  try {
    const res = await fetch('api/buscar_paciente_global.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dni_dueno: document.getElementById('vincularDniDueno').value.trim()
      })
    });
    const data = await res.json();

    if (!data.success) {
      errEl.textContent = data.message || 'Dueño no encontrado o sin mascotas';
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.innerHTML = '<span class="material-symbols-outlined">search</span> Buscar y Vincular';
      return;
    }

    if (data.mascotas.length === 1) {
      closeModal();
      localStorage.setItem('mascota_activa', data.mascotas[0].id_mascota);
      irARegistro();
      return;
    }

    const colorMap = { Felino: '#f5e6d3', Alpaca: '#f0ece0', Canino: '#d4c9b8', Ave: '#e8f0e8', Roedor: '#f0ece0' };
    resultados.innerHTML = `
      <div class="search-results-header">
        <span class="material-symbols-outlined">pets</span>
        <span>${data.mascotas.length} mascotas encontradas</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;margin-top:0.75rem;">
        ${data.mascotas.map(m => {
          const inicial = m.nombre.charAt(0).toUpperCase();
          const bg = colorMap[m.especie] || '#f5e6d3';
          return `
            <button class="btn btn-outline" style="justify-content:flex-start;gap:0.75rem;padding:0.75rem 1rem;height:auto;text-align:left;" onclick="seleccionarMascota(${m.id_mascota})">
              <span style="width:36px;height:36px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:0.9rem;flex-shrink:0;">${inicial}</span>
              <span><strong>${m.nombre}</strong> (${m.especie})<br><span class="text-muted" style="font-size:0.8rem;">${m.codigo_dni} · ${m.propietario}</span></span>
            </button>`;
        }).join('')}
      </div>`;
    resultados.style.display = 'block';
    btn.style.display = 'none';
  } catch (e) {
    errEl.textContent = 'Error de conexión con el servidor';
    errEl.style.display = 'block';
    btn.disabled = false;
    btn.innerHTML = '<span class="material-symbols-outlined">search</span> Buscar y Vincular';
  }
}

// --- PET DNI Modal ---
function openPetModal(id) {
  const m = getMascotaById(id);
  if (!m) return;

  const edad = calcularEdad(m.fecha_nacimiento);
  const fotoSrc = m.foto_url || 'imagenes/placeholder_mascota.svg';

  const html = `
    <div class="dni-card">
      <div class="dni-header">
        <span class="material-symbols-outlined">badge</span>
        <h2>Wasimasi</h2>
      </div>
      <div class="dni-foto-container" style="position:relative;width:130px;height:130px;margin:0 auto 1rem;">
        <img id="dni-foto" src="${fotoSrc}" alt="${m.nombre}" class="avatar-perfil-mascota"
          onerror="this.src='imagenes/placeholder_mascota.svg';" />
        <button onclick="cambiarFotoMascota(${m.id_mascota})" title="Cambiar Foto"
          style="position:absolute;bottom:0;right:0;width:36px;height:36px;border-radius:50%;border:none;
          background:var(--primary);color:white;cursor:pointer;display:flex;align-items:center;justify-content:center;
          box-shadow:0 2px 6px rgba(0,0,0,0.3);">
          <span class="material-symbols-outlined" style="font-size:18px;">camera_alt</span>
        </button>
      </div>
      <div class="dni-badge">${m.codigo_dni}</div>
      <div class="dni-pet-name">${m.nombre}</div>
      <div class="dni-details">
        <div class="dni-field">
          <span class="dni-label">Especie</span>
          <span class="dni-value">${m.especie}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Raza</span>
          <span class="dni-value">${m.raza || 'Mestizo'}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Sexo</span>
          <span class="dni-value">${m.sexo}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Edad</span>
          <span class="dni-value">${edad}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Propietario</span>
          <span class="dni-value">${m.propietario}</span>
        </div>
        <div class="dni-field">
          <span class="dni-label">Doc. Propietario</span>
          <span class="dni-value">${m.dni_propietario}</span>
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

// --- Cambiar Foto de Mascota Existente ---
function cambiarFotoMascota(idMascota) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = async function () {
    if (!input.files.length) return;
    const file = input.files[0];
    const formData = new FormData();
    formData.append('foto', file);
    formData.append('id_mascota', idMascota);

    try {
      const res = await fetch('api/procesar_foto_mascota.php', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        const img = document.getElementById('dni-foto');
        if (img) img.src = data.ruta_final + '?v=' + Date.now();
        const mascota = getMascotaById(idMascota);
        if (mascota) mascota.foto_url = data.ruta_final;
        showToast('Foto actualizada correctamente');
      } else {
        showToast('Error: ' + (data.message || 'No se pudo actualizar la foto'));
      }
    } catch (e) {
      showToast('Error de conexión al subir la foto');
    }
  };
  input.click();
}

// --- Vaccination Card Modal ---
async function openVaccinationModal(id) {
  const m = getMascotaById(id);
  if (!m) return;

  openModal(`<div style="text-align:center;padding:2rem;"><div class="spinner"></div><p style="margin-top:1rem;color:var(--on-surface-variant);">Cargando vacunas...</p></div>`);

  try {
    const res = await fetch(`api/get_vacunas.php?id_mascota=${id}`);
    if (!res.ok) throw new Error('Error al cargar vacunas');
    const vacunas = await res.json();

    let rows;
    if (vacunas.length === 0) {
      rows = `<tr><td colspan="4" style="text-align:center;padding:1rem;color:var(--on-surface-variant);">Sin vacunas registradas</td></tr>`;
    } else {
      rows = vacunas.map(v => `
        <tr>
          <td>${v.nombre_vacuna}</td>
          <td>${v.fecha_aplicacion}</td>
          <td>${v.proxima_dosis || '—'}</td>
          <td>${v.clinica || v.sello_veterinario || '—'}</td>
        </tr>
      `).join('');
    }

    const html = `
      <div class="vaccine-card">
        <div class="vaccine-header">
          <span class="material-symbols-outlined" style="font-size:2rem; margin-bottom:0.5rem;">vaccines</span>
          <h2>Carnet de Vacunación</h2>
          <p>Wasimasi — Registro Nacional de Vacunación</p>
        </div>
        <div class="vaccine-pet-info">
          <span class="material-symbols-outlined">pets</span>
          ${m.nombre} · ${m.codigo_dni}
        </div>
        <table class="vaccine-table">
          <thead>
            <tr>
              <th>Vacuna</th>
              <th>Fecha Aplicación</th>
              <th>Próxima Dosis</th>
              <th>Clinica</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('modal-body').innerHTML = html;
  } catch (e) {
    console.error('Error al obtener vacunas:', e);
    document.getElementById('modal-body').innerHTML = `<div style="text-align:center;padding:2rem;color:var(--error);"><span class="material-symbols-outlined" style="font-size:48px;">error</span><p>Error al cargar vacunas</p></div>`;
  }
}

// --- Toast Notification ---
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// --- Chatbot ---
function toggleChat() {
  const win = document.getElementById('chatbot-window');
  const fab = document.getElementById('chatbot-fab');
  const isOpen = win.classList.contains('open');
  win.classList.toggle('open');
  fab.style.display = isOpen ? 'flex' : 'none';
  if (!isOpen) {
    document.getElementById('chatbot-input').focus();
    scrollChat();
  }
}

function scrollChat() {
  const msgs = document.getElementById('chatbot-messages');
  msgs.scrollTop = msgs.scrollHeight;
}

function addChatMessage(text, role) {
  const msgs = document.getElementById('chatbot-messages');
  const div = document.createElement('div');
  div.className = 'chatbot-msg ' + role;
  div.innerHTML = '<div class="msg-bubble">' + text.replace(/\n/g, '<br>') + '</div>';
  msgs.appendChild(div);
  scrollChat();
}

function showTyping() {
  const msgs = document.getElementById('chatbot-messages');
  const div = document.createElement('div');
  div.className = 'chatbot-msg bot';
  div.id = 'chatbot-typing';
  div.innerHTML = '<div class="msg-bubble chatbot-typing"><span></span><span></span><span></span></div>';
  msgs.appendChild(div);
  scrollChat();
}

function hideTyping() {
  const el = document.getElementById('chatbot-typing');
  if (el) el.remove();
}

async function sendChat() {
  const input = document.getElementById('chatbot-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addChatMessage(text, 'user');
  showTyping();
  try {
    const res = await fetch('api/chatbot.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensaje: text })
    });
    const data = await res.json();
    hideTyping();
    addChatMessage(data.respuesta || 'Lo siento, no pude procesar tu mensaje.', 'bot');
  } catch (e) {
    hideTyping();
    addChatMessage('Error de conexión con el servidor. Intenta de nuevo.', 'bot');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const chatInput = document.getElementById('chatbot-input');
  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendChat();
    });
  }
});

// --- Registro de Usuarios ---
function toggleRegistroCampos() {
  const rol = document.querySelector('input[name="registerRol"]:checked').value;
  document.getElementById('regCamposDueno').style.display = rol === 'dueno' ? 'block' : 'none';
  document.getElementById('regCamposClinica').style.display = rol === 'clinica' ? 'block' : 'none';
  document.getElementById('regLabelDocumento').textContent = rol === 'dueno' ? 'DNI' : 'RUC';
  document.getElementById('regDocumento').placeholder = rol === 'dueno' ? 'Ingresa tu DNI' : 'Ingresa tu RUC';
}

function mostrarRegistro() {
  document.getElementById('loginContainer').style.display = 'none';
  document.getElementById('registerContainer').style.display = 'block';
  document.getElementById('registerError').style.display = 'none';
  toggleRegistroCampos();
}

function mostrarLogin() {
  document.getElementById('registerContainer').style.display = 'none';
  document.getElementById('loginContainer').style.display = 'block';
  document.getElementById('loginError').style.display = 'none';
}

document.addEventListener('DOMContentLoaded', () => {
  const regForm = document.getElementById('registerForm');
  if (regForm) regForm.addEventListener('submit', handleRegister);
});

async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('registerBtn');
  const errorEl = document.getElementById('registerError');
  errorEl.style.display = 'none';
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Creando cuenta...';

  const rol = document.querySelector('input[name="registerRol"]:checked').value;

  const formData = new FormData();
  formData.append('rol', rol);
  formData.append('documento', document.getElementById('regDocumento').value.trim());
  formData.append('correo', document.getElementById('regCorreo').value.trim());
  formData.append('telefono', document.getElementById('regTelefono').value.trim());
  formData.append('password', document.getElementById('regPassword').value);

  if (rol === 'dueno') {
    formData.append('nombres', document.getElementById('regNombres').value.trim());
    formData.append('apellidos', document.getElementById('regApellidos').value.trim());
  } else {
    formData.append('nombre_comercial', document.getElementById('regNombreComercial').value.trim());
    formData.append('direccion', document.getElementById('regDireccion').value.trim());
  }

  try {
    const res = await fetch('api/registro.php', {
      method: 'POST',
      body: formData
    });
    const data = await res.json();

    if (data.success) {
      alert('Cuenta creada exitosamente. Ahora puedes iniciar sesión.');
      document.getElementById('registerForm').reset();
      mostrarLogin();
    } else {
      errorEl.textContent = data.message || 'Error al crear la cuenta';
      errorEl.style.display = 'block';
    }
  } catch (e) {
    errorEl.textContent = 'Error de conexión con el servidor';
    errorEl.style.display = 'block';
  }

  btn.disabled = false;
  btn.innerHTML = '<span class="material-symbols-outlined">person_add</span> Crear Cuenta';
}

// --- Clinic Search Simulation ---
let searchTimeout = null;
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  restaurarTema();
  restaurarAvatarHeader();

  // Static listeners — attach before session restore to avoid early return
  const especieSelect = document.getElementById('addPetEspecie');
  const especieOtro = document.getElementById('especie_otra');
  if (especieSelect && especieOtro) {
    especieSelect.addEventListener('change', () => {
      especieOtro.style.display = especieSelect.value === 'Otro' ? 'block' : 'none';
      if (especieSelect.value !== 'Otro') especieOtro.value = '';
    });
  }

  const addForm = document.getElementById('addPetForm');
  if (addForm) addForm.addEventListener('submit', guardarMascota);

  const form = document.getElementById('attentionForm');
  if (form) form.addEventListener('submit', guardarHistorial);

  const searchHint = document.querySelector('.search-hint');
  if (searchHint) {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    searchHint.textContent = isMac ? '⌘K' : 'Ctrl+K';
  }

  if (restaurarSesion()) return;

  loadMascotas();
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
});

// --- Click outside modal to close ---
document.addEventListener('click', (e) => {
  const overlay = document.getElementById('modal-overlay');
  if (e.target === overlay) closeModal();
  const addOverlay = document.getElementById('add-pet-modal');
  if (e.target === addOverlay) cerrarAddPet();
});
