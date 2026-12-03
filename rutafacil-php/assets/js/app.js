(function () {
  'use strict';

  const STORAGE_KEY = 'rutafacil_erp_store_v1';
  const USE_PHP_API = Boolean(window.__RUTAFACIL_USE_PHP_API__);

  const WEEKLY_CASHFLOW = [
    { day: 'Lun 19', ing: 118, egr: 76 },
    { day: 'Mar 20', ing: 124, egr: 72 },
    { day: 'Mié 21', ing: 131, egr: 88 },
    { day: 'Jue 22', ing: 122, egr: 70 },
    { day: 'Vie 23', ing: 145, egr: 95 },
    { day: 'Sáb 24', ing: 168, egr: 84, peak: true },
    { day: 'Dom 25', ing: 137, egr: 97 },
  ];

  const ROUTES = [
    { ruta: 'R-01 Centro – Barra Norte', unidades: 16, ing: 324800, egr: 186200, pax: 27060 },
    { ruta: 'R-02 Terminal C. Juárez – Cobos', unidades: 14, ing: 261400, egr: 158900, pax: 21780 },
    { ruta: 'R-03 Santiago de la Peña – Mercado', unidades: 10, ing: 168500, egr: 109400, pax: 14040 },
    { ruta: 'R-04 Zapote Gordo – Maples Arce', unidades: 8, ing: 95500, egr: 78800, pax: 7958 },
    { ruta: 'Convenio Escolar Tecnológico Tuxpan', unidades: 4, ing: 95000, egr: 49000, pax: 4200 },
  ];

  const SHIFTS = [
    { base: 'Terminal C. Juárez', total: 54, cob: 98.2, matA: 29, matM: 29, vesA: 25, vesM: 26 },
    { base: 'Base Barra Norte', total: 36, cob: 97.3, matA: 19, matM: 20, vesA: 17, vesM: 17 },
    { base: 'Cobos', total: 26, cob: 100.0, matA: 14, matM: 14, vesA: 12, vesM: 12 },
    { base: 'Santiago de la Peña', total: 24, cob: 96.0, matA: 12, matM: 13, vesA: 12, vesM: 12 },
  ];

  const state = {
    activeModule: 'resumen-ejecutivo',
    selectedTerminal: 'Terminal Central C. Juárez',
    globalSearch: '',
    period: 'mes',
    taller: 'central',
    workOrderFilter: 'all',
    financeFilter: 'todos',
    invSearch: '',
    invCat: 'Todas',
    invStatus: 'Todos',
    hrSearch: '',
    hrStatus: 'todos',
    auditFilter: 'ALL',
    movSearch: '',
    movModule: 'Todos',
    movStatus: 'Todos',
    store: null,
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function mxn(val, showSign) {
    const num = Number(val) || 0;
    const abs = Math.abs(num).toLocaleString('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    if (showSign) return (num >= 0 ? '+$' : '-$') + abs;
    return (num < 0 ? '-$' : '$') + abs;
  }

  function showToast(msg) {
    const el = document.getElementById('erp-toast');
    const txt = document.getElementById('erp-toast-msg');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.add('visible');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => el.classList.remove('visible'), 3400);
  }

  function downloadCsv(filename, headers, rows) {
    const cell = (v) => {
      const s = String(v ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? '"' + s.replace(/"/g, '""') + '"'
        : s;
    };
    const csv = '\uFEFF' + [headers.map(cell).join(','), ...rows.map((r) => r.map(cell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function saveLocalStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
    } catch (_) {}
  }

  async function loadInitialStore() {
    if (USE_PHP_API) {
      try {
        const res = await fetch('api/erp.php');
        const json = await res.json();
        if (json && json.ok && json.data) {
          state.store = json.data;
          return;
        }
      } catch (_) {}
    }

    if (window.__RUTAFACIL_INITIAL_DATA__ && window.__RUTAFACIL_INITIAL_DATA__.movements) {
      state.store = window.__RUTAFACIL_INITIAL_DATA__;
      return;
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        state.store = JSON.parse(saved);
        return;
      } catch (_) {}
    }

    try {
      const res = await fetch('data/erp_store.json');
      state.store = await res.json();
    } catch (_) {
      state.store = {
        stockMinThreshold: 15,
        kmPreventiveThreshold: 10000,
        movements: [],
        alerts: [],
        spareParts: [],
        purchaseOrders: [],
        workshopBays: [],
        workOrders: [],
        employees: [],
        roles: [],
        auditLogs: [],
      };
    }
  }

  function appendAuditLocal(modulo, accion, referencia) {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const ts = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    state.store.auditLogs.unshift({
      id: 'aud-' + Date.now(),
      timestamp: ts,
      usuario: 'Ing. Roberto Morales',
      rol: 'Director General',
      modulo,
      accion,
      referencia: referencia || '',
      ip: '127.0.0.1',
      resultado: 'Exitoso',
    });
  }

  async function dispatchAction(action, payload, toastMsg) {
    if (USE_PHP_API) {
      try {
        const res = await fetch('api/erp.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, ...payload }),
        });
        const json = await res.json();
        if (json && json.ok && json.data) {
          state.store = json.data;
          render();
          if (toastMsg) showToast(toastMsg);
          return;
        }
      } catch (_) {}
    }

    // Client-side / localStorage fallback when opened statically on GitHub Pages
    const s = state.store;
    if (action === 'approve_movement') {
      const m = s.movements.find((x) => x.id === payload.id);
      if (m) {
        m.estado = 'APROBADO';
        m.accionLabel = m.modulo === 'Finanzas' ? 'Póliza' : 'Factura';
        m.cfdiUuid = m.cfdiUuid || 'A419C82B-10E4-4F99-8C22-661209AB3310';
        appendAuditLocal('Finanzas', 'Autorización de Movimiento', m.folio);
      }
    } else if (action === 'add_movement') {
      const folio = 'MOV-2025-0' + (843 + s.movements.length);
      s.movements.unshift({
        id: 'mov-' + Date.now(),
        folio,
        fechaHora: '24 May 2025, Ahora',
        modulo: payload.modulo,
        concepto: payload.concepto,
        referencia: payload.referencia,
        responsable: 'Ing. Roberto Morales',
        monto: Number(payload.monto),
        estado: Number(payload.monto) < -25000 ? 'PENDIENTE' : 'APROBADO',
        accionLabel: Number(payload.monto) < -25000 ? 'Aprobar' : 'Póliza',
        terminal: payload.terminal || state.selectedTerminal,
      });
      appendAuditLocal('Operaciones', 'Registro de Movimiento Contable', folio);
    } else if (action === 'confirm_po') {
      const po = s.purchaseOrders.find((x) => x.id === payload.id);
      if (po && po.estado !== 'Recibido') {
        po.estado = 'Recibido';
        if (po.skuRelacionado && po.cantidad) {
          const sp = s.spareParts.find((x) => x.sku === po.skuRelacionado);
          if (sp) {
            sp.stockActual += Number(po.cantidad);
            sp.estado = sp.stockActual < sp.stockMinimo * 0.5 ? 'Stock Crítico' : sp.stockActual <= sp.stockMinimo ? 'Reorden' : 'Stock Normal';
          }
        }
        appendAuditLocal('Inventario', 'Recepción de Orden de Compra', po.folio);
      }
    } else if (action === 'create_po') {
      const folio = 'OC-2025-0' + (143 + s.purchaseOrders.length);
      s.purchaseOrders.unshift({
        id: 'po-' + Date.now(),
        folio,
        fechaLabel: 'Recién Generada',
        proveedor: payload.proveedor,
        descripcion: payload.descripcion,
        monto: Number(payload.monto),
        skuRelacionado: payload.skuRelacionado || null,
        cantidad: Number(payload.cantidad || 1),
        estado: 'En Tránsito',
        urgente: true,
      });
      appendAuditLocal('Inventario', 'Emisión de Orden de Compra', folio);
    } else if (action === 'adjust_stock') {
      const sp = s.spareParts.find((x) => x.sku === payload.sku);
      if (sp) {
        sp.stockActual = Math.max(0, sp.stockActual + Number(payload.delta));
        sp.estado = sp.stockActual < sp.stockMinimo * 0.5 ? 'Stock Crítico' : sp.stockActual <= sp.stockMinimo ? 'Reorden' : 'Stock Normal';
        sp.ultimoMovimiento = '24 May 2025 · ' + (payload.motivo || 'Ajuste manual');
        appendAuditLocal('Inventario', 'Ajuste de Stock', sp.sku);
      }
    } else if (action === 'assign_bay') {
      const bay = s.workshopBays.find((b) => b.id === payload.bayId);
      if (bay) {
        bay.estado = 'En Servicio';
        bay.unidad = payload.unidad;
        bay.servicio = payload.servicio;
        bay.mecanico = payload.mecanico;
        bay.progreso = 15;
        appendAuditLocal('Mantenimiento', 'Asignación a Bahía (' + payload.unidad + ')', payload.bayId);
      }
    } else if (action === 'create_workorder') {
      const folio = 'OT-2025-0' + (413 + s.workOrders.length);
      s.workOrders.unshift({
        id: 'wo-' + Date.now(),
        folio,
        unidad: payload.unidad,
        modelo: payload.modelo,
        tipo: payload.tipo,
        descripcion: payload.descripcion,
        mecanico: payload.mecanico,
        costoEstimado: Number(payload.costoEstimado),
        estado: 'En Proceso',
        taller: payload.taller || 'central',
      });
      appendAuditLocal('Mantenimiento', 'Apertura Orden de Taller', folio);
    } else if (action === 'advance_workorder') {
      const wo = s.workOrders.find((w) => w.id === payload.id);
      if (wo) {
        wo.estado = wo.estado === 'En Proceso' ? 'Terminado' : 'En Proceso';
        appendAuditLocal('Mantenimiento', 'Actualización Orden a ' + wo.estado, wo.folio);
      }
    } else if (action === 'stamp_payroll') {
      s.employees.forEach((e) => {
        if (e.estado === 'Pendiente') e.estado = 'Timbrado';
      });
      appendAuditLocal('Nómina', 'Timbrado Masivo CFDI 4.0', 'Q10-2025');
    } else if (action === 'add_employee') {
      const empId = 'EMP-0' + (172 + s.employees.length);
      const percep = Number(payload.percepciones || 4850);
      const deduc = Number((percep * 0.132).toFixed(2));
      s.employees.unshift({
        id: 'emp-' + Date.now(),
        empId,
        nombre: payload.nombre,
        puesto: payload.puesto,
        base: payload.base,
        turno: payload.turno,
        diasLaborados: payload.estado === 'Incapacidad' ? 10 : 15,
        percepciones: percep,
        deducciones: deduc,
        netoPagar: Number((percep - deduc).toFixed(2)),
        estado: payload.estado,
      });
      appendAuditLocal('Recursos Humanos', 'Alta en Prenómina', empId);
    } else if (action === 'save_thresholds') {
      s.stockMinThreshold = Number(payload.stockMinThreshold);
      s.kmPreventiveThreshold = Number(payload.kmPreventiveThreshold);
      appendAuditLocal('Configuración', 'Actualización Umbrales Operativos');
    } else if (action === 'update_role') {
      const r = s.roles.find((x) => x.id === payload.roleId);
      if (r) {
        r.permisos = payload.permisos;
        appendAuditLocal('Seguridad RBAC', 'Actualización Permisos (' + r.nombre + ')', r.id);
      }
    }

    saveLocalStore();
    render();
    if (toastMsg) showToast(toastMsg);
  }

  function updateHeaderMetrics() {
    const activeWo = state.store.workOrders.filter((w) => w.estado !== 'Terminado').length;
    const op = Math.max(44, Math.min(52, 52 - activeWo));
    const pct = Math.round((op / 52) * 100);
    const lbl = document.getElementById('fleet-count-label');
    const pctEl = document.getElementById('fleet-pct-label');
    if (lbl) lbl.textContent = `${op}/52`;
    if (pctEl) pctEl.textContent = `(${pct}%)`;
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function openModal(title, subtitle, bodyHtml, onMount) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div class="modal-head">
            <div>
              <h3 style="font-size:16px;font-weight:700">${esc(title)}</h3>
              ${subtitle ? `<p style="font-size:12px;color:var(--on-surface-variant);margin-top:2px">${esc(subtitle)}</p>` : ''}
            </div>
            <button type="button" id="modal-close-btn" class="btn btn-secondary" style="padding:4px 9px">✕</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
        </div>
      </div>
    `;
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    if (onMount) onMount();
  }

  function openQuickCreateModal() {
    openModal(
      'Nuevo Movimiento u Orden Operativa',
      'Selecciona el tipo de registro a capturar en RutaFácil ERP',
      `
      <div class="tabs-segmented" id="qc-tabs" style="width:100%;justify-content:space-between">
        <button type="button" class="tab-btn active" data-kind="mov">Movimiento</button>
        <button type="button" class="tab-btn" data-kind="wo">Orden Taller</button>
        <button type="button" class="tab-btn" data-kind="po">Orden Compra</button>
        <button type="button" class="tab-btn" data-kind="emp">Empleado</button>
      </div>
      <div id="qc-form-host"></div>
      `,
      () => {
        const host = document.getElementById('qc-form-host');
        const renderKind = (kind) => {
          if (kind === 'mov') {
            host.innerHTML = `
              <form id="qc-form" style="display:flex;flex-direction:column;gap:12px">
                <div class="sub-grid-2">
                  <div class="form-group">
                    <label>Naturaleza</label>
                    <select name="nat" class="select-field"><option value="1">Ingreso (+)</option><option value="-1">Egreso (-)</option></select>
                  </div>
                  <div class="form-group">
                    <label>Módulo</label>
                    <select name="modulo" class="select-field"><option>Finanzas</option><option>Combustible</option><option>Taller</option><option>Inventario</option></select>
                  </div>
                </div>
                <div class="form-group"><label>Concepto</label><input name="concepto" required class="input-field" placeholder="Ej. Recaudación Barra Norte" /></div>
                <div class="sub-grid-2">
                  <div class="form-group"><label>Referencia</label><input name="referencia" class="input-field" placeholder="Corte #04" /></div>
                  <div class="form-group"><label>Monto (MXN)</label><input name="monto" type="number" required value="15400" class="input-field num" /></div>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
                  <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close-btn').click()">Cancelar</button>
                  <button type="submit" class="btn btn-primary">Guardar Movimiento</button>
                </div>
              </form>
            `;
            document.getElementById('qc-form').onsubmit = (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const monto = Math.abs(Number(fd.get('monto'))) * Number(fd.get('nat'));
              closeModal();
              dispatchAction('add_movement', {
                modulo: fd.get('modulo'),
                concepto: fd.get('concepto'),
                referencia: fd.get('referencia') || state.selectedTerminal,
                monto,
                terminal: state.selectedTerminal,
              }, 'Movimiento registrado en libro diario.');
            };
          } else if (kind === 'wo') {
            host.innerHTML = `
              <form id="qc-form" style="display:flex;flex-direction:column;gap:12px">
                <div class="sub-grid-2">
                  <div class="form-group"><label>Unidad</label><input name="unidad" required value="U-18" class="input-field num" /></div>
                  <div class="form-group"><label>Modelo</label><select name="modelo" class="select-field"><option>Mercedes Boxer</option><option>Marcopolo Torino</option><option>International 4700</option></select></div>
                </div>
                <div class="sub-grid-2">
                  <div class="form-group"><label>Tipo</label><select name="tipo" class="select-field"><option>Preventivo</option><option>Correctivo</option></select></div>
                  <div class="form-group"><label>Costo Estimado</label><input name="costoEstimado" type="number" required value="6500" class="input-field num" /></div>
                </div>
                <div class="form-group"><label>Descripción de Falla o Servicio</label><input name="descripcion" required class="input-field" placeholder="Cambio de balatas eje trasero" /></div>
                <div class="form-group"><label>Mecánico</label><select name="mecanico" class="select-field"><option>Carlos Ruiz</option><option>Luis Hernández</option><option>Miguel Ángel Soto</option></select></div>
                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
                  <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close-btn').click()">Cancelar</button>
                  <button type="submit" class="btn btn-primary">Crear Orden de Taller</button>
                </div>
              </form>
            `;
            document.getElementById('qc-form').onsubmit = (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              closeModal();
              dispatchAction('create_workorder', Object.fromEntries(fd.entries()), 'Orden de taller creada.');
            };
          } else if (kind === 'po') {
            host.innerHTML = `
              <form id="qc-form" style="display:flex;flex-direction:column;gap:12px">
                <div class="form-group"><label>Proveedor</label><input name="proveedor" required value="Filtros y Mangueras del Norte" class="input-field" /></div>
                <div class="form-group"><label>Descripción</label><input name="descripcion" required value="10 Filtros Separador Diésel MB-904LA" class="input-field" /></div>
                <div class="sub-grid-2">
                  <div class="form-group"><label>SKU Relacionado</label><input name="skuRelacionado" value="SKU-MB-4091" class="input-field num" /></div>
                  <div class="form-group"><label>Monto (MXN)</label><input name="monto" type="number" required value="8950" class="input-field num" /></div>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
                  <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close-btn').click()">Cancelar</button>
                  <button type="submit" class="btn btn-primary">Emitir Orden de Compra</button>
                </div>
              </form>
            `;
            document.getElementById('qc-form').onsubmit = (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              closeModal();
              dispatchAction('create_po', { ...Object.fromEntries(fd.entries()), cantidad: 10 }, 'Orden de Compra emitida.');
            };
          } else {
            host.innerHTML = `
              <form id="qc-form" style="display:flex;flex-direction:column;gap:12px">
                <div class="form-group"><label>Nombre Completo</label><input name="nombre" required class="input-field" placeholder="Fernando Cruz Olivares" /></div>
                <div class="sub-grid-2">
                  <div class="form-group"><label>Puesto</label><input name="puesto" required value="Operador Ruta R-01" class="input-field" /></div>
                  <div class="form-group"><label>Base</label><select name="base" class="select-field"><option>Terminal C. Juárez</option><option>Base Barra Norte</option><option>Cobos</option><option>Santiago de la Peña</option></select></div>
                </div>
                <div class="sub-grid-2">
                  <div class="form-group"><label>Turno</label><select name="turno" class="select-field"><option>Matutino</option><option>Vespertino</option></select></div>
                  <div class="form-group"><label>Estado</label><select name="estado" class="select-field"><option value="Pendiente">Pendiente Timbrado</option><option value="Incapacidad">Incapacidad IMSS</option></select></div>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
                  <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-close-btn').click()">Cancelar</button>
                  <button type="submit" class="btn btn-primary">Registrar en Prenómina</button>
                </div>
              </form>
            `;
            document.getElementById('qc-form').onsubmit = (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              closeModal();
              dispatchAction('add_employee', { ...Object.fromEntries(fd.entries()), percepciones: 4850 }, 'Colaborador agregado a prenómina.');
            };
          }
        };

        renderKind('mov');
        document.querySelectorAll('#qc-tabs .tab-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('#qc-tabs .tab-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            renderKind(btn.getAttribute('data-kind'));
          });
        });
      }
    );
  }

  function renderResumen(vp) {
    const s = state.store;
    const scale = state.period === 'semana' ? 0.245 : state.period === 'mes' ? 1 : state.period === 'q2' ? 2.91 : 4.88;
    const balance = Math.round(1482930 * scale);
    const fuel = Math.round(842160 * scale);
    const q = (state.movSearch || state.globalSearch).toLowerCase().trim();
    const movs = s.movements.filter((m) => {
      const mQ = !q || `${m.folio} ${m.concepto} ${m.responsable}`.toLowerCase().includes(q);
      const mM = state.movModule === 'Todos' || m.modulo === state.movModule;
      const mS = state.movStatus === 'Todos' || m.estado === state.movStatus;
      return mQ && mM && mS;
    });

    const barsSvg = WEEKLY_CASHFLOW.map((d, i) => {
      const x = 68 + i * 86;
      const ih = Math.round((d.ing / 180) * 190);
      const eh = Math.round((d.egr / 180) * 190);
      return `
        <g>
          <rect x="${x}" y="${210 - ih}" width="22" height="${ih}" rx="3" fill="${d.peak ? '#0044A6' : '#1A5BCE'}" />
          <rect x="${x + 26}" y="${210 - eh}" width="22" height="${eh}" rx="3" fill="#585F6A" />
          <text x="${x + 24}" y="228" text-anchor="middle" font-size="12" font-weight="${d.peak ? '700' : '600'}" fill="${d.peak ? '#0044A6' : '#434653'}">${d.day}</text>
        </g>
      `;
    }).join('');

    vp.innerHTML = `
      <div class="page-header">
        <div>
          <div class="breadcrumbs"><span>ERP RutaFácil</span><span>›</span><span>Operaciones y Finanzas</span><span>›</span><span class="current">Resumen Ejecutivo</span></div>
          <h1 class="page-title">Panel General de Control y Rentabilidad Operativa</h1>
          <p class="page-subtitle">Monitoreo consolidado de ingresos por boletaje, combustible diésel, mantenimiento y órdenes de compra · ${esc(state.selectedTerminal)}.</p>
        </div>
        <div class="toolbar-actions">
          <div class="select-pill">
            <select id="resumen-period">
              <option value="semana" ${state.period === 'semana' ? 'selected' : ''}>Semana Actual: 19 - 25 Mayo 2025</option>
              <option value="mes" ${state.period === 'mes' ? 'selected' : ''}>Mes de Mayo 2025</option>
              <option value="q2" ${state.period === 'q2' ? 'selected' : ''}>Q2 Trimestre 2025</option>
              <option value="anual" ${state.period === 'anual' ? 'selected' : ''}>Ejercicio Fiscal 2025</option>
            </select>
          </div>
          <button type="button" id="btn-export-resumen" class="btn btn-secondary">Exportar Informe (CSV)</button>
        </div>
      </div>

      <section class="kpi-grid">
        <article class="card">
          <div class="kpi-head"><span class="kpi-label">Balance Neto</span><span class="badge badge-success">↑ +12.4%</span></div>
          <div class="kpi-value">${mxn(balance)} <span style="font-size:12px;color:var(--secondary);font-family:var(--font-sans)">MXN</span></div>
          <div class="kpi-sub">Ingresos $3,840,500 vs. Egresos $2,357,570</div>
          <div class="progress-track"><div class="progress-fill" style="width:84%"></div></div>
        </article>
        <article class="card">
          <div class="kpi-head"><span class="kpi-label">Combustible e Insumos</span><span class="badge badge-success">↓ -4.1%</span></div>
          <div class="kpi-value">${mxn(fuel)} <span style="font-size:12px;color:var(--secondary);font-family:var(--font-sans)">MXN</span></div>
          <div class="kpi-sub">38,280 Lts Diésel Pemex UBA</div>
          <div class="sub-box" style="display:flex;justify-content:space-between;font-size:12px"><span>Rendimiento Flota</span><strong class="num">3.42 km/lt</strong></div>
        </article>
        <article class="card">
          <div class="kpi-head"><span class="kpi-label">Órdenes de Taller</span><span class="badge badge-warn">${s.workOrders.filter((w) => w.estado !== 'Terminado').length} activas</span></div>
          <div class="kpi-value">${s.workOrders.length} <span style="font-size:15px;font-family:var(--font-sans);color:var(--secondary)">Órdenes</span></div>
          <div class="kpi-sub">Preventivos y Correctivos en curso</div>
          <div class="badge badge-error">2 unidades paradas &gt; 48 hrs (U-09, U-22)</div>
        </article>
        <article class="card">
          <div class="kpi-head"><span class="kpi-label">Eficiencia de Nómina</span><span class="badge badge-success">+1.8%</span></div>
          <div class="kpi-value">97.8% <span style="font-size:12px;font-family:var(--font-sans);color:var(--secondary)">cobertura</span></div>
          <div class="kpi-sub">116 Operadores + 24 Técnicos</div>
          <div class="sub-box" style="display:flex;justify-content:space-between;font-size:12px"><span>Devengado sem.</span><strong class="num">$418,200.00</strong></div>
        </article>
      </section>

      <section class="split-grid">
        <article class="card">
          <div class="kpi-head">
            <div>
              <h2 style="font-size:17px">Flujo de Caja Operativo Semanal</h2>
              <p class="kpi-sub">Ingresos por boletaje vs. Egresos de operación</p>
            </div>
            <span class="badge badge-primary">Margen: 38.4%</span>
          </div>
          <div style="display:flex;gap:18px;font-size:12px">
            <span><strong style="color:var(--primary-container)">■</strong> Ingresos: <strong class="num">$945,200 MXN</strong></span>
            <span><strong style="color:var(--secondary)">■</strong> Egresos: <strong class="num">$582,300 MXN</strong></span>
          </div>
          <svg viewBox="0 0 700 240" style="width:100%;height:240px">
            <line x1="44" x2="684" y1="20" y2="20" stroke="#E2E8F0" stroke-dasharray="3 3"/><text x="36" y="24" text-anchor="end" font-size="11" fill="#737785">$180k</text>
            <line x1="44" x2="684" y1="70" y2="70" stroke="#E2E8F0" stroke-dasharray="3 3"/><text x="36" y="74" text-anchor="end" font-size="11" fill="#737785">$135k</text>
            <line x1="44" x2="684" y1="120" y2="120" stroke="#E2E8F0" stroke-dasharray="3 3"/><text x="36" y="124" text-anchor="end" font-size="11" fill="#737785">$90k</text>
            <line x1="44" x2="684" y1="170" y2="170" stroke="#E2E8F0" stroke-dasharray="3 3"/><text x="36" y="174" text-anchor="end" font-size="11" fill="#737785">$45k</text>
            <line x1="44" x2="684" y1="210" y2="210" stroke="#C3C6D6" stroke-width="1.5"/>
            ${barsSvg}
          </svg>
          <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center;font-size:12px">
            <span>El servicio a Barra Norte y Cobos generó el 62% del recaudo dominical.</span>
            <button type="button" id="btn-routes-modal" class="btn btn-soft">Ver Desglose Rutas</button>
          </div>
        </article>

        <article class="card">
          <div class="kpi-head">
            <div>
              <h2 style="font-size:17px">Alertas Críticas</h2>
              <p class="kpi-sub">Acciones preventivas con impacto en operación</p>
            </div>
            <span class="badge badge-error">${s.alerts.length} Activas</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${s.alerts.map((a) => `
              <div class="sub-box" style="display:flex;flex-direction:column;gap:4px">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                  <span class="badge ${a.severity === 'error' ? 'badge-error' : a.severity === 'warning' ? 'badge-warn' : 'badge-info'}">${esc(a.categoria)}</span>
                  <button type="button" class="alert-jump" data-target="${esc(a.targetModule)}" style="border:none;background:none;color:var(--primary);font-weight:700;font-size:12px;cursor:pointer">${esc(a.actionLabel)}</button>
                </div>
                <strong style="font-size:12.5px">${esc(a.titulo)}</strong>
                <span style="font-size:12px;color:var(--on-surface-variant)">${esc(a.descripcion)}</span>
              </div>
            `).join('')}
          </div>
        </article>
      </section>

      <section class="card">
        <div class="filter-bar">
          <div>
            <h2 style="font-size:17px">Movimientos Recientes Contables y Logísticos</h2>
            <p class="kpi-sub">Pólizas de ingreso, órdenes de refacción, comprobantes fiscales y dispersión de turnos</p>
          </div>
          <div class="filter-controls">
            <input type="text" id="mov-search" class="input-field" value="${esc(state.movSearch)}" placeholder="Filtrar folio o concepto..." />
            <select id="mov-mod" class="select-field">
              <option value="Todos">Todos los módulos</option>
              <option value="Finanzas" ${state.movModule === 'Finanzas' ? 'selected' : ''}>Finanzas</option>
              <option value="Combustible" ${state.movModule === 'Combustible' ? 'selected' : ''}>Combustible</option>
              <option value="Taller" ${state.movModule === 'Taller' ? 'selected' : ''}>Taller</option>
              <option value="Inventario" ${state.movModule === 'Inventario' ? 'selected' : ''}>Inventario</option>
              <option value="Recursos Humanos" ${state.movModule === 'Recursos Humanos' ? 'selected' : ''}>Recursos Humanos</option>
            </select>
            <select id="mov-status" class="select-field">
              <option value="Todos">Todos los estados</option>
              <option value="APROBADO" ${state.movStatus === 'APROBADO' ? 'selected' : ''}>Aprobado</option>
              <option value="PENDIENTE" ${state.movStatus === 'PENDIENTE' ? 'selected' : ''}>Pendiente</option>
              <option value="EN REVISIÓN" ${state.movStatus === 'EN REVISIÓN' ? 'selected' : ''}>En Revisión</option>
            </select>
          </div>
        </div>

        <div class="table-wrap">
          <table class="erp-table">
            <thead>
              <tr>
                <th>Folio</th><th>Fecha / Hora</th><th>Módulo</th><th>Concepto &amp; Referencia</th><th>Responsable</th><th class="text-right">Monto (MXN)</th><th class="text-center">Estado</th><th class="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${movs.map((m) => `
                <tr>
                  <td class="num" style="font-weight:700;color:var(--primary)">${esc(m.folio)}</td>
                  <td class="num" style="color:var(--on-surface-variant)">${esc(m.fechaHora)}</td>
                  <td><span class="badge badge-primary">${esc(m.modulo)}</span></td>
                  <td><strong>${esc(m.concepto)}</strong><br><span style="font-size:12px;color:var(--secondary)">${esc(m.referencia)}</span></td>
                  <td>${esc(m.responsable)}</td>
                  <td class="text-right num" style="font-weight:700;color:${m.monto >= 0 ? 'var(--success-text)' : 'var(--on-surface)'}">${mxn(m.monto, true)}</td>
                  <td class="text-center"><span class="badge ${m.estado === 'APROBADO' ? 'badge-success' : m.estado === 'PENDIENTE' ? 'badge-warn' : 'badge-info'}">${esc(m.estado)}</span></td>
                  <td class="text-center">
                    ${m.estado === 'PENDIENTE'
                      ? `<button type="button" class="btn btn-primary approve-mov-btn" data-id="${esc(m.id)}" style="padding:5px 10px;font-size:11.5px">Aprobar</button>`
                      : `<button type="button" class="btn btn-soft view-mov-btn" data-id="${esc(m.id)}" style="padding:5px 10px;font-size:11.5px">${esc(m.accionLabel)}</button>`}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('resumen-period').onchange = (e) => { state.period = e.target.value; render(); };
    document.getElementById('btn-export-resumen').onclick = () => {
      downloadCsv('rutafacil_movimientos.csv', ['Folio', 'Fecha', 'Módulo', 'Concepto', 'Responsable', 'Monto', 'Estado'], movs.map((m) => [m.folio, m.fechaHora, m.modulo, m.concepto, m.responsable, m.monto, m.estado]));
      showToast('Reporte contable CSV descargado.');
    };
    document.getElementById('btn-routes-modal').onclick = () => {
      openModal('Rentabilidad por Ruta · Tuxpan', 'Comparativo semanal de boletaje y costos', `
        <table class="erp-table">
          <thead><tr><th>Ruta</th><th class="text-right">Ingresos</th><th class="text-right">Egresos</th><th class="text-right">Margen</th></tr></thead>
          <tbody>
            ${ROUTES.map((r) => `<tr><td><strong>${esc(r.ruta)}</strong></td><td class="text-right num">${mxn(r.ing)}</td><td class="text-right num">${mxn(r.egr)}</td><td class="text-right num" style="color:var(--primary);font-weight:700">${Math.round(((r.ing - r.egr) / r.ing) * 100)}%</td></tr>`).join('')}
          </tbody>
        </table>
      `);
    };
    document.querySelectorAll('.alert-jump').forEach((btn) => {
      btn.onclick = () => { state.activeModule = btn.getAttribute('data-target'); render(); };
    });
    document.getElementById('mov-search').oninput = (e) => { state.movSearch = e.target.value; render(); };
    document.getElementById('mov-mod').onchange = (e) => { state.movModule = e.target.value; render(); };
    document.getElementById('mov-status').onchange = (e) => { state.movStatus = e.target.value; render(); };
    document.querySelectorAll('.approve-mov-btn').forEach((btn) => {
      btn.onclick = () => dispatchAction('approve_movement', { id: btn.getAttribute('data-id') }, 'Movimiento aprobado y contabilizado.');
    });
    document.querySelectorAll('.view-mov-btn').forEach((btn) => {
      btn.onclick = () => {
        const m = s.movements.find((x) => x.id === btn.getAttribute('data-id'));
        if (m) {
          openModal(`Póliza ${m.folio}`, m.concepto, `
            <div class="sub-box"><strong>Referencia:</strong> ${esc(m.referencia)}<br><strong>Responsable:</strong> ${esc(m.responsable)}<br><strong>Importe:</strong> <span class="num">${mxn(m.monto, true)} MXN</span>${m.cfdiUuid ? `<br><strong>UUID SAT:</strong> <span class="num">${esc(m.cfdiUuid)}</span>` : ''}</div>
          `);
        }
      };
    });
  }

  function renderFinanzas(vp) {
    const s = state.store;
    const list = s.movements.filter((m) => state.financeFilter === 'todos' ? true : state.financeFilter === 'ingresos' ? m.monto >= 0 : m.monto < 0);
    vp.innerHTML = `
      <div class="page-header">
        <div>
          <div class="breadcrumbs"><span>ERP RutaFácil</span><span>›</span><span>Operaciones y Finanzas</span><span>›</span><span class="current">Finanzas y Contabilidad</span></div>
          <h1 class="page-title">Tesorería, Contabilidad Electrónica y Facturación CFDI 4.0</h1>
          <p class="page-subtitle">Control de pólizas de boletaje, cuentas por pagar y conciliación SAT.</p>
        </div>
        <div class="toolbar-actions">
          <button type="button" id="btn-fin-new" class="btn btn-primary">+ Nueva Póliza Contable</button>
        </div>
      </div>
      <section class="kpi-grid">
        <article class="card"><span class="kpi-label">Ingresos Boletaje</span><div class="kpi-value">$3,952,840.00</div><span class="badge badge-success">4 rutas troncales</span></article>
        <article class="card"><span class="kpi-label">Egresos Operativos</span><div class="kpi-value">$2,357,570.00</div><span class="kpi-sub">Diésel, nómina y refacciones</span></article>
        <article class="card"><span class="kpi-label">Cuentas por Pagar</span><div class="kpi-value">$179,580.00</div><span class="badge badge-warn">${s.movements.filter((m) => m.estado !== 'APROBADO').length} pendientes</span></article>
        <article class="card"><span class="kpi-label">Timbrado CFDI 4.0</span><div class="kpi-value">99.4%</div><span class="badge badge-primary">CSD ...842110 vigente</span></article>
      </section>
      <section class="split-grid">
        <article class="card">
          <h2 style="font-size:17px">Rentabilidad por Ruta y Terminal</h2>
          ${ROUTES.map((r) => {
            const pct = Math.round(((r.ing - r.egr) / r.ing) * 100);
            return `<div class="sub-box"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px"><strong>${esc(r.ruta)}</strong><span class="num" style="color:var(--success-text);font-weight:700">${pct}% margen</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>`;
          }).join('')}
        </article>
        <article class="card">
          <h2 style="font-size:17px">Facturas y Pólizas Pendientes</h2>
          <div class="sub-box">
            <div style="display:flex;justify-content:space-between"><strong class="num" style="color:var(--primary)">Factura F-8921</strong><span class="badge badge-info">Por Autorizar</span></div>
            <div style="font-weight:700;margin-top:4px">Llantera del Golfo S.A.</div>
            <div class="kpi-sub">12 Neumáticos Michelin 295/80R22.5 · $118,500.00 MXN</div>
          </div>
          ${s.movements.filter((m) => m.estado !== 'APROBADO').map((m) => `
            <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px">
              <div><strong>${esc(m.folio)}</strong> · ${esc(m.concepto)}<br><span class="num" style="font-size:12px">${mxn(m.monto, true)}</span></div>
              <button type="button" class="btn btn-primary approve-fin-btn" data-id="${esc(m.id)}">Aprobar</button>
            </div>
          `).join('')}
        </article>
      </section>
      <section class="card">
        <div class="filter-bar">
          <h2 style="font-size:17px">Libro Diario y Pólizas Contables</h2>
          <div class="tabs-segmented">
            <button type="button" class="tab-btn fin-tab ${state.financeFilter === 'todos' ? 'active' : ''}" data-f="todos">Todos</button>
            <button type="button" class="tab-btn fin-tab ${state.financeFilter === 'ingresos' ? 'active' : ''}" data-f="ingresos">Ingresos</button>
            <button type="button" class="tab-btn fin-tab ${state.financeFilter === 'egresos' ? 'active' : ''}" data-f="egresos">Egresos</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead><tr><th>Folio</th><th>Fecha</th><th>Concepto</th><th>Terminal</th><th class="text-right">Importe</th><th class="text-center">Estado</th></tr></thead>
            <tbody>
              ${list.map((m) => `<tr><td class="num" style="font-weight:700;color:var(--primary)">${esc(m.folio)}</td><td class="num">${esc(m.fechaHora)}</td><td><strong>${esc(m.concepto)}</strong></td><td>${esc(m.terminal)}</td><td class="text-right num" style="font-weight:700">${mxn(m.monto, true)}</td><td class="text-center"><span class="badge ${m.estado === 'APROBADO' ? 'badge-success' : 'badge-warn'}">${esc(m.estado)}</span></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
    document.getElementById('btn-fin-new').onclick = openQuickCreateModal;
    document.querySelectorAll('.fin-tab').forEach((b) => { b.onclick = () => { state.financeFilter = b.getAttribute('data-f'); render(); }; });
    document.querySelectorAll('.approve-fin-btn').forEach((b) => {
      b.onclick = () => dispatchAction('approve_movement', { id: b.getAttribute('data-id') }, 'Póliza aprobada.');
    });
  }

  function renderInventario(vp) {
    const s = state.store;
    const q = state.invSearch.toLowerCase().trim();
    const parts = s.spareParts.filter((p) => {
      const mq = !q || `${p.sku} ${p.nombre} ${p.proveedor}`.toLowerCase().includes(q);
      const mc = state.invCat === 'Todas' || p.categoria === state.invCat;
      const ms = state.invStatus === 'Todos' || p.estado === state.invStatus;
      return mq && mc && ms;
    });
    const valuation = 3510000 + s.spareParts.reduce((a, p) => a + p.stockActual * p.costoUnitario, 0);

    vp.innerHTML = `
      <div class="page-header card" style="flex-direction:row;align-items:flex-end">
        <div>
          <div class="breadcrumbs"><span>ERP RutaFácil</span><span>›</span><span>Logística y Almacén</span><span>›</span><span class="current">Inventario y Refacciones</span></div>
          <h1 class="page-title">Control de Almacén Central, Refacciones y Abastecimiento</h1>
          <p class="page-subtitle">Gestión de existencias para Mercedes-Benz Boxer, Torino e International en Tuxpan, Veracruz.</p>
        </div>
        <div class="toolbar-actions">
          <button type="button" id="btn-new-po" class="btn btn-secondary">Generar Orden de Compra</button>
          <button type="button" id="btn-export-kardex" class="btn btn-primary">Exportar Kardex CSV</button>
        </div>
      </div>

      <section class="kpi-grid">
        <article class="card"><span class="kpi-label">Valoración Total Inventario</span><div class="kpi-value">${mxn(valuation)}</div><span class="badge badge-primary">Método PEPS</span></article>
        <article class="card"><span class="kpi-label">Punto de Reorden / Críticos</span><div class="kpi-value" style="color:var(--error)">${s.spareParts.filter((p) => p.estado !== 'Stock Normal').length + 9}</div><span class="badge badge-error">Urgente</span></article>
        <article class="card"><span class="kpi-label">Consumo Semanal Refacciones</span><div class="kpi-value">$184,300.00</div><span class="badge badge-primary">+4.2% sem.</span></article>
        <article class="card"><span class="kpi-label">Rotación de Inventario</span><div class="kpi-value">8.4 <span style="font-size:13px;font-family:var(--font-sans)">vueltas/año</span></div><span class="badge badge-neutral">3.2 días reposición</span></article>
      </section>

      <section class="split-grid">
        <article class="card">
          <h2 style="font-size:17px">Insumos Críticos de Alta Frecuencia</h2>
          <div class="sub-grid-2">
            <div class="sub-box">
              <div class="kpi-head"><strong>Diésel Industrial Pemex UBA</strong><span class="badge badge-primary">81% Óptimo</span></div>
              <div class="num" style="margin:8px 0;font-weight:700">24,500 Lts / 30,000 Lts</div>
              <div class="progress-track"><div class="progress-fill" style="width:81%"></div></div>
            </div>
            <div class="sub-box">
              <div class="kpi-head"><strong>Aceite Motor 15W-40</strong><span class="badge badge-warn">Precaución</span></div>
              <div class="num" style="margin:8px 0;font-weight:700">4 Tambores (800 L)</div>
              <button type="button" id="btn-reorder-oil" class="btn btn-soft" style="padding:4px 8px;font-size:11px">Reordenar +4</button>
            </div>
            <div class="sub-box">
              <div class="kpi-head"><strong>Neumáticos Michelin 295/80</strong><span class="badge badge-neutral">${s.spareParts.find((x) => x.sku === 'SKU-TYR-295')?.stockActual ?? 18} en Bodega</span></div>
              <div class="progress-track" style="margin-top:10px"><div class="progress-fill" style="width:68%"></div></div>
            </div>
            <div class="sub-box">
              <div class="kpi-head"><strong>Kit Balatas Meritor</strong><span class="badge badge-error">Nivel Crítico</span></div>
              <div class="num" style="margin:8px 0;font-weight:700;color:var(--error)">${s.spareParts.find((x) => x.sku === 'SKU-BRK-992')?.stockActual ?? 6} Juegos (Mín: 10)</div>
              <button type="button" id="btn-reorder-brk" class="btn btn-danger" style="padding:4px 8px;font-size:11px">Sugerir Compra</button>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="kpi-head">
            <h2 style="font-size:17px">Órdenes de Compra Pendientes</h2>
            <span class="badge badge-primary">${s.purchaseOrders.filter((p) => p.estado !== 'Recibido').length} En Tránsito</span>
          </div>
          ${s.purchaseOrders.slice(0, 4).map((po) => `
            <div class="sub-box" style="opacity:${po.estado === 'Recibido' ? '0.6' : '1'}">
              <div style="display:flex;justify-content:space-between"><strong class="num" style="color:var(--primary)">${esc(po.folio)}</strong><span class="badge ${po.estado === 'Recibido' ? 'badge-success' : 'badge-primary'}">${esc(po.estado === 'Recibido' ? 'Recibido' : po.fechaLabel)}</span></div>
              <div style="font-weight:700;margin-top:4px">${esc(po.proveedor)}</div>
              <div class="kpi-sub">${esc(po.descripcion)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
                <strong class="num">${mxn(po.monto)} MXN</strong>
                ${po.estado !== 'Recibido' ? `<button type="button" class="btn btn-primary confirm-po-btn" data-id="${esc(po.id)}" style="padding:5px 10px;font-size:11.5px">Confirmar Entrada</button>` : '<span style="font-size:11px;color:var(--success-text);font-weight:700">En Almacén</span>'}
              </div>
            </div>
          `).join('')}
        </article>
      </section>

      <section class="card">
        <div class="filter-bar">
          <h2 style="font-size:17px">Catálogo Maestro de Refacciones y Kardex</h2>
          <div class="filter-controls">
            <input type="text" id="inv-search" class="input-field" value="${esc(state.invSearch)}" placeholder="Filtrar SKU o parte..." />
            <select id="inv-cat" class="select-field">
              <option value="Todas">Todas las categorías</option>
              <option value="Motor y Tren Motriz" ${state.invCat === 'Motor y Tren Motriz' ? 'selected' : ''}>Motor y Tren Motriz</option>
              <option value="Frenos y Aire" ${state.invCat === 'Frenos y Aire' ? 'selected' : ''}>Frenos y Aire</option>
              <option value="Neumáticos y Rines" ${state.invCat === 'Neumáticos y Rines' ? 'selected' : ''}>Neumáticos y Rines</option>
              <option value="Sistema Eléctrico" ${state.invCat === 'Sistema Eléctrico' ? 'selected' : ''}>Sistema Eléctrico</option>
            </select>
            <select id="inv-status" class="select-field">
              <option value="Todos">Todos los estados</option>
              <option value="Stock Normal" ${state.invStatus === 'Stock Normal' ? 'selected' : ''}>Stock Normal</option>
              <option value="Reorden" ${state.invStatus === 'Reorden' ? 'selected' : ''}>Reorden</option>
              <option value="Stock Crítico" ${state.invStatus === 'Stock Crítico' ? 'selected' : ''}>Stock Crítico</option>
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead><tr><th>SKU</th><th>Descripción</th><th>Ubicación</th><th>Stock</th><th class="text-right">Costo Unit.</th><th class="text-center">Estado</th><th class="text-center">Ajuste</th></tr></thead>
            <tbody>
              ${parts.map((sp) => `
                <tr>
                  <td class="num" style="font-weight:700;color:var(--primary)">${esc(sp.sku)}</td>
                  <td><strong>${esc(sp.nombre)}</strong><br><span class="kpi-sub">${esc(sp.compatibilidad)}</span></td>
                  <td class="num">${esc(sp.ubicacion)}</td>
                  <td class="num"><strong>${sp.stockActual} ${esc(sp.unidadMedida)}</strong> <span class="kpi-sub">(Mín: ${sp.stockMinimo})</span></td>
                  <td class="text-right num">${mxn(sp.costoUnitario)}</td>
                  <td class="text-center"><span class="badge ${sp.estado === 'Stock Crítico' ? 'badge-error' : sp.estado === 'Reorden' ? 'badge-warn' : 'badge-primary'}">${esc(sp.estado)}</span></td>
                  <td class="text-center"><button type="button" class="btn btn-soft adj-stock-btn" data-sku="${esc(sp.sku)}" style="padding:5px 10px;font-size:11.5px">Ajustar</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('btn-new-po').onclick = openQuickCreateModal;
    document.getElementById('btn-export-kardex').onclick = () => {
      downloadCsv('rutafacil_kardex.csv', ['SKU', 'Descripción', 'Categoría', 'Stock', 'Mínimo', 'Costo'], parts.map((p) => [p.sku, p.nombre, p.categoria, p.stockActual, p.stockMinimo, p.costoUnitario]));
      showToast('Kardex exportado en CSV.');
    };
    document.getElementById('btn-reorder-oil').onclick = () => dispatchAction('create_po', { proveedor: 'Distribuidora Gulf Veracruz', descripcion: '4 Tambores Aceite 15W-40', monto: 64800, skuRelacionado: 'SKU-OIL-15W40', cantidad: 4 }, 'Orden de Compra de aceite generada.');
    document.getElementById('btn-reorder-brk').onclick = () => dispatchAction('create_po', { proveedor: 'Refacciones Diesel Tuxpan', descripcion: '8 Juegos Balatas Meritor', monto: 19600, skuRelacionado: 'SKU-BRK-992', cantidad: 8 }, 'Orden de Compra de balatas generada.');
    document.querySelectorAll('.confirm-po-btn').forEach((b) => {
      b.onclick = () => dispatchAction('confirm_po', { id: b.getAttribute('data-id') }, 'Entrada confirmada en almacén.');
    });
    document.getElementById('inv-search').oninput = (e) => { state.invSearch = e.target.value; render(); };
    document.getElementById('inv-cat').onchange = (e) => { state.invCat = e.target.value; render(); };
    document.getElementById('inv-status').onchange = (e) => { state.invStatus = e.target.value; render(); };
    document.querySelectorAll('.adj-stock-btn').forEach((b) => {
      b.onclick = () => {
        const sku = b.getAttribute('data-sku');
        openModal(`Ajuste de Stock · ${sku}`, 'Registra entrada o salida en Kardex', `
          <form id="adj-form" style="display:flex;flex-direction:column;gap:12px">
            <div class="form-group"><label>Cantidad (+/-)</label><input name="delta" type="number" required value="5" class="input-field num"/></div>
            <div class="form-group"><label>Motivo</label><input name="motivo" required value="Entrada manual de almacén" class="input-field"/></div>
            <button type="submit" class="btn btn-primary">Aplicar Ajuste</button>
          </form>
        `, () => {
          document.getElementById('adj-form').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            closeModal();
            dispatchAction('adjust_stock', { sku, delta: Number(fd.get('delta')), motivo: fd.get('motivo') }, `Stock actualizado para ${sku}.`);
          };
        });
      };
    });
  }

  function renderMantenimiento(vp) {
    const s = state.store;
    const bays = s.workshopBays.filter((b) => b.taller === state.taller);
    const orders = s.workOrders.filter((w) => state.workOrderFilter === 'all' || w.tipo === state.workOrderFilter);

    vp.innerHTML = `
      <div class="page-header">
        <div>
          <div class="breadcrumbs"><span>ERP RutaFácil</span><span>›</span><span>Operaciones</span><span>›</span><span class="current">Mantenimiento de Flota</span></div>
          <h1 class="page-title">Control de Mantenimiento Preventivo y Correctivo de Flota</h1>
        </div>
        <div class="toolbar-actions">
          <div class="select-pill">
            <select id="taller-sel">
              <option value="central" ${state.taller === 'central' ? 'selected' : ''}>Taller Central C. Juárez</option>
              <option value="barra" ${state.taller === 'barra' ? 'selected' : ''}>Base Barra Norte</option>
            </select>
          </div>
          <button type="button" id="btn-new-wo" class="btn btn-primary">+ Nueva Orden de Taller</button>
        </div>
      </div>

      <section class="kpi-grid">
        <article class="card"><span class="kpi-label">Disponibilidad Flota</span><div class="kpi-value">92.3%</div><span class="badge badge-primary">+2.1% vs sem. anterior</span></article>
        <article class="card"><span class="kpi-label">Órdenes Activas</span><div class="kpi-value">${s.workOrders.filter((w) => w.estado !== 'Terminado').length}</div><span class="badge badge-error">2 unidades &gt; 48 hrs</span></article>
        <article class="card"><span class="kpi-label">Costo Promedio / Unidad</span><div class="kpi-value">$12,450.00</div><span class="badge badge-success">-4.5% ahorro</span></article>
        <article class="card"><span class="kpi-label">Cumplimiento Preventivo</span><div class="kpi-value">88.5%</div><span class="kpi-sub">Meta ≥ 90%</span></article>
      </section>

      <section class="split-grid">
        <article class="card">
          <div class="kpi-head">
            <div><h2 style="font-size:17px">Estado de Fosas y Bahías de Servicio</h2><p class="kpi-sub">${state.taller === 'barra' ? 'Base Barra Norte · 2 bahías' : 'Taller Central C. Juárez · 4 bahías'}</p></div>
            <span class="badge badge-neutral">${bays.filter((b) => b.estado !== 'Disponible').length} Ocupadas / ${bays.filter((b) => b.estado === 'Disponible').length} Disponible</span>
          </div>
          <div class="sub-grid-2">
            ${bays.map((b) => `
              <div class="sub-box" style="display:flex;flex-direction:column;gap:8px">
                <div class="kpi-head"><strong>${esc(b.nombre)}</strong><span class="badge ${b.estado === 'Crítico' ? 'badge-error' : b.estado === 'Disponible' ? 'badge-info' : 'badge-primary'}">${esc(b.estado)}</span></div>
                ${b.estado === 'Disponible'
                  ? `<div class="kpi-sub">Sin unidad asignada · Lista para ingreso</div><button type="button" class="btn btn-secondary assign-bay-btn" data-id="${esc(b.id)}">+ Asignar Unidad</button>`
                  : `<div><strong>${esc(b.unidad)}</strong><div class="kpi-sub">${esc(b.servicio)} · ${esc(b.mecanico)}</div></div><div class="progress-track"><div class="progress-fill" style="width:${b.progreso}%;background:${b.estado === 'Crítico' ? 'var(--error)' : 'var(--primary-container)'}"></div></div>`}
              </div>
            `).join('')}
          </div>
        </article>

        <article class="card">
          <h2 style="font-size:17px">Alertas de Kilometraje y Vencimientos</h2>
          <div class="sub-box" style="background:rgba(255,218,214,0.55)"><strong>Unidad U-09</strong> <span class="badge badge-error">Vencido</span><p class="kpi-sub" style="margin-top:4px">Excedió 420 km de servicio preventivo (15,000 km).</p></div>
          <div class="sub-box"><strong>Unidad U-34</strong> <span class="badge badge-primary">Próximo</span><p class="kpi-sub" style="margin-top:4px">Revisión de balatas y tambores en 300 km.</p></div>
          <div class="sub-box"><strong>Unidad U-18</strong> <span class="badge badge-info">Normativo</span><p class="kpi-sub" style="margin-top:4px">Verificación vehicular vence en 5 días.</p></div>
        </article>
      </section>

      <section class="card">
        <div class="filter-bar">
          <h2 style="font-size:17px">Órdenes de Trabajo y Bitácora de Taller</h2>
          <div class="tabs-segmented">
            <button type="button" class="tab-btn wo-tab ${state.workOrderFilter === 'all' ? 'active' : ''}" data-f="all">Todas</button>
            <button type="button" class="tab-btn wo-tab ${state.workOrderFilter === 'Preventivo' ? 'active' : ''}" data-f="Preventivo">Preventivo</button>
            <button type="button" class="tab-btn wo-tab ${state.workOrderFilter === 'Correctivo' ? 'active' : ''}" data-f="Correctivo">Correctivo</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead><tr><th>Folio</th><th>Unidad</th><th>Tipo</th><th>Descripción</th><th>Mecánico</th><th class="text-right">Costo Est.</th><th class="text-center">Estado</th><th class="text-right">Acción</th></tr></thead>
            <tbody>
              ${orders.map((wo) => `
                <tr>
                  <td class="num" style="font-weight:700;color:var(--primary)">${esc(wo.folio)}</td>
                  <td><strong>${esc(wo.unidad)}</strong><br><span class="kpi-sub">${esc(wo.modelo)}</span></td>
                  <td><span class="badge ${wo.tipo === 'Preventivo' ? 'badge-primary' : 'badge-neutral'}">${esc(wo.tipo)}</span></td>
                  <td>${esc(wo.descripcion)}</td>
                  <td>${esc(wo.mecanico)}</td>
                  <td class="text-right num">${mxn(wo.costoEstimado)}</td>
                  <td class="text-center"><span class="badge ${wo.estado === 'Crítico' ? 'badge-error' : wo.estado === 'Terminado' ? 'badge-success' : 'badge-primary'}">${esc(wo.estado)}</span></td>
                  <td class="text-right">${wo.estado !== 'Terminado' ? `<button type="button" class="btn btn-soft adv-wo-btn" data-id="${esc(wo.id)}" style="padding:5px 10px;font-size:11px">Avanzar</button>` : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('taller-sel').onchange = (e) => { state.taller = e.target.value; render(); };
    document.getElementById('btn-new-wo').onclick = openQuickCreateModal;
    document.querySelectorAll('.wo-tab').forEach((b) => { b.onclick = () => { state.workOrderFilter = b.getAttribute('data-f'); render(); }; });
    document.querySelectorAll('.adv-wo-btn').forEach((b) => {
      b.onclick = () => dispatchAction('advance_workorder', { id: b.getAttribute('data-id') }, 'Estado de orden actualizado.');
    });
    document.querySelectorAll('.assign-bay-btn').forEach((b) => {
      b.onclick = () => {
        const bayId = b.getAttribute('data-id');
        openModal('Asignar Unidad a Bahía', 'Ingreso inmediato a foso de taller', `
          <form id="bay-form" style="display:flex;flex-direction:column;gap:12px">
            <div class="form-group"><label>Unidad</label><input name="unidad" required value="U-18" class="input-field num"/></div>
            <div class="form-group"><label>Servicio</label><input name="servicio" required value="Afinación Preventiva" class="input-field"/></div>
            <div class="form-group"><label>Mecánico</label><select name="mecanico" class="select-field"><option>Carlos Ruiz</option><option>Luis Hernández</option><option>Miguel Ángel Soto</option></select></div>
            <button type="submit" class="btn btn-primary">Confirmar Ingreso</button>
          </form>
        `, () => {
          document.getElementById('bay-form').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            closeModal();
            dispatchAction('assign_bay', { bayId, ...Object.fromEntries(fd.entries()) }, 'Unidad ingresada a bahía.');
          };
        });
      };
    });
  }

  function renderRrhh(vp) {
    const s = state.store;
    const q = state.hrSearch.toLowerCase().trim();
    const emps = s.employees.filter((e) => {
      const mq = !q || `${e.empId} ${e.nombre} ${e.base}`.toLowerCase().includes(q);
      const ms = state.hrStatus === 'todos' || e.estado === state.hrStatus;
      return mq && ms;
    });

    vp.innerHTML = `
      <div class="page-header">
        <div>
          <div class="breadcrumbs"><span>ERP RutaFácil</span><span>›</span><span>Administración</span><span>›</span><span class="current">Recursos Humanos y Nómina</span></div>
          <h1 class="page-title">Gestión de Personal, Roles de Turno y Nómina</h1>
          <p class="page-subtitle">Control operativo de operadores, mecánicos y prenómina quincenal para Concesión Tuxpan.</p>
        </div>
        <div class="toolbar-actions">
          <button type="button" id="btn-stamp-cfdi" class="btn btn-secondary">Timbrar Recibos CFDI</button>
          <button type="button" id="btn-new-emp" class="btn btn-primary">+ Registrar Empleado / Incidencia</button>
        </div>
      </div>

      <section class="kpi-grid">
        <article class="card"><span class="kpi-label">Plantilla Activa</span><div class="kpi-value">${135 + s.employees.length}</div><span class="badge badge-primary">97.8% cobertura</span></article>
        <article class="card"><span class="kpi-label">Nómina Quincenal</span><div class="kpi-value">$418,200.00</div><span class="badge badge-success">+2.4% vs anterior</span></article>
        <article class="card"><span class="kpi-label">Incidencias Activas</span><div class="kpi-value">${s.employees.filter((e) => e.estado === 'Incapacidad').length + 2}</div><span class="badge badge-primary">Sin rutas descubiertas</span></article>
        <article class="card"><span class="kpi-label">Licencias por Vencer</span><div class="kpi-value" style="color:var(--error)">5</div><span class="badge badge-error">Próximos 30 días</span></article>
      </section>

      <section class="split-grid">
        <article class="card">
          <h2 style="font-size:17px">Distribución de Turnos y Roles por Base</h2>
          ${SHIFTS.map((sh) => `
            <div class="sub-box" style="display:flex;flex-direction:column;gap:8px">
              <div class="kpi-head"><strong>${esc(sh.base)}</strong><span class="num" style="font-size:12px">${sh.total} colab. (${sh.cob}% cob.)</span></div>
              <div class="sub-grid-2">
                <div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Matutino</span><span class="num">${sh.matA}/${sh.matM}</span></div><div class="progress-track"><div class="progress-fill" style="width:${Math.round((sh.matA / sh.matM) * 100)}%"></div></div></div>
                <div><div style="display:flex;justify-content:space-between;font-size:11.5px"><span>Vespertino</span><span class="num">${sh.vesA}/${sh.vesM}</span></div><div class="progress-track"><div class="progress-fill" style="width:${Math.round((sh.vesA / sh.vesM) * 100)}%;background:var(--tertiary-fixed-dim)"></div></div></div>
              </div>
            </div>
          `).join('')}
        </article>
        <article class="card">
          <h2 style="font-size:17px">Control de Cumplimiento y Documentación</h2>
          <div class="sub-box" style="background:var(--error-container);color:var(--on-error-container)"><strong>Licencia Federal Tipo A por vencer - Ignacio Mendoza</strong><div class="kpi-sub" style="color:inherit;margin-top:4px">Vence 06 Jun 2025 · Ruta R-01 Terminal C. Juárez.</div></div>
          <div class="sub-box"><strong>Examen toxicológico semestral pendiente - 3 operadores</strong><div class="kpi-sub" style="margin-top:4px">Cita Clínica Tuxpan · 28 de Mayo 08:00 hrs.</div></div>
          <div class="sub-box" style="background:var(--primary-fixed);color:var(--on-primary-fixed)"><strong>Timbrado Nómina SAT 100% listo</strong><div class="kpi-sub" style="color:inherit;margin-top:4px">CSD vigente y RFC/CURP validados.</div></div>
        </article>
      </section>

      <section class="card">
        <div class="filter-bar">
          <h2 style="font-size:17px">Directorio de Personal y Prenómina Quincenal</h2>
          <div class="filter-controls">
            <input type="text" id="hr-search" class="input-field" value="${esc(state.hrSearch)}" placeholder="Filtrar nombre, ID o base..." />
            <select id="hr-status" class="select-field">
              <option value="todos">Todos los estados</option>
              <option value="Timbrado" ${state.hrStatus === 'Timbrado' ? 'selected' : ''}>Timbrado</option>
              <option value="Pendiente" ${state.hrStatus === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="Incapacidad" ${state.hrStatus === 'Incapacidad' ? 'selected' : ''}>Incapacidad</option>
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead><tr><th>ID</th><th>Nombre</th><th>Puesto / Base</th><th>Turno</th><th class="text-right">Días</th><th class="text-right">Percepciones</th><th class="text-right">Deducciones</th><th class="text-right">Neto a Pagar</th><th class="text-center">Estado</th></tr></thead>
            <tbody>
              ${emps.map((e) => `
                <tr>
                  <td class="num" style="font-weight:700;color:var(--primary)">${esc(e.empId)}</td>
                  <td><strong>${esc(e.nombre)}</strong></td>
                  <td>${esc(e.puesto)} · ${esc(e.base)}</td>
                  <td>${esc(e.turno)}</td>
                  <td class="text-right num">${e.diasLaborados}</td>
                  <td class="text-right num">${mxn(e.percepciones)}</td>
                  <td class="text-right num">${mxn(e.deducciones)}</td>
                  <td class="text-right num" style="font-weight:700">${mxn(e.netoPagar)}</td>
                  <td class="text-center"><span class="badge ${e.estado === 'Timbrado' ? 'badge-primary' : e.estado === 'Pendiente' ? 'badge-neutral' : 'badge-error'}">${esc(e.estado)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('btn-stamp-cfdi').onclick = () => dispatchAction('stamp_payroll', {}, 'Recibos CFDI 4.0 timbrados correctamente.');
    document.getElementById('btn-new-emp').onclick = openQuickCreateModal;
    document.getElementById('hr-search').oninput = (e) => { state.hrSearch = e.target.value; render(); };
    document.getElementById('hr-status').onchange = (e) => { state.hrStatus = e.target.value; render(); };
  }

  function renderConfiguracion(vp) {
    const s = state.store;
    const logs = s.auditLogs.filter((l) => state.auditFilter === 'ALL' || l.resultado === state.auditFilter);

    vp.innerHTML = `
      <div class="page-header">
        <div>
          <div class="breadcrumbs"><span>ERP RutaFácil</span><span>›</span><span>Sistema</span><span>›</span><span class="current">Configuración &amp; Auditoría</span></div>
          <h1 class="page-title">Administración del Sistema, Seguridad y Bitácora de Auditoría</h1>
        </div>
        <div class="toolbar-actions">
          <button type="button" id="btn-export-audit" class="btn btn-secondary">Exportar Log Auditoría (CSV)</button>
          <button type="button" id="btn-save-cfg" class="btn btn-primary">Guardar Cambios</button>
        </div>
      </div>

      <section class="kpi-grid">
        <article class="card"><span class="kpi-label">Integraciones</span><div class="kpi-value">100% <span style="font-size:13px;color:var(--primary)">Activas</span></div><span class="kpi-sub">SAT CFDI 4.0 · GPS · RFID</span></article>
        <article class="card"><span class="kpi-label">Usuarios ERP</span><div class="kpi-value">18</div><span class="kpi-sub">3 Directivos · 5 Contadores · 10 Jefes</span></article>
        <article class="card"><span class="kpi-label">Eventos Auditados</span><div class="kpi-value">${137 + s.auditLogs.length}</div><span class="badge badge-primary">Registro criptográfico</span></article>
        <article class="card"><span class="kpi-label">Último Respaldo</span><div class="kpi-value">Hoy, 04:00</div><span class="badge badge-success">Cifrado AES-256</span></article>
      </section>

      <section class="split-grid">
        <article class="card">
          <h2 style="font-size:17px">Parámetros de Concesión y Reglas Fiscales</h2>
          <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center">
            <div><strong>Concesión Municipal Tuxpan</strong><div class="kpi-sub">Registro Oficial: #TXP-048 · Transporte Urbano</div></div>
            <span class="badge badge-primary">Vigente</span>
          </div>
          <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center">
            <div><strong>Certificados Sellos Digitales SAT (CSD)</strong><div class="kpi-sub">Serie: 00001000000509842110 · Vigencia Dic 2026</div></div>
            <span class="badge badge-success">Activo</span>
          </div>
          <div class="sub-grid-2">
            <div class="sub-box"><label style="font-size:11px;font-weight:700;display:block;margin-bottom:6px">Stock Mínimo Refacciones</label><input id="cfg-stock" type="number" class="input-field num" value="${s.stockMinThreshold}" style="width:100%"/></div>
            <div class="sub-box"><label style="font-size:11px;font-weight:700;display:block;margin-bottom:6px">Kilometraje Preventivo</label><input id="cfg-km" type="number" step="500" class="input-field num" value="${s.kmPreventiveThreshold}" style="width:100%"/></div>
          </div>
        </article>

        <article class="card">
          <h2 style="font-size:17px">Roles y Permisos de Acceso (RBAC)</h2>
          ${s.roles.map((r) => `
            <div class="sub-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div><strong>${esc(r.nombre)}</strong><div class="kpi-sub">${esc(r.descripcion)}</div></div>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="badge badge-neutral num">${r.usuariosCount}</span>
                <button type="button" class="btn btn-secondary edit-role-btn" data-id="${esc(r.id)}" style="padding:5px 10px;font-size:11px">Editar</button>
              </div>
            </div>
          `).join('')}
        </article>
      </section>

      <section class="card">
        <div class="filter-bar">
          <h2 style="font-size:17px">Bitácora Inmutable de Auditoría y Seguridad</h2>
          <select id="audit-filter" class="select-field">
            <option value="ALL">Todos los resultados</option>
            <option value="Exitoso" ${state.auditFilter === 'Exitoso' ? 'selected' : ''}>Exitoso</option>
            <option value="Advertencia" ${state.auditFilter === 'Advertencia' ? 'selected' : ''}>Advertencia</option>
            <option value="Bloqueado" ${state.auditFilter === 'Bloqueado' ? 'selected' : ''}>Bloqueado</option>
          </select>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead><tr><th>Timestamp</th><th>Usuario</th><th>Rol</th><th>Módulo</th><th>Acción</th><th>IP</th><th class="text-center">Resultado</th></tr></thead>
            <tbody>
              ${logs.map((l) => `
                <tr>
                  <td class="num">${esc(l.timestamp)}</td>
                  <td><strong>${esc(l.usuario)}</strong></td>
                  <td>${esc(l.rol)}</td>
                  <td>${esc(l.modulo)}</td>
                  <td>${esc(l.accion)} <strong class="num" style="color:var(--primary)">${esc(l.referencia || '')}</strong></td>
                  <td class="num">${esc(l.ip)}</td>
                  <td class="text-center"><span class="badge ${l.resultado === 'Exitoso' ? 'badge-primary' : l.resultado === 'Advertencia' ? 'badge-neutral' : 'badge-error'}">${esc(l.resultado)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    document.getElementById('btn-export-audit').onclick = () => {
      downloadCsv('rutafacil_auditoria.csv', ['Timestamp', 'Usuario', 'Rol', 'Módulo', 'Acción', 'IP', 'Resultado'], logs.map((l) => [l.timestamp, l.usuario, l.rol, l.modulo, l.accion, l.ip, l.resultado]));
      showToast('Bitácora de auditoría descargada en CSV.');
    };
    document.getElementById('btn-save-cfg').onclick = () => {
      dispatchAction('save_thresholds', {
        stockMinThreshold: Number(document.getElementById('cfg-stock').value),
        kmPreventiveThreshold: Number(document.getElementById('cfg-km').value),
      }, 'Parámetros guardados correctamente.');
    };
    document.getElementById('audit-filter').onchange = (e) => { state.auditFilter = e.target.value; render(); };
    document.querySelectorAll('.edit-role-btn').forEach((b) => {
      b.onclick = () => {
        const role = s.roles.find((r) => r.id === b.getAttribute('data-id'));
        if (!role) return;
        const keys = ['operaciones', 'finanzas', 'inventario', 'mantenimiento', 'nomina', 'auditoria'];
        openModal(`Permisos RBAC · ${role.nombre}`, role.descripcion, `
          <form id="role-form" style="display:flex;flex-direction:column;gap:8px">
            ${keys.map((k) => `<label class="sub-box" style="display:flex;justify-content:space-between;cursor:pointer"><span style="text-transform:capitalize;font-weight:600">${k}</span><input type="checkbox" name="${k}" ${role.permisos[k] ? 'checked' : ''}/></label>`).join('')}
            <button type="submit" class="btn btn-primary" style="margin-top:6px">Guardar Permisos</button>
          </form>
        `, () => {
          document.getElementById('role-form').onsubmit = (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const permisos = {};
            keys.forEach((k) => { permisos[k] = fd.has(k); });
            closeModal();
            dispatchAction('update_role', { roleId: role.id, permisos }, `Permisos actualizados para ${role.nombre}.`);
          };
        });
      };
    });
  }

  function render() {
    if (!state.store) return;
    updateHeaderMetrics();

    document.querySelectorAll('#sidebar-nav .nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-module') === state.activeModule);
    });

    const vp = document.getElementById('app-viewport');
    if (state.activeModule === 'resumen-ejecutivo') renderResumen(vp);
    else if (state.activeModule === 'finanzas-y-contabilidad') renderFinanzas(vp);
    else if (state.activeModule === 'inventario-y-refacciones') renderInventario(vp);
    else if (state.activeModule === 'mantenimiento-de-flota') renderMantenimiento(vp);
    else if (state.activeModule === 'recursos-humanos-y-nomina') renderRrhh(vp);
    else if (state.activeModule === 'configuracion-y-auditoria') renderConfiguracion(vp);
  }

  async function init() {
    await loadInitialStore();

    document.querySelectorAll('#sidebar-nav .nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeModule = btn.getAttribute('data-module');
        document.getElementById('sidebar').classList.remove('open');
        render();
      });
    });

    document.getElementById('open-mobile-menu').onclick = () => document.getElementById('sidebar').classList.add('open');
    document.getElementById('close-mobile-menu').onclick = () => document.getElementById('sidebar').classList.remove('open');
    document.getElementById('terminal-select').onchange = (e) => {
      state.selectedTerminal = e.target.value;
      showToast('Terminal activa: ' + state.selectedTerminal);
      render();
    };
    document.getElementById('global-search').oninput = (e) => {
      state.globalSearch = e.target.value;
      render();
    };
    document.getElementById('fleet-chip-btn').onclick = () => {
      state.activeModule = 'mantenimiento-de-flota';
      render();
    };
    document.getElementById('btn-quick-create').onclick = openQuickCreateModal;

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('global-search').focus();
      }
      if (e.key === 'Escape') closeModal();
    });

    render();
  }

  init();
})();
