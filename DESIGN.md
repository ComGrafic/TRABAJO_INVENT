# DESIGN.md · OCTA Control Patrimonial

Sistema de diseño extraído de las pantallas maestras en `/design/*.html` y aplicado en la interfaz funcional React + Tailwind CSS v4 (`src/index.css`, `src/components/`, `src/views/`).

---

## 1. Identidad Visual y Principios

- **Marca:** OCTA · Control Patrimonial
- **Símbolo:** Octágono institucional azul marino (`#1A365D`) con anillo interior claro (`#D6E3FF`) y núcleo naranja de precisión (`#EA580C`).
- **Tono estético:** Precisión institucional, jerarquía tonal limpia tipo Material 3, alta legibilidad en listados tabulares y contraste estricto entre acciones administrativas primarias, alertas de inventario y datos técnicos monoespaciados.
- **Modo principal:** Claro (`light-surface`), con soporte de tokens semánticos oscuros definidos para contraste y módulos especiales (como visor de cámara/escáner).

---

## 2. Paleta de Color y Tokens Semánticos

### 2.1 Marca y Acentos
| Token | Hex | Uso principal |
|---|---|---|
| `--color-brand-blue` | `#1A365D` | Color institucional, encabezados de acta, logo, énfasis primario |
| `--color-alert-orange` | `#EA580C` | Alertas de stock bajo, indicadores de notificación y núcleo del emblema |

### 2.2 Superficies y Texto (Modo Claro)
| Token | Hex | Uso |
|---|---|---|
| `--color-light-primary` | `#1A365D` | Botones primarios, tab activo, enlaces destacados |
| `--color-light-on-primary` | `#FFFFFF` | Texto e íconos sobre botones primarios |
| `--color-light-primary-container` | `#D6E3FF` | Fondo de ítem activo en sidebar y chips seleccionados |
| `--color-light-on-primary-container` | `#001B3C` | Texto sobre contenedor primario |
| `--color-light-secondary` | `#A73A00` | Acciones secundarias de advertencia / mantenimiento |
| `--color-light-on-secondary` | `#FFFFFF` | Texto sobre secundario |
| `--color-light-secondary-container` | `#FFEDE7` | Contenedor de aviso secundario |
| `--color-light-on-secondary-container` | `#5A1C00` | Texto sobre contenedor secundario |
| `--color-light-tertiary` | `#455F88` | Acento auxiliar para filtros y etiquetas |
| `--color-light-on-tertiary` | `#FFFFFF` | Texto sobre terciario |
| `--color-light-tertiary-container` | `#ECF1FF` | Contenedor informativo suave |
| `--color-light-on-tertiary-container` | `#133057` | Texto sobre contenedor terciario |
| `--color-light-error` | `#BA1A1A` | Estados de baja, errores de validación, cerrar sesión hover |
| `--color-light-on-error` | `#FFFFFF` | Texto sobre error |
| `--color-light-error-container` | `#FFDAD6` | Badge *Dado de baja*, banners de error |
| `--color-light-on-error-container` | `#93000A` | Texto sobre contenedor de error |
| `--color-light-background` | `#F4F3F7` | Fondo base del viewport |
| `--color-light-surface` | `#F4F3F7` | Lienzo principal de la aplicación |
| `--color-light-surface-container-lowest` | `#FFFFFF` | Tarjetas principales, sidebar, tablas y modales |
| `--color-light-surface-container-low` | `#FAF9FD` | Entradas de formulario, botones secundarios, filas alternas |
| `--color-light-surface-container` | `#EFEDF1` | Contenedores agrupados y barras de búsqueda |
| `--color-light-surface-container-high` | `#E9E7EB` | Superficies elevadas de interacción |
| `--color-light-surface-container-highest` | `#E3E2E6` | Divisores de fondo y placeholders |
| `--color-light-surface-dim` | `#DAD9DD` | Fondos atenuados / deshabilitados |
| `--color-light-surface-bright` | `#FFFFFF` | Superficie resaltada |
| `--color-light-on-surface` | `#1A1C1E` | Texto principal |
| `--color-light-surface-variant` | `#E0E2EC` | Contenedores neutros |
| `--color-light-on-surface-variant` | `#43474E` | Texto secundario, subtítulos, etiquetas de campo |
| `--color-light-outline` | `#74777F` | Bordes de inputs enfocados e íconos sutiles |
| `--color-light-outline-variant` | `#C4C6CF` | Bordes de tarjetas (`border-light-outline-variant/40` o `/50`) |
| `--color-light-inverse-surface` | `#2F3033` | Tooltips / barras oscuras |
| `--color-light-inverse-on-surface` | `#F1F0F4` | Texto sobre superficie inversa |
| `--color-light-inverse-primary` | `#ADC7F7` | Primario sobre superficie oscura |

