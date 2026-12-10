# OCTA · Control Patrimonial

Sistema web para la gestión integral de inventario patrimonial institucional con autenticación por correo electrónico, base de datos general, control de ingresos y egresos por oficina/persona, ubicación rápida de bienes, escáner de códigos y actas de entrega con respaldo en Firebase Firestore.

---

## Módulos incluidos

- **Inicio (Dashboard):** Resumen total de bienes en tiempo real, stock por categoría, alertas de bajo stock, últimos movimientos y aprobación de cuentas operativas (Super Admin).
- **Base de Datos General:** Catálogo maestro con el total de fichas y unidades registradas, filtros por categoría/oficina/estado y exportación a Excel/CSV.
- **Ingresos y Egresos:** Registro de entradas y salidas hacia oficinas y personas responsables (nombre y DNI) con los datos completos del bien (nombre, marca, modelo, categoría, código PAT, N° de serie y cantidad).
- **Ubicar Bien:** Búsqueda de ubicación exacta por código patrimonial (`PAT`), N° de serie, marca, modelo o características técnicas, mostrando oficina actual, ubicación física, custodio e historial de movimientos.
- **Escanear, Actas de Entrega, Oficinas, Personas e Historial:** Flujo completo de asignación, actas imprimibles y directorio institucional.

---

## Acceso Super Admin y Firebase

- **Correo Super Admin:** `aresxertec@gmail.com`
- **Acceso rápido:** Haz clic en **Continuar con correo de Google** con `aresxertec@gmail.com`.
- **Acceso con contraseña:** Si deseas usar el formulario clásico de correo y contraseña:
  1. Activa el proveedor **Email/Password** en Firebase Console (`Authentication → Sign-in method`).
  2. Regístrate una vez con `aresxertec@gmail.com` en la pestaña **Registrar cuenta** y confirma el enlace de verificación enviado a tu correo.

Los datos de conexión pública de Firebase ya están incluidos en `firebase-applet-config.json` y las reglas de seguridad en `firestore.rules`.

---

## Cómo subir y ejecutar desde GitHub (paso a paso desde cero)

### Paso 1: Subir el proyecto a GitHub

1. Crea un repositorio nuevo y **vacío** en [github.com/new](https://github.com/new) (por ejemplo `octa-control-patrimonial`) **sin** marcar *Add a README* ni *.gitignore*.
2. Abre una terminal dentro de la carpeta raíz del proyecto y ejecuta:

```bash
# Si es la primera vez que usas Git en tu PC:
git config --global user.name "Tu Nombre"
git config --global user.email "aresxertec@gmail.com"

# Inicializar y subir a GitHub:
git init
git add .
git commit -m "Initial commit: OCTA Control Patrimonial"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

### Paso 2: Activar GitHub Pages para que corra directo desde GitHub

Este repositorio ya incluye el flujo automático en `.github/workflows/deploy.yml`. Solo debes activarlo una vez:

1. En tu repositorio de GitHub ve a **Settings → Pages**.
2. En **Build and deployment → Source**, selecciona **GitHub Actions**.
3. Ve a la pestaña **Actions** y espera ~1 minuto a que termine el flujo **Desplegar OCTA en GitHub Pages** (o haz clic en *Re-run* si no inició).
4. Tu aplicación quedará publicada en:
   `https://TU_USUARIO.github.io/TU_REPO/`

### Paso 3: Autorizar el dominio de GitHub en Firebase (Obligatorio para el login)

Para que el inicio de sesión con Google y correo funcione en GitHub Pages:

1. Abre Firebase Console (`https://console.firebase.google.com/project/isentropic-road-366317/authentication/settings`).
2. Ve a **Authentication → Settings → Authorized domains**.
3. Haz clic en **Add domain** y agrega tu dominio de GitHub Pages:
   `TU_USUARIO.github.io`

---

## Ejecución local en tu computadora (opcional)

Requiere Node.js 20+ instalado:

```bash
npm install --legacy-peer-deps
npm run dev
```

Luego abre `http://localhost:3000` en tu navegador.

Para compilar manualmente para producción:

```bash
npm run build
```
