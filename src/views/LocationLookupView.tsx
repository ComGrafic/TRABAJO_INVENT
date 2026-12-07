import React, { useMemo, useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { StatusBadge } from '../components/StatusBadge';
import { usePatrimonio } from '../context/PatrimonioContext';

export const LocationLookupView: React.FC = () => {
  const {
    assets,
    offices,
    users,
    deliveries,
    assetMovements,
    customCategories,
    selectedAssetId,
    setSelectedAssetId,
    moveAssetOffice,
    navigate,
  } = usePatrimonio();

  const [quickQuery, setQuickQuery] = useState<string>('');
  const [patQuery, setPatQuery] = useState<string>('');
  const [serialQuery, setSerialQuery] = useState<string>('');
  const [specQuery, setSpecQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  const [activeId, setActiveId] = useState<string>(selectedAssetId || assets[0]?.id || '');
  const [moveOpen, setMoveOpen] = useState<boolean>(false);
  const [targetOffice, setTargetOffice] = useState<string>(offices[0]?.name || 'Administración');
  const [moveToast, setMoveToast] = useState<string | null>(null);

  const categoryOptions = useMemo(() => {
    const base = ['Todas', 'CPU', 'Monitores', 'UPS', 'Impresoras', 'Escritorios', 'Sillas'];
    const custom = customCategories.map((c) => c.name).filter((n) => !base.includes(n));
    return [...base, ...custom];
  }, [customCategories]);

  const normalizeCat = (cat: string) => {
    if (cat === 'Monitor') return 'Monitores';
    if (cat === 'Impresora') return 'Impresoras';
    if (cat === 'Escritorio') return 'Escritorios';
    if (cat === 'Silla') return 'Sillas';
    return cat;
  };

  const matchedAssets = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    const p = patQuery.trim().toLowerCase();
    const s = serialQuery.trim().toLowerCase();
    const sp = specQuery.trim().toLowerCase();

    return assets.filter((a) => {
      if (
        categoryFilter !== 'Todas' &&
        normalizeCat(a.category) !== categoryFilter &&
        a.category !== categoryFilter
      ) {
        return false;
      }
      if (statusFilter !== 'Todos' && a.status !== statusFilter) {
        return false;
      }
      if (p && !a.pat.toLowerCase().includes(p)) {
        return false;
      }
      if (s && !a.serial.toLowerCase().includes(s)) {
        return false;
      }

      const specsJoined = a.specs.map((item) => `${item.label} ${item.value}`).join(' ').toLowerCase();
      const featuresHay = `${a.name} ${a.brand} ${a.model} ${a.category} ${a.notes} ${specsJoined}`.toLowerCase();

      if (sp && !featuresHay.includes(sp)) {
        return false;
      }
      if (q) {
        const fullHay = `${a.pat} ${a.serial} ${a.office} ${featuresHay}`;
        if (!fullHay.includes(q)) return false;
      }
      return true;
    });
  }, [assets, quickQuery, patQuery, serialQuery, specQuery, categoryFilter, statusFilter]);

  const locatedAsset = useMemo(() => {
    return matchedAssets.find((a) => a.id === activeId) || matchedAssets[0] || null;
  }, [matchedAssets, activeId]);

  const officeInfo = useMemo(() => {
    if (!locatedAsset) return null;
    return (
      offices.find((o) => o.name.toLowerCase() === locatedAsset.office.toLowerCase()) || null
    );
  }, [locatedAsset, offices]);

  const assetMovementHistory = useMemo(() => {
    if (!locatedAsset) return [];
    return assetMovements.filter(
      (m) =>
        m.assetId === locatedAsset.id ||
        m.assetPat.toLowerCase() === locatedAsset.pat.toLowerCase()
    );
  }, [locatedAsset, assetMovements]);

  const custodianInfo = useMemo(() => {
    if (!locatedAsset) return null;

    const latestEgreso = assetMovementHistory.find((m) => m.tipo === 'Egreso');
    if (latestEgreso) {
      const matchedUser = users.find(
        (u) =>
          (latestEgreso.personaDni && u.dni === latestEgreso.personaDni) ||
          `${u.nombres} ${u.apellidos}`.toLowerCase() === latestEgreso.personaNombre.toLowerCase()
      );
      return {
        nombre: latestEgreso.personaNombre,
        dni: latestEgreso.personaDni || matchedUser?.dni || '—',
        cargo: matchedUser?.profesion || 'Responsable asignado',
        contacto: matchedUser ? `${matchedUser.celular} · ${matchedUser.correo}` : '',
        referencia: `${latestEgreso.documentoRef} (${latestEgreso.fecha})`,
      };
    }

    const latestDelivery = deliveries.find((d) =>
      d.items.some((it) => it.pat.toLowerCase() === locatedAsset.pat.toLowerCase())
    );
    if (latestDelivery) {
      return {
        nombre: `${latestDelivery.responsable.nombres} ${latestDelivery.responsable.apellidos}`.trim(),
        dni: latestDelivery.responsable.dni,
        cargo: latestDelivery.responsable.profesion || 'Responsable en acta',
        contacto: latestDelivery.responsable.celular
          ? `${latestDelivery.responsable.celular} · ${latestDelivery.responsable.correo}`
          : '',
        referencia: `${latestDelivery.acta} (${latestDelivery.fecha})`,
      };
    }

    const officeUser = users.find(
      (u) => u.oficina.toLowerCase() === locatedAsset.office.toLowerCase()
    );
    if (officeUser) {
      return {
        nombre: `${officeUser.nombres} ${officeUser.apellidos}`,
        dni: officeUser.dni,
        cargo: `${officeUser.profesion} (Oficina ${officeUser.oficina})`,
        contacto: `${officeUser.celular} · ${officeUser.correo}`,
        referencia: 'Responsable asignado en oficina',
      };
    }

    return null;
  }, [locatedAsset, assetMovementHistory, deliveries, users]);

  const hasFilters =
    Boolean(quickQuery.trim()) ||
    Boolean(patQuery.trim()) ||
    Boolean(serialQuery.trim()) ||
    Boolean(specQuery.trim()) ||
    categoryFilter !== 'Todas' ||
    statusFilter !== 'Todos';

  const clearFilters = () => {
    setQuickQuery('');
    setPatQuery('');
    setSerialQuery('');
    setSpecQuery('');
    setCategoryFilter('Todas');
    setStatusFilter('Todos');
  };

  const handleConfirmMove = () => {
    if (!locatedAsset) return;
    moveAssetOffice(locatedAsset.id, targetOffice);
    setMoveOpen(false);
    setMoveToast(`Ubicación actualizada: ${locatedAsset.pat} trasladado a ${targetOffice}.`);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-4 pb-3 border-b border-light-outline-variant/40">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              aria-label="Volver al inicio"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-on-surface truncate">
                Ubicar Bien
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Localiza por código patrimonial, N° de serie o características técnicas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('escanear')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              qr_code_scanner
            </span>
            <span>Escanear etiqueta</span>
          </button>
        </div>

        {/* Buscador principal */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center gap-gutter-sm w-full bg-light-surface-container-low border border-light-outline-variant/60 rounded-md px-3.5 py-2.5 mb-3 focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20"
        >
          <span className="material-symbols-outlined text-[20px] text-light-primary shrink-0" aria-hidden="true">
            location_searching
          </span>
          <input
            type="search"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            aria-label="Buscar ubicación por código PAT, serie, marca, modelo o característica"
            placeholder="Ej. PAT-2025-0142, DL7010X992A, Core i7, 16 GB, LG, Roble..."
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
          />
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              Limpiar
            </button>
          )}
        </form>

        {/* Búsqueda específica por criterios del bien */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-xs">
          <input
            type="text"
            value={patQuery}
            onChange={(e) => setPatQuery(e.target.value)}
            aria-label="Filtrar por código patrimonial"
            placeholder="Código PAT..."
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface placeholder:text-light-outline"
          />
          <input
            type="text"
            value={serialQuery}
            onChange={(e) => setSerialQuery(e.target.value)}
            aria-label="Filtrar por número de serie"
            placeholder="N° de Serie..."
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface placeholder:text-light-outline"
          />
          <input
            type="text"
            value={specQuery}
            onChange={(e) => setSpecQuery(e.target.value)}
            aria-label="Filtrar por marca, modelo o característica"
            placeholder="Marca, modelo o especificación..."
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline"
          />
          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-1.5 font-body text-body-sm text-light-on-surface"
          >
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                Categoría: {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-1.5 font-body text-body-sm text-light-on-surface"
          >
            <option value="Todos">Estado: Todos</option>
            <option value="Disponible">Disponible</option>
            <option value="Asignado">Asignado</option>
            <option value="Mantenimiento">Mantenimiento</option>
            <option value="Dado de baja">Dado de baja</option>
          </select>
        </div>
      </header>

      <main className="px-page-margin pt-4 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Lista de coincidencias */}
        <section aria-label="Bienes coincidentes" className="lg:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-sm text-light-on-surface tabular-nums">
              Coincidencias ({matchedAssets.length})
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Selecciona un bien para ver su ubicación
            </span>
          </div>

          {matchedAssets.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant/40 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-light-on-surface-variant">
                No se encontró ningún bien con ese código o característica.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                Mostrar todos los bienes
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {matchedAssets.map((a) => {
                const isSelected = locatedAsset?.id === a.id;
                const matchedOffice = offices.find(
                  (o) => o.name.toLowerCase() === a.office.toLowerCase()
                );
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setActiveId(a.id);
                      setSelectedAssetId(a.id);
                      setMoveOpen(false);
                      setMoveToast(null);
                    }}
                    className={`w-full text-left rounded-lg p-3 border shadow-sm flex items-center gap-gutter-md transition-colors ${
                      isSelected
                        ? 'bg-light-primary-container/20 border-light-primary'
                        : 'bg-light-surface-container-lowest border-light-outline-variant/40 hover:border-light-primary/50'
                    }`}
                  >
                    <AssetImage
                      src={a.photo}
                      alt={a.name}
                      className="w-16 h-16 rounded-md object-cover bg-light-surface-container-low shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                          {a.pat}
                        </span>
                        <StatusBadge status={a.status} />
                      </div>
                      <h3 className="font-title text-title-sm text-light-on-surface truncate">
                        {a.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        S/N: <span className="font-mono">{a.serial}</span> · {a.brand} {a.model}
                      </p>
                      <p className="font-label text-label-sm text-light-on-surface truncate mt-0.5">
                        Ubicación: {a.office}
                        {matchedOffice ? ` (${matchedOffice.location})` : ''}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Detalle de Ubicación Exacta del Bien */}
        {locatedAsset && (
          <section
            aria-label="Ubicación exacta del bien"
            className="lg:col-span-7 flex flex-col gap-gutter-md"
          >
            {moveToast && (
              <div
                role="status"
                className="rounded-lg p-3 bg-success-container text-on-success-container flex items-center gap-2 font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{moveToast}</span>
              </div>
            )}

            {/* Tarjeta principal de Ubicación */}
            <article className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pb-3 border-b border-light-outline-variant/30">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <AssetImage
                    src={locatedAsset.photo}
                    alt={locatedAsset.name}
                    className="w-20 h-20 rounded-md object-cover bg-light-surface-container-low shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <StatusBadge status={locatedAsset.status} showDot />
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        Stock: {locatedAsset.stock} uds.
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-md text-light-on-surface truncate">
                      {locatedAsset.name}
                    </h2>
                    <p className="font-mono text-mono-md text-light-primary tabular-nums">
                      {locatedAsset.pat} · S/N: {locatedAsset.serial}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bloque de Ubicación Física y Custodio */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="rounded-md bg-light-primary-container/25 border border-light-primary/20 p-3.5 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-light-primary font-label text-label-sm">
                    <span className="material-symbols-outlined text-[18px]">location_on</span>
                    <span>Ubicación Actual</span>
                  </div>
                  <p className="font-headline text-title-md text-light-on-surface">
                    {locatedAsset.office}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {officeInfo ? officeInfo.location : 'Sede Central OCTA'}
                  </p>
                  {officeInfo && (
                    <p className="font-body text-body-sm text-light-on-surface-variant pt-1">
                      Jefe de oficina: <strong className="text-light-on-surface">{officeInfo.responsable}</strong>
                    </p>
                  )}
                </div>

                <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant/50 p-3.5 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-light-on-surface-variant font-label text-label-sm">
                    <span className="material-symbols-outlined text-[18px]">person</span>
                    <span>Persona Responsable / Custodio</span>
                  </div>
                  {custodianInfo ? (
                    <>
                      <p className="font-title text-title-sm text-light-on-surface">
                        {custodianInfo.nombre}
                      </p>
                      <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                        DNI: {custodianInfo.dni}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {custodianInfo.cargo}
                      </p>
                      {custodianInfo.contacto && (
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {custodianInfo.contacto}
                        </p>
                      )}
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Ref: {custodianInfo.referencia}
                      </p>
                    </>
                  ) : (
                    <p className="font-body text-body-sm text-light-on-surface-variant pt-1">
                      En custodia de almacén u oficina sin asignación individual registrada.
                    </p>
                  )}
                </div>
              </div>

              {/* Acciones rápidas de ubicación */}
              <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTargetOffice(locatedAsset.office);
                    setMoveOpen((v) => !v);
                    setMoveToast(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-95 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">drive_file_move</span>
                  <span>Trasladar a otra oficina</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedAssetId(locatedAsset.id);
                    navigate('movimientos');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
                  <span>Registrar Ingreso / Egreso</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('ficha-bien', { assetId: locatedAsset.id })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">visibility</span>
                  <span>Ficha completa</span>
                </button>
              </div>

              {moveOpen && (
                <div className="bg-light-surface-container-low rounded-md p-3 border border-light-outline-variant/50 flex flex-col sm:flex-row sm:items-center gap-gutter-sm">
                  <label htmlFor="loc-move-office" className="font-label text-label-sm text-light-on-surface shrink-0">
                    Nueva oficina:
                  </label>
                  <select
                    id="loc-move-office"
                    value={targetOffice}
                    onChange={(e) => setTargetOffice(e.target.value)}
                    className="flex-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant/60 px-2.5 py-1.5 font-body text-body-sm text-light-on-surface"
                  >
                    {offices.map((o) => (
                      <option key={o.id} value={o.name}>
                        {o.name} ({o.location})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleConfirmMove}
                    className="px-3.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                  >
                    Confirmar traslado
                  </button>
                </div>
              )}
            </article>

            {/* Características técnicas del bien */}
            <article className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                Características del Bien
              </h3>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-3 border-b border-light-outline-variant/30">
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Categoría</dt>
                  <dd className="font-body text-body-sm text-light-on-surface">{locatedAsset.category}</dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Marca</dt>
                  <dd className="font-body text-body-sm text-light-on-surface">{locatedAsset.brand}</dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Modelo</dt>
                  <dd className="font-body text-body-sm text-light-on-surface">{locatedAsset.model}</dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-on-surface-variant">N° de Serie</dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                    {locatedAsset.serial}
                  </dd>
                </div>
              </dl>

              {locatedAsset.specs.length > 0 && (
                <dl className="divide-y divide-light-outline-variant/25">
                  {locatedAsset.specs.map((sp) => (
                    <div
                      key={sp.label}
                      className="flex items-baseline justify-between gap-gutter-md py-1.5 first:pt-0 last:pb-0"
                    >
                      <dt className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                        {sp.label}
                      </dt>
                      <dd className="font-body text-body-sm text-light-on-surface text-right">
                        {sp.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </article>

            {/* Trazabilidad de movimientos del bien */}
            <article className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-light-on-surface">
                Historial de Movimientos y Ubicaciones ({assetMovementHistory.length})
              </h3>
              {assetMovementHistory.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Sin ingresos o egresos registrados para este código aún.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant/30">
                  {assetMovementHistory.map((m) => (
                    <div key={m.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-gutter-sm">
                      <div className="min-w-0">
                        <p className="font-label text-label-sm text-light-on-surface">
                          <span className={m.tipo === 'Ingreso' ? 'text-success' : 'text-info'}>
                            {m.tipo}
                          </span>
                          <span aria-hidden="true" className="mx-1.5 text-light-outline">·</span>
                          <span>{m.subtipo}</span>
                          <span aria-hidden="true" className="mx-1.5 text-light-outline">·</span>
                          <span className="font-mono text-light-primary">{m.documentoRef}</span>
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Oficina: <strong className="text-light-on-surface">{m.oficina}</strong> · Persona:{' '}
                          <strong className="text-light-on-surface">{m.personaNombre}</strong>
                          {m.personaDni ? ` (DNI ${m.personaDni})` : ''}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {m.tipo === 'Ingreso' ? '+' : '-'}{m.cantidad} ud{m.cantidad === 1 ? '.' : 's.'}
                        </span>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {m.fecha}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        )}
      </main>
    </>
  );
};