### 2.3 Estados Semánticos (Badges e Indicadores)
| Estado | Token Base | Contenedor | Texto | Uso en sistema |
|---|---|---|---|---|
| **Éxito / Disponible / Ingreso** | `--color-success` (`#15803D`) | `--color-success-container` (`#DCFCE7`) | `--color-on-success-container` (`#14532D`) | Bien disponible, ingreso aprobado, exportación Excel |
| **Información / Asignado** | `--color-info` (`#1D4ED8`) | `--color-info-container` (`#DBEAFE`) | `--color-on-info-container` (`#1E3A8A`) | Bien asignado a oficina/responsable |
| **Advertencia / Mantenimiento** | `--color-warning` (`#C2410C`) | `--color-warning-container` (`#FFEDD5`) | `--color-on-warning-container` (`#7C2D12`) | Mantenimiento, stock bajo, egreso |
| **Neutro / Referencia** | `--color-neutral-badge` (`#475569`) | `--color-neutral-badge-container` (`#E2E8F0`) | `--color-on-neutral-badge-container` (`#1E293B`) | Etiquetas neutras o filtros |

### 2.4 Modo Oscuro (Tokens de referencia)
- `--color-dark-primary`: `#ADC7F7` · `--color-dark-on-primary`: `#133057`
- `--color-dark-primary-container`: `#1A365D` · `--color-dark-on-primary-container`: `#D6E3FF`
- `--color-dark-surface`: `#121316` · `--color-dark-on-surface`: `#E3E2E6`

---

## 3. Tipografía

### 3.1 Familias Tipográficas (Google Fonts)
- **Display / Headlines / Titles (`--font-display`, `--font-headline`, `--font-title`):** `"Red Hat Text", sans-serif` (pesos `600`, `700`)
- **Cuerpo y Etiquetas (`--font-body`, `--font-label`):** `"Instrument Sans", sans-serif` (pesos `400`, `500`, `600`, `700`)
- **Códigos y Cifras Técnicas (`--font-mono`):** `"Red Hat Mono", monospace` (pesos `500`, `600`)

### 3.2 Escala Tipográfica
| Clase utilitaria | Tamaño | Alto de línea | Tracking | Peso | Uso |
|---|---|---|---|---|---|
| `.text-display-lg` | `36px` | `42px` | `-0.5px` | `700` | Cifras KPI hero en escritorio |
| `.text-display-lg-mobile` | `28px` | `34px` | `-0.25px` | `700` | Cifras KPI hero en móvil |
| `.text-headline-lg` | `24px` | `30px` | `-0.25px` | `700` | Títulos principales de pantalla |
| `.text-headline-md` | `20px` | `26px` | `-0.15px` | `600` | Encabezados de sección / modal |
| `.text-title-md` | `16px` | `22px` | `0px` | `600` | Títulos de tarjetas y bienes |
| `.text-title-sm` | `14px` | `20px` | `0px` | `600` | Subtítulos de tarjetas y cabeceras |
| `.text-body-lg` | `16px` | `24px` | `0px` | `400` | Lectura destacada / actas |
| `.text-body-md` | `14px` | `20px` | `0px` | `400` | Texto estándar y descripciones |
| `.text-body-sm` | `12px` | `16px` | `0.1px` | `400` | Metadatos, correos, fechas |
| `.text-label-lg` | `14px` | `18px` | `0.1px` | `600` | Botones primarios y acciones |
| `.text-label-md` | `12px` | `16px` | `0.2px` | `600` | Navegación, filtros, labels |
| `.text-label-sm` | `11px` | `14px` | `0.3px` | `600` | Badges, tabs móviles, microetiquetas |
| `.text-mono-md` | `13px` | `18px` | `0px` | `500` | Códigos patrimoniales (`PAT`), N° de serie, actas |
| `.text-mono-sm` | `11px` | `16px` | `0.2px` | `500` | Contadores numéricos, DNI, badges compactos |

> **Regla numérica:** Todos los conteos, totales de stock, montos y códigos usan `tabular-nums` para evitar saltos horizontales al filtrar o actualizar en tiempo real.

---

## 4. Espaciado, Radios, Elevación y Movimiento

### 4.1 Tokens de Espaciado
- `--spacing-gutter-xs`: `4px`
- `--spacing-gutter-sm`: `8px`
- `--spacing-gutter-md`: `12px`
- `--spacing-gutter-lg`: `16px`
- `--spacing-gutter-xl`: `24px`
- `--spacing-section`: `24px`
- `--spacing-page-margin`: `16px`

