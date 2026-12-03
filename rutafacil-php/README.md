# RutaFácil ERP — Versión HTML, CSS, JavaScript y PHP

Versión ligera e independiente de **RutaFácil ERP** (Concesión Tuxpan, Veracruz) construida únicamente con **HTML5, CSS3, JavaScript Vanilla y PHP 8+**, sin Node.js, npm ni pasos de compilación.

## Estructura de la carpeta

```text
rutafacil-php/
├── index.php                  # Entrada principal con backend PHP y persistencia en JSON
├── index.html                 # Entrada estática compatible con GitHub Pages (localStorage)
├── api/
│   └── erp.php                # API REST en PHP (GET estado / POST acciones y auditoría)
├── data/
│   └── erp_store.json         # Base de datos local en JSON (lectura/escritura con LOCK_EX)
└── assets/
    ├── css/styles.css         # Estilos puros sin frameworks externos
    ├── js/app.js              # Lógica completa de los 6 módulos ERP
    └── images/                # Logotipo y avatar de usuario
```

## Subir a GitHub

Copia el contenido de `rutafacil-php/` a tu repositorio y súbelo con Git:

```bash
git init
git add .
git commit -m "Subir RutaFácil ERP en HTML, CSS, JS y PHP"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/rutafacil-erp.git
git push -u origin main
```

## Cómo ejecutarlo

### Opción 1: Servidor PHP local o hosting tradicional (XAMPP, Laragon, Hostinger, cPanel)
1. Coloca esta carpeta dentro de `htdocs/` (XAMPP) o `www/` (Laragon), o ejecuta el servidor embebido de PHP:
   ```bash
   php -S localhost:8000
   ```
2. Abre `http://localhost:8000/index.php`.
3. Asegúrate de que `data/erp_store.json` tenga permisos de escritura para el servidor web. Todas las acciones (aprobar movimientos, confirmar órdenes de compra, asignar bahías, timbrar nómina, editar roles RBAC y registrar auditoría) se guardarán automáticamente vía `api/erp.php`.

### Opción 2: GitHub Pages (sin PHP)
Si activas **GitHub Pages** apuntando a la raíz de esta carpeta, se abrirá `index.html` automáticamente y la aplicación funcionará con los mismos datos iniciales (`data/erp_store.json`) guardando los cambios en `localStorage`.
