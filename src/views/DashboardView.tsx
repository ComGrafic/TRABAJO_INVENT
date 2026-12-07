import React, { useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { OctaLogo } from '../components/OctaLogo';
import { usePatrimonio } from '../context/PatrimonioContext';

export const DashboardView: React.FC = () => {
  const {
    userName,
    authProfile,
    signOutUser,
    isAdmin,
    stockTotals,
    categorySummaries,
    assets,
    movements,
    admins,
    approveAdmin,
    rejectAdmin,
    navigate,
    setInventorySearch,
  } = usePatrimonio();

  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const pendingAdmins = admins.filter((a) => a.estado === 'Pendiente de aprobación');
  const lowStockAssets = assets.filter(
    (a) => a.status !== 'Dado de baja' && a.stock <= a.minStock
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInventorySearch(searchTerm);
    navigate('inventario', { category: 'Todos' });
  };

  return (
    <>
      {/* Top Header & Search */}
      <header className="bg-light-surface-container-lowest px-page-margin pt-4 pb-4 border-b border-light-outline-variant/40 lg:rounded-b-lg relative">
        <div className="lg:hidden flex justify-center mb-2">
          <OctaLogo compact />
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="min-w-0">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Control Patrimonial
            </p>
            <h1 className="font-headline text-headline-lg text-light-on-surface truncate">
              Hola, {userName}
            </h1>
            {authProfile?.email && (
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {authProfile.email} · {isAdmin ? 'Super Admin' : authProfile.cargo}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 relative shrink-0">
            <button
              type="button"
              onClick={() => void signOutUser()}
              aria-label="Cerrar sesión"
              className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant/50 font-label text-label-sm"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              <span>Salir</span>
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notificaciones"
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              {(lowStockAssets.length > 0 || (isAdmin && pendingAdmins.length > 0)) && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-alert-orange text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {lowStockAssets.length + (isAdmin ? pendingAdmins.length : 0)}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Panel de notificaciones"
                className="absolute right-0 top-12 z-40 w-72 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 shadow-lg p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-light-outline-variant/30">
                  <span className="font-title text-title-sm text-light-on-surface">
                    Alertas activas
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Cerrar
                  </button>
                </div>
                {lowStockAssets.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('ficha-bien', { assetId: a.id });
                    }}
                    className="text-left p-2 rounded-md bg-warning-container/40 hover:bg-warning-container/60 transition-colors"
                  >
                    <p className="font-label text-label-sm text-on-warning-container truncate">
                      Bajo stock: {a.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      Disponible: {a.stock} ud. · Mín: {a.minStock} uds.
                    </p>
                  </button>
                ))}
                {isAdmin && pendingAdmins.length > 0 && (
                  <div className="p-2 rounded-md bg-light-primary-container/40 text-light-primary font-body text-body-sm">
                    {pendingAdmins.length} solicitud(es) de Admin Operativo pendiente(s).
                  </div>
                )}
                {lowStockAssets.length === 0 && (!isAdmin || pendingAdmins.length === 0) && (
                  <p className="font-body text-body-sm text-light-on-surface-variant py-1">
                    Sin alertas pendientes.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Buscador principal */}
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-gutter-sm w-full bg-light-surface-container-low border border-light-outline-variant/60 rounded-md px-3.5 py-2.5 focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20"
        >
          <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Buscar bien, código patrimonial o serie"
            placeholder="Buscar bien, código PAT o serie..."
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={() => navigate('escanear')}
            aria-label="Escanear código"
            className="inline-flex items-center justify-center text-light-primary hover:opacity-80 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">qr_code_scanner</span>
          </button>
        </form>
      </header>

      <main className="px-page-margin pt-5 flex flex-col gap-section">
        {/* Accesos directos a Base de Datos General, Ingresos/Egresos y Ubicación */}
        <section aria-label="Módulos principales" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('inventario', { category: 'Todos' })}
            className="text-left bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex items-center justify-between gap-gutter-md hover:border-light-primary/60 transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-light-primary">Módulo 01</p>
              <h2 className="font-title text-title-md text-light-on-surface">
                Base de Datos General
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {stockTotals.totalRecords} bienes · {stockTotals.total.toLocaleString('en-US')} uds.
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-light-primary-container/60 text-light-primary shrink-0">
              <span className="material-symbols-outlined text-[24px]">inventory_2</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('movimientos')}
            className="text-left bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex items-center justify-between gap-gutter-md hover:border-light-primary/60 transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-success">Módulo 02</p>
              <h2 className="font-title text-title-md text-light-on-surface">
                Ingresos y Egresos
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Por oficina y persona con datos del bien
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-success-container text-on-success-container shrink-0">
              <span className="material-symbols-outlined text-[24px]">swap_horiz</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('ubicacion')}
            className="text-left bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex items-center justify-between gap-gutter-md hover:border-light-primary/60 transition-colors"
          >
            <div>
              <p className="font-label text-label-sm text-info">Módulo 03</p>
              <h2 className="font-title text-title-md text-light-on-surface">
                Ubicar Bien
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Buscar por PAT, serie o características
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-info-container text-on-info-container shrink-0">
              <span className="material-symbols-outlined text-[24px]">location_searching</span>
            </span>
          </button>
        </section>

        {/* 1. STOCK GENERAL */}
        <section aria-labelledby="stock-general-heading">
          <article className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm pb-3 border-b border-light-outline-variant/30">
              <div>
                <h2 id="stock-general-heading" className="font-label text-label-md text-light-on-surface-variant">
                  Total de Bienes en Base de Datos
                </h2>
                <p className="font-headline text-display-lg-mobile text-light-primary tabular-nums">
                  {stockTotals.total.toLocaleString('en-US')}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {stockTotals.totalRecords} fichas registradas en inventario general
                </p>
              </div>
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-light-primary-container/60 text-light-primary shrink-0">
                <span className="material-symbols-outlined text-[26px]">inventory_2</span>
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
              <div className="rounded-md bg-success-container/45 px-3 py-2.5 flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-success-container">En Almacén</span>
                <span className="font-headline text-headline-md text-success tabular-nums">
                  {stockTotals.disponibles.toLocaleString('en-US')}
                </span>
                <span className="font-body text-body-sm text-on-success-container">Disponibles</span>
              </div>

              <div className="rounded-md bg-info-container/45 px-3 py-2.5 flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-info-container">Asignados</span>
                <span className="font-headline text-headline-md text-info tabular-nums">
                  {stockTotals.asignados.toLocaleString('en-US')}
                </span>
                <span className="font-body text-body-sm text-on-info-container">En oficinas</span>
              </div>

              <div className="rounded-md bg-warning-container/45 px-3 py-2.5 flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-warning-container">Mantenimiento</span>
                <span className="font-headline text-headline-md text-warning tabular-nums">
                  {stockTotals.mantenimiento}
                </span>
                <span className="font-body text-body-sm text-on-warning-container">En revisión</span>
              </div>

              <div className="rounded-md bg-light-error-container/45 px-3 py-2.5 flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-error-container">Dados de baja</span>
                <span className="font-headline text-headline-md text-light-error tabular-nums">
                  {stockTotals.baja}
                </span>
                <span className="font-body text-body-sm text-light-on-error-container">Retirados</span>
              </div>
            </div>
          </article>
        </section>

        {/* 2. STOCK POR CATEGORÍA */}
        <section aria-labelledby="stock-categoria-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 id="stock-categoria-heading" className="font-title text-title-md text-light-on-surface">
              Stock por Categoría
            </h2>
            <button
              type="button"
              onClick={() => navigate('inventario', { category: 'Todos' })}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Ver todo
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {categorySummaries.map((cat) => {
              const isCritical = cat.disponibles === 1 && cat.disponibles <= cat.lowThreshold;
              const isLow = cat.disponibles > 0 && cat.disponibles <= cat.lowThreshold;
              const borderClass = isCritical
                ? 'border-light-error/35 hover:border-light-error/60'
                : isLow
                ? 'border-warning/40 hover:border-warning/70'
                : 'border-light-outline-variant/40 hover:border-light-primary/50';
              const iconClass = isCritical
                ? 'bg-light-error-container text-light-on-error-container'
                : isLow
                ? 'bg-warning-container text-on-warning-container'
                : 'bg-light-primary-container/60 text-light-primary';

              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => navigate('inventario', { category: cat.name })}
                  className={`h-full text-left bg-light-surface-container-lowest rounded-lg p-3.5 border shadow-sm flex flex-col justify-between gap-gutter-sm active:scale-[0.99] transition-transform duration-state-change ${borderClass}`}
                >
                  <div className="flex items-center justify-between gap-gutter-xs w-full">
                    <span className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${iconClass}`}>
                      <span className="material-symbols-outlined text-[20px]">{cat.icon}</span>
                    </span>
                    <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {cat.total}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 w-full">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-title text-title-sm text-light-on-surface truncate">
                        {cat.name}
                      </h3>
                      {(isCritical || isLow) && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                            isCritical
                              ? 'bg-light-error-container text-light-on-error-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          Bajo
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      Disp: {cat.disponibles} · Asig: {cat.asignados}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Alertas y Movimientos en 2 columnas en PC */}
        <div className="flex flex-col gap-section lg:grid lg:grid-cols-2 lg:gap-gutter-xl lg:items-start">
          {/* Alertas de bajo stock */}
          <section aria-labelledby="alertas-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined icon-filled text-[20px] text-alert-orange">
                  error
                </span>
                <h2 id="alertas-heading" className="font-title text-title-md text-light-on-surface">
                  Alertas de bajo stock
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('inventario', { category: 'Todos' })}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Ver todo
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {lowStockAssets.map((asset) => {
                const critical = asset.stock <= 1;
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => navigate('ficha-bien', { assetId: asset.id })}
                    className={`w-full text-left bg-light-surface-container-lowest rounded-lg p-3 border shadow-sm flex items-center gap-gutter-md transition-colors duration-state-change ${
                      critical
                        ? 'border-light-error/30 hover:border-light-error/60'
                        : 'border-warning/35 hover:border-warning/60'
                    }`}
                  >
                    <AssetImage
                      src={asset.photo}
                      alt={asset.name}
                      className="w-14 h-14 rounded-md object-cover bg-light-surface-container-low shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-title text-title-sm text-light-on-surface truncate">
                        {asset.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {asset.office} · Mín. {asset.minStock} uds.
                      </p>
                    </div>
                    <span
                      role="status"
                      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full tabular-nums shrink-0 font-label text-label-sm ${
                        critical
                          ? 'bg-light-error-container text-light-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {asset.stock} {asset.stock === 1 ? 'ud.' : 'uds.'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Últimos movimientos */}
          <section aria-labelledby="movimientos-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="movimientos-heading" className="font-title text-title-md text-light-on-surface">
                Últimos movimientos
              </h2>
              <button
                type="button"
                onClick={() => navigate('movimientos')}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                Ver ingresos / egresos
              </button>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/40 shadow-sm divide-y divide-light-outline-variant/30">
              {movements.slice(0, 4).map((mov) => {
                const iconBg =
                  mov.tipo === 'Entrega' || mov.tipo === 'Egreso'
                    ? 'bg-info-container text-on-info-container'
                    : mov.tipo === 'Ingreso'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container';
                const iconName =
                  mov.tipo === 'Entrega' || mov.tipo === 'Egreso'
                    ? 'arrow_outward'
                    : mov.tipo === 'Ingreso'
                    ? 'add_box'
                    : 'assignment_return';
                const labelColor =
                  mov.tipo === 'Entrega' || mov.tipo === 'Egreso'
                    ? 'text-info'
                    : mov.tipo === 'Ingreso'
                    ? 'text-success'
                    : 'text-warning';

                return (
                  <button
                    key={mov.id}
                    type="button"
                    onClick={() =>
                      mov.assetId
                        ? navigate('ficha-bien', { assetId: mov.assetId })
                        : navigate('movimientos')
                    }
                    className="w-full text-left p-3.5 flex items-center gap-gutter-md hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                  >
                    <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${iconBg}`}>
                      <span className="material-symbols-outlined text-[20px]">{iconName}</span>
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className={`font-label text-label-sm ${labelColor}`}>
                          {mov.tipo}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                          {mov.timeLabel}
                        </span>
                      </div>
                      <h3 className="font-title text-title-sm text-light-on-surface truncate">
                        {mov.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {mov.detail} · <span className="font-mono text-mono-sm">{mov.code}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Sección: Solicitudes de Admin Operativo (Solo Super Admin) */}
        {isAdmin && (
          <section aria-labelledby="approvals-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined icon-filled text-[20px] text-light-primary">
                  verified_user
                </span>
                <h2 id="approvals-heading" className="font-title text-title-md text-light-on-surface">
                  Solicitudes de Admin Operativo
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums">
                {pendingAdmins.length} pendiente{pendingAdmins.length === 1 ? '' : 's'}
              </span>
            </div>

            {pendingAdmins.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg p-3.5 border border-light-outline-variant/40 text-light-on-surface-variant font-body text-body-sm">
                No hay solicitudes pendientes de aprobación.
              </div>
            ) : (
              <div className="flex flex-col lg:grid lg:grid-cols-2 gap-gutter-sm">
                {pendingAdmins.map((a) => (
                  <article
                    key={a.correo}
                    className="bg-light-surface-container-lowest rounded-lg p-3.5 border border-warning/40 shadow-sm flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-light-on-surface truncate">
                        {a.nombres} {a.apellidos}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {a.cargo} · DNI <span className="font-mono">{a.dni}</span>
                      </p>
                      <p className="font-mono text-mono-sm text-light-primary truncate">
                        {a.correo}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => approveAdmin(a.correo)}
                        className="px-3 py-1.5 rounded-md bg-success text-on-success font-label text-label-sm hover:opacity-95"
                      >
                        Aprobar
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectAdmin(a.correo)}
                        className="px-2.5 py-1.5 rounded-md bg-light-error-container text-light-on-error-container font-label text-label-sm hover:opacity-90"
                      >
                        Rechazar
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
};
