/* =========================================================
   Checklist Pruebas Agente IA · app.js
   ========================================================= */

const STORAGE_KEY = 'checklist_pruebas_ia_v1';
const COUNTER_KEY = 'checklist_pruebas_ia_counter_v1';
const CODE_PREFIX = 'ALE-OM';

/* ---------- ESTADO ---------- */
let rows = [];
let counter = 0;

/* ---------- HELPERS ---------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function uid() {
  return 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

/* ---------- PERSISTENCIA ---------- */
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
  localStorage.setItem(COUNTER_KEY, String(counter));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    rows = raw ? JSON.parse(raw) : [];
    counter = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10) || 0;
  } catch (e) {
    rows = [];
    counter = 0;
  }
}

/* ---------- AÑADIR / ELIMINAR ---------- */
function addRow() {
  counter += 1;
  const prev = rows[rows.length - 1];
  const newRow = {
    id: uid(),
    fecha: todayISO(),
    version: '',
    usuario: prev ? prev.usuario : '',
    nombre: `${CODE_PREFIX}${counter}`,
    rol: 'Agente troubleshooting',
    fallo: prev ? prev.fallo : 'F',
    pregunta: '',
    resultado: '',
    comentarios: '',
    comentarioAdicional: ''
  };
  rows.push(newRow);
  save();
  render();
}

function deleteRow(id) {
  if (!confirm('¿Eliminar esta prueba?')) return;
  rows = rows.filter(r => r.id !== id);
  save();
  render();
}

function clearAll() {
  if (!confirm('¿Borrar TODAS las pruebas? Esta acción no se puede deshacer.')) return;
  if (!confirm('Confirmación final: se perderán todos los datos. ¿Continuar?')) return;
  rows = [];
  counter = 0;
  save();
  render();
}

/* ---------- RENDER ---------- */
function render() {
  const tbody = $('#tbody');
  tbody.innerHTML = '';

  rows.forEach((row) => {
    const tr = document.createElement('tr');
    tr.dataset.id = row.id;

    tr.innerHTML = `
      <td><input type="date" data-field="fecha" value="${row.fecha}"></td>
      <td><input type="text" data-field="version" placeholder="AAAA.MM.DD" value="${escapeHtml(row.version)}"></td>
      <td><input type="text" data-field="usuario" value="${escapeHtml(row.usuario)}"></td>
      <td><input type="text" data-field="nombre" value="${escapeHtml(row.nombre)}"></td>
      <td><input type="text" data-field="rol" value="${escapeHtml(row.rol)}"></td>
      <td><input type="text" data-field="fallo" value="${escapeHtml(row.fallo)}"></td>
      <td><textarea data-field="pregunta" placeholder="Pregunta efectuada al agente...">${escapeHtml(row.pregunta)}</textarea></td>
      <td>
        <div class="toggle-result ${row.resultado === 'OK' ? 'is-ok' : ''} ${row.resultado === 'NOK' ? 'is-nok' : ''}" data-field="resultado">
          <span class="ok-side">OK</span>
          <span class="nok-side">NOK</span>
        </div>
      </td>
      <td><textarea data-field="comentarios" placeholder="Comentarios...">${escapeHtml(row.comentarios)}</textarea></td>
      <td><textarea data-field="comentarioAdicional" placeholder="Comentario adicional...">${escapeHtml(row.comentarioAdicional)}</textarea></td>
      <td class="col-actions">
        <button class="btn-delete" title="Eliminar prueba">🗑</button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  bindRowEvents();
  updateStats();
}

function bindRowEvents() {
  $$('#tbody tr').forEach(tr => {
    const id = tr.dataset.id;

    tr.querySelectorAll('input, textarea').forEach(el => {
      el.addEventListener('input', () => {
        const field = el.dataset.field;
        const row = rows.find(r => r.id === id);
        if (row) {
          row[field] = el.value;
          save();
          if (field === 'resultado') updateStats();
        }
      });
    });

    const toggle = tr.querySelector('.toggle-result');
    toggle.querySelector('.ok-side').addEventListener('click', () => setResult(id, 'OK'));
    toggle.querySelector('.nok-side').addEventListener('click', () => setResult(id, 'NOK'));

    tr.querySelector('.btn-delete').addEventListener('click', () => deleteRow(id));
  });
}

function setResult(id, value) {
  const row = rows.find(r => r.id === id);
  if (!row) return;
  row.resultado = (row.resultado === value) ? '' : value;
  save();
  render();
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ---------- ESTADÍSTICAS ---------- */
function updateStats() {
  const total = rows.length;
  const ok = rows.filter(r => r.resultado === 'OK').length;
  const nok = rows.filter(r => r.resultado === 'NOK').length;
  const evaluated = ok + nok;

  const pctOk = evaluated ? Math.round((ok / evaluated) * 100) : 0;
  const pctNok = evaluated ? 100 - pctOk : 0;

  $('#stat-total').textContent = total;
  $('#stat-ok').textContent = ok;
  $('#stat-nok').textContent = nok;
  $('#stat-ok-pct').textContent = pctOk;
  $('#stat-nok-pct').textContent = pctNok;

  $('#progress-ok').style.width = pctOk + '%';
  $('#progress-nok').style.width = pctNok + '%';
  $('#progress-ok-lbl').textContent = pctOk + '%';
  $('#progress-nok-lbl').textContent = pctNok + '%';
}

/* ---------- EXPORTAR EXCEL ---------- */
function exportExcel() {
  if (rows.length === 0) {
    alert('No hay pruebas para exportar.');
    return;
  }

  const headers = [
    'FECHA', 'VERSIÓN IA', 'USUARIO', 'NOMBRE PRUEBA', 'ROL (AGENTE)',
    'Nº DE FALLO', 'PREGUNTA EFECTUADA', 'RESULTADO TEST', 'COMENTARIOS', 'COMENTARIO ADICIONAL'
  ];

  const data = rows.map(r => [
    r.fecha, r.version, r.usuario, r.nombre, r.rol,
    r.fallo, r.pregunta, r.resultado, r.comentarios, r.comentarioAdicional
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);

  ws['!cols'] = [
    { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 22 },
    { wch: 10 }, { wch: 50 }, { wch: 12 }, { wch: 40 }, { wch: 40 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Pruebas');

  const filename = `checklist_pruebas_${todayISO()}.xlsx`;
  XLSX.writeFile(wb, filename);
}

/* ---------- INIT ---------- */
function init() {
  load();
  render();

  $('#btn-add').addEventListener('click', addRow);
  $('#btn-export').addEventListener('click', exportExcel);
  $('#btn-clear').addEventListener('click', clearAll);
}

document.addEventListener('DOMContentLoaded', init);
