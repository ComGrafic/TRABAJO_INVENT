import React, { useEffect, useRef, useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { StatusBadge } from '../components/StatusBadge';
import { usePatrimonio } from '../context/PatrimonioContext';

const TYPE_TABS = [
  { key: 'CPU', matchPat: 'PAT-2025-0142' },
  { key: 'Monitor', matchPat: 'PAT-2025-0089' },
  { key: 'UPS', matchPat: 'PAT-2024-0881' },
  { key: 'Impresora', matchPat: 'PAT-2022-0118' },
  { key: 'Escritorio', matchPat: 'PAT-2024-0514' },
  { key: 'Silla', matchPat: 'PAT-2024-0390' },
];

export const AssetDetailView: React.FC = () => {
  const {
    role,
    isAdmin,
    assets,
    selectedAssetId,
    setSelectedAssetId,
    adjustAssetStock,
    updateAssetNotes,
    deleteAsset,
    saveAsset,
    navigate,
  } = usePatrimonio();

  const asset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  const [notes, setNotes] = useState(asset?.notes || '');
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockInput, setStockInput] = useState(String(asset?.stock ?? 0));
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (asset) {
      setNotes(asset.notes);
      setStockInput(String(asset.stock));
    }
  }, [asset?.id, asset?.notes, asset?.stock]);

  if (!asset) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-3">
        <p className="font-body text-body-md text-light-on-surface-variant">
          No se encontró el bien seleccionado.
        </p>
        <button
          type="button"
          onClick={() => navigate('inventario')}
          className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
        >
          Volver al inventario
        </button>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveAsset({ ...asset, photo: reader.result });
        showToast('Fotografía actualizada correctamente.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleNotesBlur = () => {
    if (notes !== asset.notes) {
      updateAssetNotes(asset.id, notes);
      showToast('Observaciones guardadas.');
    }
  };

  const handleApplyStock = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number.parseInt(stockInput, 10);
    if (!Number.isNaN(val) && val >= 0) {
      adjustAssetStock(asset.id, 0, val);
      setStockModalOpen(false);
      showToast(`Stock actualizado a ${val} unidades.`);
    }
  };

  const handleDelete = () => {
    deleteAsset(asset.id);
    setConfirmDeleteOpen(false);
    navigate('inventario');
  };

  const roleText =
    role === 'admin' ? 'Admin' : role === 'user1' ? 'Usuario 1' : 'Usuario 2';

  const catIcon =
    asset.category === 'CPU'
      ? 'memory'
      : asset.category.startsWith('Monitor')
      ? 'desktop_windows'
      : asset.category === 'UPS'
      ? 'battery_charging_full'
      : asset.category.startsWith('Impresora')
      ? 'print'
      : asset.category.startsWith('Escritorio')
      ? 'desk'
      : 'chair';

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-3.5 pb-3 border-b border-light-outline-variant/40 flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('inventario')}
              aria-label="Volver al inventario"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container active:scale-95 transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <h1 className="font-headline text-headline-md text-light-on-surface">Ficha del Bien</h1>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
            {roleText}
          </span>
        </div>

        {/* Selector rápido de ficha por tipo de bien */}
        <div className="flex items-center gap-gutter-xs overflow-x-auto no-scrollbar" role="group" aria-label="Tipo de bien">
          {TYPE_TABS.map((t) => {
            const target = assets.find((a) => a.pat === t.matchPat);
            const active = target ? target.id === asset.id : false;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => target && setSelectedAssetId(target.id)}
                className={`px-3 py-1 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant/60 hover:text-light-on-surface'
                }`}
              >
                {t.key}
              </button>
            );
          })}
        </div>
      </header>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      <main className="px-page-margin pt-4 flex flex-col gap-gutter-lg max-w-[780px] mx-auto">
        {toastMsg && (
          <div role="status" className="rounded-lg p-3 bg-success-container text-on-success-container flex items-center gap-2 font-label text-label-md">
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Foto + Código patrimonial y código de barras */}
        <section className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/40 shadow-sm overflow-hidden">
          <div className="relative aspect-[4/3] max-h-[340px] w-full bg-light-surface-container-low overflow-hidden">
            <AssetImage
              src={asset.photo}
              alt={asset.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3">
              <StatusBadge status={asset.status} showDot size="md" />
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-lowest text-light-primary shadow-md border border-light-outline-variant/40 hover:bg-light-surface-container-low active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  photo_camera
                </span>
                <span className="font-label text-label-sm">Agregar / cambiar foto</span>
              </button>
            )}
          </div>

          <div className="p-4 flex flex-col gap-gutter-md">
            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {asset.category} · Stock disponible: {asset.stock} uds.
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {asset.name}
              </h2>
            </div>

            {/* Código patrimonial y código de barras */}
            <div className="bg-light-surface-container-low rounded-md p-3 border border-light-outline-variant/40 flex items-center justify-between gap-gutter-md">
              <div>
                <p className="font-label text-label-sm text-light-on-surface-variant">
                  Código Patrimonial
                </p>
                <p className="font-mono text-title-md text-light-primary font-semibold tabular-nums">
                  {asset.pat}
                </p>
              </div>

              <div
                className="flex flex-col items-center bg-light-surface-container-lowest px-3 py-1.5 rounded-sm border border-light-outline-variant/40"
                aria-label="Código de barras"
              >
                <svg
                  width="116"
                  height="32"
                  viewBox="0 0 116 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="3" height="28" fill="#1A1C1E" />
                  <rect x="7" y="2" width="1.5" height="28" fill="#1A1C1E" />
                  <rect x="11" y="2" width="4" height="28" fill="#1A1C1E" />
                  <rect x="18" y="2" width="2" height="28" fill="#1A1C1E" />
                  <rect x="22" y="2" width="1.5" height="28" fill="#1A1C1E" />
                  <rect x="26" y="2" width="3.5" height="28" fill="#1A1C1E" />
                  <rect x="33" y="2" width="2" height="28" fill="#1A1C1E" />
                  <rect x="37" y="2" width="4" height="28" fill="#1A1C1E" />
                  <rect x="44" y="2" width="1.5" height="28" fill="#1A1C1E" />
                  <rect x="48" y="2" width="3" height="28" fill="#1A1C1E" />
                  <rect x="54" y="2" width="2" height="28" fill="#1A1C1E" />
                  <rect x="59" y="2" width="4" height="28" fill="#1A1C1E" />
                  <rect x="66" y="2" width="1.5" height="28" fill="#1A1C1E" />
                  <rect x="70" y="2" width="3" height="28" fill="#1A1C1E" />
                  <rect x="76" y="2" width="2" height="28" fill="#1A1C1E" />
                  <rect x="81" y="2" width="3.5" height="28" fill="#1A1C1E" />
                  <rect x="88" y="2" width="1.5" height="28" fill="#1A1C1E" />
                  <rect x="92" y="2" width="4" height="28" fill="#1A1C1E" />
                  <rect x="99" y="2" width="2" height="28" fill="#1A1C1E" />
                  <rect x="104" y="2" width="1.5" height="28" fill="#1A1C1E" />
                  <rect x="108" y="2" width="3" height="28" fill="#1A1C1E" />
                  <rect x="113" y="2" width="1.5" height="28" fill="#1A1C1E" />
                </svg>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {asset.pat}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Botones de acción */}
        <section aria-label="Acciones del bien" className="flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('entrega', { assetId: asset.id })}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-4 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              assignment_ind
            </span>
            <span className="font-label text-label-lg">
              {isAdmin ? 'Entregar Bien' : 'Registrar Entrega'}
            </span>
          </button>

          {isAdmin && (
            <>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('agregar-editar', { editAssetId: asset.id })}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/70 shadow-sm hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    edit
                  </span>
                  <span className="font-label text-label-sm">Editar Bien</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    adjustAssetStock(asset.id, 1);
                    showToast('Se agregó +1 unidad al stock.');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/70 shadow-sm hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    add_circle
                  </span>
                  <span className="font-label text-label-sm">Agregar Stock</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStockInput(String(asset.stock));
                    setStockModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/70 shadow-sm hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    tune
                  </span>
                  <span className="font-label text-label-sm">Modificar Stock</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 shadow-sm hover:opacity-90"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    delete
                  </span>
                  <span className="font-label text-label-sm">Eliminar</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('historial')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/70 shadow-sm hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  history
                </span>
                <span className="font-label text-label-sm">Ver Historial</span>
              </button>
            </>
          )}
        </section>

        {/* Datos del bien */}
        <section
          aria-labelledby="datos-generales-heading"
          className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md"
        >
          <h3 id="datos-generales-heading" className="font-title text-title-md text-light-on-surface">
            Datos del bien
          </h3>

          <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-md">
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Marca</dt>
              <dd className="font-body text-body-md text-light-on-surface">{asset.brand}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">Modelo</dt>
              <dd className="font-body text-body-md text-light-on-surface">{asset.model}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">N° de Serie</dt>
              <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {asset.serial}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Código Patrimonial
              </dt>
              <dd className="font-mono text-mono-md text-light-primary tabular-nums">{asset.pat}</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">
                Oficina actual
              </dt>
              <dd className="flex items-center gap-1.5 pt-0.5">
                <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                  apartment
                </span>
                <span className="font-body text-body-md text-light-on-surface">{asset.office}</span>
              </dd>
            </div>
          </dl>
        </section>

        {/* Especificaciones técnicas */}
        <section
          aria-labelledby="specs-heading"
          className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-primary/25 shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm pb-2 border-b border-light-outline-variant/40">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-light-primary-container/60 text-light-primary">
              <span className="material-symbols-outlined text-[18px]">{catIcon}</span>
            </span>
            <h3 id="specs-heading" className="font-title text-title-md text-light-primary">
              Especificaciones técnicas · {asset.category}
            </h3>
          </div>

          <dl className="divide-y divide-light-outline-variant/25">
            {asset.specs.map((sp) => (
              <div key={sp.label} className="flex items-baseline justify-between gap-gutter-md py-2 first:pt-0 last:pb-0">
                <dt className="font-label text-label-md text-light-on-surface-variant shrink-0">
                  {sp.label}
                </dt>
                <dd className="font-body text-body-md text-light-on-surface text-right">
                  {sp.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Observaciones + Botón cambiar fotografía */}
        <section
          aria-labelledby="observaciones-heading"
          className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <label htmlFor="observaciones-input" id="observaciones-heading" className="font-title text-title-md text-light-on-surface">
                Observaciones
              </label>
              {notes !== asset.notes && (
                <button
                  type="button"
                  onClick={handleNotesBlur}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Guardar nota
                </button>
              )}
            </div>
            <textarea
              id="observaciones-input"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={handleNotesBlur}
              readOnly={!isAdmin}
              className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 p-3 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-4 py-3 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/70 hover:bg-light-surface-container active:scale-[0.99] transition-transform"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                add_a_photo
              </span>
              <span className="font-label text-label-md">Agregar / cambiar fotografía del bien</span>
            </button>
          )}
        </section>
      </main>

      {/* Modal Modificar Stock */}
      {stockModalOpen && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleApplyStock} className="w-full max-w-[360px] bg-light-surface-container-lowest rounded-xl p-4 border border-light-outline-variant/60 shadow-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">Modificar Stock</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">{asset.name}</p>
            <div className="flex flex-col gap-1">
              <label htmlFor="mod-stock-inp" className="font-label text-label-md text-light-on-surface">
                Cantidad en stock
              </label>
              <input
                id="mod-stock-inp"
                type="number"
                min={0}
                value={stockInput}
                onChange={(e) => setStockInput(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-mono text-mono-md tabular-nums"
              />
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setStockModalOpen(false)}
                className="py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface font-label text-label-md"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Aplicar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {confirmDeleteOpen && (
        <div className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-[360px] bg-light-surface-container-lowest rounded-xl p-4 border border-light-outline-variant/60 shadow-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">Eliminar Bien</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              ¿Deseas eliminar <strong>{asset.name}</strong> ({asset.pat}) del inventario?
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="py-2.5 rounded-md bg-light-surface-container-low text-light-on-surface font-label text-label-md"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="py-2.5 rounded-md bg-light-error text-light-on-error font-label text-label-md"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
