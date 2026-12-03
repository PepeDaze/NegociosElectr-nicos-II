<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$storePath = __DIR__ . '/../data/erp_store.json';

if (!file_exists($storePath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'No se encontró erp_store.json']);
    exit;
}

function readStore(string $path): array {
    $raw = file_get_contents($path);
    $data = json_decode($raw ?: '{}', true);
    return is_array($data) ? $data : [];
}

function writeStore(string $path, array $data): bool {
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return file_put_contents($path, $json, LOCK_EX) !== false;
}

function appendAudit(array &$store, string $modulo, string $accion, ?string $referencia = null, string $resultado = 'Exitoso'): void {
    $entry = [
        'id' => 'aud-' . time() . '-' . rand(100, 999),
        'timestamp' => date('Y-m-d H:i:s'),
        'usuario' => 'Ing. Roberto Morales',
        'rol' => 'Director General',
        'modulo' => $modulo,
        'accion' => $accion,
        'referencia' => $referencia,
        'ip' => $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1',
        'resultado' => $resultado,
    ];
    array_unshift($store['auditLogs'], $entry);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    echo json_encode(['ok' => true, 'data' => readStore($storePath)], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input') ?: '{}', true);
    if (!is_array($input) || empty($input['action'])) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Acción inválida']);
        exit;
    }

    $store = readStore($storePath);
    $action = (string)$input['action'];

    switch ($action) {
        case 'approve_movement':
            $id = (string)($input['id'] ?? '');
            foreach ($store['movements'] as &$m) {
                if ($m['id'] === $id) {
                    $m['estado'] = 'APROBADO';
                    $m['accionLabel'] = ($m['modulo'] === 'Finanzas') ? 'Póliza' : 'Factura';
                    $m['cfdiUuid'] = $m['cfdiUuid'] ?? 'A419C82B-10E4-4F99-8C22-661209AB3310';
                    appendAudit($store, 'Finanzas', 'Autorización de Movimiento', $m['folio']);
                    break;
                }
            }
            unset($m);
            break;

        case 'add_movement':
            $nextNum = 843 + max(0, count($store['movements']) - 7);
            $folio = 'MOV-2025-0' . $nextNum;
            $monto = (float)($input['monto'] ?? 0);
            $newMov = [
                'id' => 'mov-' . time(),
                'folio' => $folio,
                'fechaHora' => date('d M Y, H:i'),
                'modulo' => (string)($input['modulo'] ?? 'Finanzas'),
                'concepto' => (string)($input['concepto'] ?? 'Movimiento Operativo'),
                'referencia' => (string)($input['referencia'] ?? 'Terminal Central C. Juárez'),
                'responsable' => 'Ing. Roberto Morales',
                'monto' => $monto,
                'estado' => $monto < -25000 ? 'PENDIENTE' : 'APROBADO',
                'accionLabel' => $monto < -25000 ? 'Aprobar' : 'Póliza',
                'terminal' => (string)($input['terminal'] ?? 'Terminal Central C. Juárez'),
            ];
            array_unshift($store['movements'], $newMov);
            appendAudit($store, 'Operaciones', 'Registro de Movimiento Contable', $folio);
            break;

        case 'confirm_po':
            $poId = (string)($input['id'] ?? '');
            foreach ($store['purchaseOrders'] as &$po) {
                if ($po['id'] === $poId && $po['estado'] !== 'Recibido') {
                    $po['estado'] = 'Recibido';
                    if (!empty($po['skuRelacionado']) && !empty($po['cantidad'])) {
                        foreach ($store['spareParts'] as &$sp) {
                            if ($sp['sku'] === $po['skuRelacionado']) {
                                $sp['stockActual'] += (int)$po['cantidad'];
                                $sp['estado'] = $sp['stockActual'] < ($sp['stockMinimo'] * 0.5)
                                    ? 'Stock Crítico'
                                    : ($sp['stockActual'] <= $sp['stockMinimo'] ? 'Reorden' : 'Stock Normal');
                                $sp['ultimoMovimiento'] = date('d M Y') . ' · Entrada ' . $po['folio'];
                            }
                        }
                        unset($sp);
                    }
                    appendAudit($store, 'Inventario', 'Recepción de Orden de Compra', $po['folio']);
                    break;
                }
            }
            unset($po);
            break;

        case 'create_po':
            $nextNum = 143 + max(0, count($store['purchaseOrders']) - 3);
            $folio = 'OC-2025-0' . $nextNum;
            $newPo = [
                'id' => 'po-' . time(),
                'folio' => $folio,
                'fechaLabel' => 'Recién Generada',
                'proveedor' => (string)($input['proveedor'] ?? 'Proveedor Autorizado'),
                'descripcion' => (string)($input['descripcion'] ?? 'Requisición de refacciones'),
                'monto' => (float)($input['monto'] ?? 0),
                'skuRelacionado' => $input['skuRelacionado'] ?? null,
                'cantidad' => isset($input['cantidad']) ? (int)$input['cantidad'] : 1,
                'estado' => 'En Tránsito',
                'urgente' => true,
            ];
            array_unshift($store['purchaseOrders'], $newPo);
            appendAudit($store, 'Inventario', 'Emisión de Orden de Compra', $folio);
            break;

        case 'adjust_stock':
            $sku = (string)($input['sku'] ?? '');
            $delta = (int)($input['delta'] ?? 0);
            $motivo = (string)($input['motivo'] ?? 'Ajuste manual');
            foreach ($store['spareParts'] as &$sp) {
                if ($sp['sku'] === $sku) {
                    $sp['stockActual'] = max(0, (int)$sp['stockActual'] + $delta);
                    $sp['estado'] = $sp['stockActual'] < ($sp['stockMinimo'] * 0.5)
                        ? 'Stock Crítico'
                        : ($sp['stockActual'] <= $sp['stockMinimo'] ? 'Reorden' : 'Stock Normal');
                    $sp['ultimoMovimiento'] = date('d M Y') . ' · ' . $motivo;
                    appendAudit($store, 'Inventario', 'Ajuste de Stock (' . ($delta >= 0 ? "+$delta" : $delta) . ')', $sku);
                    break;
                }
            }
            unset($sp);
            break;

        case 'assign_bay':
            $bayId = (string)($input['bayId'] ?? '');
            foreach ($store['workshopBays'] as &$b) {
                if ($b['id'] === $bayId) {
                    $b['estado'] = 'En Servicio';
                    $b['unidad'] = (string)($input['unidad'] ?? 'U-18');
                    $b['servicio'] = (string)($input['servicio'] ?? 'Preventivo');
                    $b['mecanico'] = (string)($input['mecanico'] ?? 'Carlos Ruiz');
                    $b['progreso'] = 15;
                    appendAudit($store, 'Mantenimiento', 'Asignación a Bahía (' . $b['unidad'] . ')', strtoupper($bayId));
                    break;
                }
            }
            unset($b);
            break;

        case 'create_workorder':
            $nextNum = 413 + max(0, count($store['workOrders']) - 4);
            $folio = 'OT-2025-0' . $nextNum;
            $newWo = [
                'id' => 'wo-' . time(),
                'folio' => $folio,
                'unidad' => (string)($input['unidad'] ?? 'U-18'),
                'modelo' => (string)($input['modelo'] ?? 'Mercedes Boxer'),
                'tipo' => (string)($input['tipo'] ?? 'Preventivo'),
                'descripcion' => (string)($input['descripcion'] ?? 'Revisión programada'),
                'mecanico' => (string)($input['mecanico'] ?? 'Carlos Ruiz'),
                'costoEstimado' => (float)($input['costoEstimado'] ?? 4500),
                'estado' => 'En Proceso',
                'taller' => (string)($input['taller'] ?? 'central'),
            ];
            array_unshift($store['workOrders'], $newWo);
            appendAudit($store, 'Mantenimiento', 'Apertura Orden de Taller (' . $newWo['unidad'] . ')', $folio);
            break;

        case 'advance_workorder':
            $orderId = (string)($input['id'] ?? '');
            foreach ($store['workOrders'] as &$wo) {
                if ($wo['id'] === $orderId) {
                    $wo['estado'] = ($wo['estado'] === 'En Proceso') ? 'Terminado' : 'En Proceso';
                    appendAudit($store, 'Mantenimiento', 'Actualización Orden a "' . $wo['estado'] . '"', $wo['folio']);
                    break;
                }
            }
            unset($wo);
            break;

        case 'stamp_payroll':
            foreach ($store['employees'] as &$emp) {
                if ($emp['estado'] === 'Pendiente') {
                    $emp['estado'] = 'Timbrado';
                }
            }
            unset($emp);
            appendAudit($store, 'Nómina', 'Timbrado Masivo CFDI 4.0', 'Q10-2025');
            break;

        case 'add_employee':
            $nextNum = 172 + max(0, count($store['employees']) - 5);
            $empId = 'EMP-0' . $nextNum;
            $percep = (float)($input['percepciones'] ?? 4850);
            $deduc = round($percep * 0.132, 2);
            $newEmp = [
                'id' => 'emp-' . time(),
                'empId' => $empId,
                'nombre' => (string)($input['nombre'] ?? 'Nuevo Colaborador'),
                'puesto' => (string)($input['puesto'] ?? 'Operador Ruta R-01'),
                'base' => (string)($input['base'] ?? 'Terminal C. Juárez'),
                'turno' => (string)($input['turno'] ?? 'Matutino'),
                'diasLaborados' => ($input['estado'] ?? 'Pendiente') === 'Incapacidad' ? 10 : 15,
                'percepciones' => $percep,
                'deducciones' => $deduc,
                'netoPagar' => round($percep - $deduc, 2),
                'estado' => (string)($input['estado'] ?? 'Pendiente'),
            ];
            array_unshift($store['employees'], $newEmp);
            appendAudit($store, 'Recursos Humanos', 'Alta en Prenómina (' . $newEmp['estado'] . ')', $empId);
            break;

        case 'save_thresholds':
            $store['stockMinThreshold'] = (int)($input['stockMinThreshold'] ?? 15);
            $store['kmPreventiveThreshold'] = (int)($input['kmPreventiveThreshold'] ?? 10000);
            appendAudit($store, 'Configuración', 'Actualización Umbrales Operativos');
            break;

        case 'update_role':
            $roleId = (string)($input['roleId'] ?? '');
            $permisos = $input['permisos'] ?? [];
            foreach ($store['roles'] as &$r) {
                if ($r['id'] === $roleId && is_array($permisos)) {
                    $r['permisos'] = $permisos;
                    appendAudit($store, 'Seguridad RBAC', 'Actualización de Permisos (' . $r['nombre'] . ')', $roleId);
                    break;
                }
            }
            unset($r);
            break;

        default:
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Acción no reconocida']);
            exit;
    }

    writeStore($storePath, $store);
    echo json_encode(['ok' => true, 'data' => $store], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Método no permitido']);
