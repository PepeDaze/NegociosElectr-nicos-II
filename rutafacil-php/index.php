<?php
declare(strict_types=1);

$storeFile = __DIR__ . '/data/erp_store.json';
$initialDataJson = file_exists($storeFile) ? file_get_contents($storeFile) : '{}';
?>
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>RutaFácil ERP — Concesiones de Transporte</title>
    <meta
      name="description"
      content="Plataforma integral de operaciones, finanzas, inventario, mantenimiento de flota y nómina para concesiones de transporte urbano en Tuxpan, Veracruz."
    />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="assets/css/styles.css" />
  </head>
  <body>
    <div class="app-shell">
      <!-- Sidebar -->
      <aside id="sidebar" class="sidebar" aria-label="Navegación principal">
        <div>
          <div class="sidebar-top">
            <div class="brand-row">
              <div class="brand-lockup">
                <img src="assets/images/rutafacil_logo.jpg" alt="RutaFácil Logo" class="brand-logo" />
                <div>
                  <span class="brand-title">RutaFácil</span>
                  <span class="brand-sub">ERP Concesiones</span>
                </div>
              </div>
              <button type="button" id="close-mobile-menu" class="mobile-menu-btn" aria-label="Cerrar menú" style="color:#fff;border-color:rgba(255,255,255,0.2);">✕</button>
            </div>
            <div class="concession-pill">
              <span>Concesión Tuxpan · #TXP-048</span>
              <span class="concession-badge">Activa</span>
            </div>
          </div>

          <nav class="sidebar-nav" id="sidebar-nav">
            <button type="button" class="nav-btn active" data-module="resumen-ejecutivo">Resumen Ejecutivo</button>
            <button type="button" class="nav-btn" data-module="finanzas-y-contabilidad">Finanzas y Contabilidad</button>
            <button type="button" class="nav-btn" data-module="inventario-y-refacciones">Inventario y Refacciones</button>
            <button type="button" class="nav-btn" data-module="mantenimiento-de-flota">Mantenimiento de Flota</button>
            <button type="button" class="nav-btn" data-module="recursos-humanos-y-nomina">Recursos Humanos y Nómina</button>
            <button type="button" class="nav-btn" data-module="configuracion-y-auditoria">Configuración &amp; Auditoría</button>
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="footer-box">
            <div class="footer-row">
              <span style="color:rgba(255,255,255,0.6)">Integración Fiscal</span>
              <span style="color:#6ee7b7;font-weight:700">CFDI 4.0 Vigente</span>
            </div>
            <div class="footer-row">
              <span style="color:rgba(255,255,255,0.8)">CSD Serie</span>
              <span class="num">...842110</span>
            </div>
          </div>
          <div class="footer-row">
            <span style="color:rgba(255,255,255,0.6)">Período Fiscal</span>
            <span style="color:var(--primary-fixed);font-weight:700">Q2 2025</span>
          </div>
          <div class="footer-row">
            <span style="color:rgba(255,255,255,0.6)">Soporte Concesión</span>
            <span class="num">800-RUTA-TXP</span>
          </div>
        </div>
      </aside>

      <!-- Main Area -->
      <div class="main-wrap">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" id="open-mobile-menu" class="mobile-menu-btn" aria-label="Abrir menú">☰</button>

            <div class="terminal-picker">
              <select id="terminal-select" aria-label="Seleccionar terminal operativa">
                <option value="Terminal Central C. Juárez" selected>Terminal Central C. Juárez</option>
                <option value="Base Barra Norte">Base Barra Norte</option>
                <option value="Patio Zapote Gordo">Patio Zapote Gordo</option>
                <option value="Todas las Terminales">Todas las Terminales</option>
              </select>
              <span class="city-tag">Tuxpan, Ver.</span>
            </div>

            <div class="search-box">
              <span class="search-icon">⌕</span>
              <input
                type="text"
                id="global-search"
                placeholder="Buscar por folio, factura, SKU o unidad..."
                aria-label="Búsqueda global"
              />
              <span class="kbd-hint">Ctrl+K</span>
            </div>
          </div>

          <div class="topbar-right">
            <button type="button" id="fleet-chip-btn" class="fleet-chip" title="Ir a Mantenimiento">
              <span>Flota operativa:</span>
              <strong id="fleet-count-label" class="num">48/52</strong>
              <span id="fleet-pct-label">(92%)</span>
            </button>

            <button type="button" id="btn-quick-create" class="btn btn-primary">
              + Nuevo Movimiento / Orden
            </button>

            <div class="profile-box">
              <img src="assets/images/avatar_director.jpg" alt="Ing. Roberto Morales" class="profile-avatar" />
              <div class="profile-text">
                <div class="profile-name">Ing. Roberto Morales</div>
                <div class="profile-role">Director de Operaciones &amp; Finanzas</div>
              </div>
            </div>
          </div>
        </header>

        <main id="app-viewport" class="main-content"></main>
      </div>
    </div>

    <!-- Modal Root -->
    <div id="modal-root"></div>

    <!-- Toast -->
    <div id="erp-toast" class="toast" role="status" aria-live="polite">
      <span id="erp-toast-msg">Operación completada</span>
    </div>

    <script>
      window.__RUTAFACIL_INITIAL_DATA__ = <?= $initialDataJson ?: '{}' ?>;
      window.__RUTAFACIL_USE_PHP_API__ = true;
    </script>
    <script src="assets/js/app.js"></script>
  </body>
</html>