### 4.2 Radios de Borde (Referencia `/design/*.html`)
- `sm`: `6px` (chips pequeños, etiquetas inline)
- `DEFAULT`: `8px` (inputs, filas)
- `md`: `12px` (botones estándar, ítems de menú)
- `lg`: `16px` (tarjetas de contenido, contenedores principales)
- `xl`: `24px` (modales, hojas de diálogo)
- `full`: `9999px` (pills de estado, botones de filtro, FAB circular, avatares)

### 4.3 Transiciones y Curvas
| Clase / Token | Duración | Curva | Uso |
|---|---|---|---|
| `duration-state-change` | `120ms` | `ease-out` | Hover/active en botones, tabs, tarjetas clicables |
| `duration-surface-enter` | `220ms` | `cubic-bezier(0.2, 0, 0, 1)` | Aparición de modales, paneles y menús |
| `duration-surface-exit` | `160ms` | `cubic-bezier(0.3, 0, 1, 1)` | Cierre de superposiciones |

### 4.4 Elevación y Bordes
- La jerarquía visual se construye principalmente por **contraste tonal de superficie** (`surface` `#F4F3F7` → `surface-container-lowest` `#FFFFFF`) y bordes sutiles (`border-light-outline-variant/40`), reservando `shadow-sm` para tarjetas interactivas y `shadow-lg` para el FAB móvil y menús flotantes.

---

## 5. Iconografía

- **Librería:** `Material Symbols Outlined` (`opsz 24`, `wght 400`, `GRAD 0`).
- **Estados:**
  - Inactivo: `FILL 0`
  - Activo (tab seleccionado / navegación actual): clase `.icon-filled` (`FILL 1`)
- **Tamaño estándar:** `16px` (micro), `18px` (botones), `20px` (sidebar), `22px` (header/tabs móviles), `28px` (FAB).

---

## 6. Arquitectura de Layout y Patrones de Componentes

1. **Shell Responsivo (`src/components/AppShell.tsx`)**
   - **Escritorio (`lg:`):** Sidebar fijo izquierdo `w-64` (`256px`), `sticky top-0 h-screen`, fondo `surface-container-lowest`, borde derecho `outline-variant/50`, acceso rápido a perfil y CTA *Agregar Bien*. Área de trabajo centrada `max-w-[1200px]`.
   - **Móvil (`< lg`):** Contenedor centrado `max-w-[430px]`, barra inferior fija de 4 pestañas (`Inicio`, `Base Datos`, `Ubicar`, `Ing./Egr.`) y botón flotante circular (`FAB` `w-14 h-14`) en Dashboard para administradores.
2. **Tarjetas de Bien y Tablas (`InventoryView`, `LocationLookupView`, `MovementsView`)**
   - Miniatura `object-cover` con fallback seguro (`AssetImage`), código `PAT` y `N° de Serie` en `font-mono`, badge semántico (`StatusBadge`), oficina actual y custodio responsable.
3. **Impresión de Actas (`ActaView` + `@media print`)**
   - Oculta automáticamente barras de navegación y controles con `.print-hide` y expande `.print-sheet` en blanco puro (`#ffffff`) sin sombras ni bordes de pantalla.

---

## 7. Mapeo de Pantallas (`/design/*.html` → `/src`)

| Archivo de diseño | Vista / Módulo React | Ruta interna (`AppScreen`) |
|---|---|---|
| `Login_y_Registro_OCTA.html` | `src/views/LoginView.tsx` | `'login'` |
| `Inicio_-_Dashboard.html` | `src/views/DashboardView.tsx` | `'dashboard'` |
| `Inventario.html` | `src/views/InventoryView.tsx` | `'inventario'` |
| `Ficha_del_Bien.html` | `src/views/AssetDetailView.tsx` | `'ficha-bien'` |
| `Agregar___Editar_Bien.html` | `src/views/AddEditAssetView.tsx` | `'agregar-editar'` |
| `Escanear.html` | `src/views/ScannerView.tsx` | `'escanear'` |
| `Entrega_de_Bienes.html` | `src/views/DeliveryView.tsx` | `'entrega'` |
| `Ficha_de_Entrega___Acta.html` | `src/views/ActaView.tsx` | `'acta'` |
| `Historial_de_Entregas.html` | `src/views/HistoryView.tsx` | `'historial'` |
| `Oficinas.html` | `src/views/OfficesView.tsx` | `'oficinas'` |
| `Usuarios_Responsables.html` | `src/views/UsersView.tsx` | `'usuarios'` |
| *(Módulo ampliado)* | `src/views/MovementsView.tsx` | `'movimientos'` (Ingresos y Egresos) |
| *(Módulo ampliado)* | `src/views/LocationLookupView.tsx` | `'ubicacion'` (Ubicar Bien) |
