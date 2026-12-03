(() => {
  'use strict';
  const KEY = 'registro-empleados:v1';
  const DEPTS = {
    'Tecnología': '#0E7C86', 'Recursos Humanos': '#C2410C', 'Finanzas': '#4F46E5',
    'Operaciones': '#B7791F', 'Ventas': '#BE185D', 'Marketing': '#15803D'
  };
  const $ = (s) => document.querySelector(s);
  const seed = [
    { id: 1, nombre: 'Ana', apellido: 'Ramírez', email: 'ana.ramirez@empresa.com', telefono: '222 555 0101', puesto: 'Desarrolladora senior', departamento: 'Tecnología', ingreso: '2021-10-04' },
    { id: 2, nombre: 'Luis', apellido: 'Hernández', email: 'luis.hernandez@empresa.com', telefono: '', puesto: 'Analista de nómina', departamento: 'Recursos Humanos', ingreso: '2022-03-14' },
    { id: 3, nombre: 'Marta', apellido: 'Soto', email: 'marta.soto@empresa.com', telefono: '222 555 0188', puesto: 'Gerente de ventas', departamento: 'Ventas', ingreso: '2019-05-20' }
  ];

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed; } catch { return seed; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(employees)); } catch {} };
  let employees = load();

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const initials = (e) => (e.nombre[0] + e.apellido[0]).toUpperCase();
  const colorFor = (e) => DEPTS[e.departamento] || '#4B5A70';

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2400);
  }

  const deptOptions = Object.keys(DEPTS).map((d) => `<option>${d}</option>`).join('');
  $('#filterDept').innerHTML = '<option value="">Todos los departamentos</option>' + deptOptions;
  $('#departamento').innerHTML = '<option value="">Selecciona un departamento</option>' + deptOptions;

  function render() {
    const q = $('#search').value.trim().toLowerCase();
    const dept = $('#filterDept').value;
    const list = employees
      .filter((e) => (!dept || e.departamento === dept) &&
        `${e.nombre} ${e.apellido} ${e.email} ${e.puesto}`.toLowerCase().includes(q))
      .sort((a, b) => a.apellido.localeCompare(b.apellido, 'es'));

    $('#rows').innerHTML = list.map((e) => `
      <tr>
        <td><div class="person"><div class="avatar" style="background:${colorFor(e)}">${esc(initials(e))}</div>
          <div><strong>${esc(e.nombre)} ${esc(e.apellido)}</strong><span>${esc(e.email)}</span></div></div></td>
        <td>${esc(e.puesto)}</td>
        <td><span class="dept"><i class="dot" style="background:${colorFor(e)}"></i>${esc(e.departamento)}</span></td>
        <td>${fmtDate(e.ingreso)}</td>
        <td><button class="del" data-id="${e.id}" aria-label="Eliminar a ${esc(e.nombre)} ${esc(e.apellido)}">Eliminar</button></td>
      </tr>`).join('');

    $('#empty').hidden = list.length > 0;
    $('#navCount').textContent = employees.length;
    $('#summary').textContent = `${list.length} de ${employees.length} empleados`;
  }

  $('#search').addEventListener('input', render);
  $('#filterDept').addEventListener('change', render);
  $('#rows').addEventListener('click', (ev) => {
    const b = ev.target.closest('.del'); if (!b) return;
    const e = employees.find((x) => x.id === Number(b.dataset.id));
    if (e && confirm(`¿Eliminar a ${e.nombre} ${e.apellido}?`)) {
      employees = employees.filter((x) => x.id !== e.id); save(); render(); toast('Empleado eliminado');
    }
  });

  $('#exportBtn').addEventListener('click', () => {
    const cols = ['nombre', 'apellido', 'email', 'telefono', 'puesto', 'departamento', 'ingreso'];
    const csv = [cols.join(','), ...employees.map((e) => cols.map((c) => `"${(e[c] || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
    a.download = 'empleados.csv'; a.click(); URL.revokeObjectURL(a.href);
  });

  const form = $('#form');
  function validate() {
    let ok = true;
    form.querySelectorAll('.field').forEach((f) => {
      const i = f.querySelector('input,select'); const err = f.querySelector('.err');
      let msg = '';
      if (i.required && !i.value.trim()) msg = 'Completa este campo.';
      else if (i.type === 'email' && i.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)) msg = 'Escribe un correo válido, por ejemplo nombre@empresa.com.';
      else if (i.name === 'email' && employees.some((e) => e.email.toLowerCase() === i.value.trim().toLowerCase())) msg = 'Ya existe un empleado con este correo.';
      f.classList.toggle('invalid', !!msg); err.textContent = msg; if (msg) ok = false;
    });
    return ok;
  }
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!validate()) { form.querySelector('.invalid input, .invalid select')?.focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    Object.keys(d).forEach((k) => (d[k] = d[k].trim()));
    employees.push({ id: Date.now(), ...d }); save(); form.reset();
    toast('Empleado guardado'); location.hash = '#empleados';
  });

  function route() {
    const v = location.hash === '#nuevo' ? 'nuevo' : 'empleados';
    document.querySelectorAll('.view').forEach((s) => (s.hidden = s.id !== 'view-' + v));
    document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.view === v));
    if (v === 'nuevo') { if (!$('#ingreso').value) $('#ingreso').valueAsDate = new Date(); $('#nombre').focus(); }
    render();
  }
  window.addEventListener('hashchange', route);
  route();
})();
