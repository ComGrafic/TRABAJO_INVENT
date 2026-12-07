import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { NewCategoryModal } from '../components/NewCategoryModal';
import { usePatrimonio } from '../context/PatrimonioContext';
import { ASSET_IMAGES, DEFAULT_SPEC_TEMPLATES } from '../data/initialData';
import type { Asset } from '../types';

export const AddEditAssetView: React.FC = () => {
  const {
    isAdmin,
    assets,
    editingAssetId,
    customCategories,
    offices,
    saveAsset,
    navigate,
  } = usePatrimonio();

  const editingAsset = useMemo(
    () => (editingAssetId ? assets.find((a) => a.id === editingAssetId) : undefined),
    [assets, editingAssetId]
  );

  const [category, setCategory] = useState<string>(editingAsset?.category || 'CPU');
  const [name, setName] = useState<string>(editingAsset?.name || 'CPU Dell OptiPlex 7010');
  const [brand, setBrand] = useState<string>(editingAsset?.brand || 'Dell');
  const [model, setModel] = useState<string>(editingAsset?.model || 'OptiPlex 7010 SFF');
  const [serial, setSerial] = useState<string>(editingAsset?.serial || 'DL7010X992A');
  const [pat, setPat] = useState<string>(editingAsset?.pat || 'PAT-2025-0142');
  const [stockInitial, setStockInitial] = useState<number>(editingAsset?.stock ?? 6);
  const [stockMin, setStockMin] = useState<number>(editingAsset?.minStock ?? 3);
  const [office, setOffice] = useState<string>(editingAsset?.office || 'Administración');
  const [notes, setNotes] = useState<string>(
    editingAsset?.notes ||
      'Equipo nuevo con garantía de 36 meses. Incluye cable de poder y kit teclado/mouse.'
  );
  const [photo, setPhoto] = useState<string>(editingAsset?.photo || ASSET_IMAGES.CPU);
  const [specValues, setSpecValues] = useState<Array<[string, string]>>(() => {
    if (editingAsset?.specs?.length) {
      return editingAsset.specs.map((s) => [s.label, s.value]);
    }
    return DEFAULT_SPEC_TEMPLATES.CPU;
  });

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const baseCategoryOptions = ['CPU', 'Monitor', 'UPS', 'Impresora', 'Escritorio', 'Silla'];
  const allCategoryOptions = [
    ...baseCategoryOptions,
    ...customCategories.map((c) => c.name).filter((n) => !baseCategoryOptions.includes(n)),
  ];

  const customMatch = customCategories.find((c) => c.name === category);
  const showPhotoSection = customMatch ? customMatch.askPhoto : true;

  useEffect(() => {
    if (editingAsset && editingAsset.category === category) {
      setSpecValues(editingAsset.specs.map((s) => [s.label, s.value]));
      return;
    }
    if (DEFAULT_SPEC_TEMPLATES[category]) {
      setSpecValues(DEFAULT_SPEC_TEMPLATES[category]);
      if (!editingAsset) {
        setPhoto(ASSET_IMAGES[category] || ASSET_IMAGES.CPU);
      }
      return;
    }
    if (customMatch) {
      setSpecValues(customMatch.fields.map((f) => [f, '']));
    }
  }, [category, editingAsset, customMatch]);

  if (!isAdmin) {
    return (
      <>
        <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-4 pb-3 border-b border-light-outline-variant/40">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              aria-label="Volver"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Agregar / Editar Bien
            </h1>
          </div>
        </header>

        <section className="px-page-margin pt-8 max-w-[520px] mx-auto">
          <div className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-error/30 shadow-sm flex flex-col items-center text-center gap-gutter-md">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-error-container text-light-on-error-container">
              <span className="material-symbols-outlined text-[28px]">lock</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              No tienes permiso para esta acción
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tu perfil de Encargado de Entregas solo tiene acceso a consultas y entregas.
            </p>
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg text-center"
            >
              Volver al inicio
            </button>
          </div>
        </section>
      </>
    );
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAsset: Asset = {
      id: editingAsset?.id || `asset-${Date.now()}`,
      name: name.trim() || 'Bien Patrimonial',
      category,
      brand: brand.trim() || 'Genérico',
      model: model.trim() || 'Estándar',
      serial: serial.trim() || `SN-${Date.now()}`,
      pat: pat.trim() || `PAT-2026-${String(Math.floor(1000 + Math.random() * 8999))}`,
      office,
      status: editingAsset?.status || (stockInitial > 0 ? 'Disponible' : 'Dado de baja'),
      stock: stockInitial,
      minStock: stockMin,
      photo,
      notes,
      specs: specValues.map(([label, value]) => ({ label, value })),
    };

    saveAsset(newAsset);
    setSavedSuccess(true);
  };

  const stepIcon =
    category === 'CPU'
      ? 'memory'
      : category.startsWith('Monitor')
      ? 'desktop_windows'
      : category === 'UPS'
      ? 'battery_charging_full'
      : category.startsWith('Impresora')
      ? 'print'
      : category.startsWith('Escritorio')
      ? 'desk'
      : category.startsWith('Silla')
      ? 'chair'
      : customMatch?.icon || 'devices_other';

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-4 pb-3 border-b border-light-outline-variant/40">
        <div className="flex items-center gap-gutter-md mb-3">
          <button
            type="button"
            onClick={() => navigate(editingAsset ? 'ficha-bien' : 'dashboard')}
            aria-label="Volver"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {editingAsset ? 'Editar Bien' : 'Agregar / Editar Bien'}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Registro patrimonial en 3 pasos
            </p>
          </div>
        </div>

        {/* Indicador de pasos */}
        <div className="grid grid-cols-3 gap-gutter-xs" aria-label="Progreso del formulario">
          <div className="flex flex-col gap-1">
            <div className="h-1.5 rounded-full bg-light-primary" />
            <span className="font-label text-label-sm text-light-primary">1. Datos</span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="h-1.5 rounded-full bg-light-primary" />
            <span className="font-label text-label-sm text-light-primary">2. Ficha técnica</span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="h-1.5 rounded-full bg-light-primary" />
            <span className="font-label text-label-sm text-light-primary">3. Stock</span>
          </div>
        </div>
      </header>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      <form onSubmit={handleSubmit} className="px-page-margin pt-4 flex flex-col gap-gutter-lg max-w-[780px] mx-auto">
        {/* Paso 1: Datos generales */}
        <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm pb-2 border-b border-light-outline-variant/30">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
              1
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">Datos generales</h2>
          </div>

          {showPhotoSection && (
            <div className="flex items-center gap-gutter-md">
              <AssetImage
                src={photo}
                alt="Vista previa de foto del bien"
                className="w-20 h-20 rounded-md object-cover bg-light-surface-container-low border border-light-outline-variant/40 shrink-0"
              />
              <div className="flex-1 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">
                  Fotografía del bien
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 self-start px-3 py-1.5 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 hover:bg-light-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    photo_camera
                  </span>
                  <span className="font-label text-label-sm">Agregar / cambiar foto</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label htmlFor="asset-category" className="font-label text-label-md text-light-on-surface">
                Categoría
              </label>
              <button
                type="button"
                onClick={() => setCatModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm hover:opacity-90"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  add
                </span>
                <span>Agregar Nueva Categoría</span>
              </button>
            </div>
            <select
              id="asset-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              {allCategoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="asset-name" className="font-label text-label-md text-light-on-surface">
              Nombre del bien
            </label>
            <input
              id="asset-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
            />
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label htmlFor="asset-brand" className="font-label text-label-md text-light-on-surface">
                Marca
              </label>
              <input
                id="asset-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="asset-model" className="font-label text-label-md text-light-on-surface">
                Modelo
              </label>
              <input
                id="asset-model"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label htmlFor="asset-serial" className="font-label text-label-md text-light-on-surface">
                N° de serie
              </label>
              <input
                id="asset-serial"
                type="text"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="asset-pat" className="font-label text-label-md text-light-on-surface">
                Código patrimonial
              </label>
              <input
                id="asset-pat"
                type="text"
                value={pat}
                onChange={(e) => setPat(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-mono text-mono-md text-light-primary tabular-nums"
              />
            </div>
          </div>
        </section>

        {/* Paso 2: Ficha técnica dinámica */}
        <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-primary/25 shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm pb-2 border-b border-light-outline-variant/30">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                2
              </span>
              <h2 className="font-title text-title-md text-light-primary">
                Especificaciones · {category}
              </h2>
            </div>
            <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
              {stepIcon}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {specValues.map(([label, val], idx) => (
              <div key={label} className="flex flex-col gap-1">
                <label className="font-label text-label-md text-light-on-surface">{label}</label>
                <input
                  type="text"
                  value={val}
                  placeholder={`Ingresar ${label.toLowerCase()}`}
                  onChange={(e) => {
                    const next = [...specValues];
                    next[idx] = [label, e.target.value];
                    setSpecValues(next);
                  }}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Paso 3: Stock, oficina y observaciones */}
        <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm pb-2 border-b border-light-outline-variant/30">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
              3
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">
              Stock, oficina y observaciones
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label htmlFor="stock-initial" className="font-label text-label-md text-light-on-surface">
                Stock inicial
              </label>
              <input
                id="stock-initial"
                type="number"
                min={0}
                value={stockInitial}
                onChange={(e) => setStockInitial(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="stock-min" className="font-label text-label-md text-warning">
                Stock mínimo alerta
              </label>
              <input
                id="stock-min"
                type="number"
                min={0}
                value={stockMin}
                onChange={(e) => setStockMin(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-md bg-warning-container/30 border border-warning/40 px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="initial-office" className="font-label text-label-md text-light-on-surface">
              Oficina actual
            </label>
            <select
              id="initial-office"
              value={office}
              onChange={(e) => setOffice(e.target.value)}
              className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
            >
              {offices.map((o) => (
                <option key={o.id} value={o.name}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="asset-notes" className="font-label text-label-md text-light-on-surface">
              Observaciones
            </label>
            <textarea
              id="asset-notes"
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Estado físico, accesorios incluidos, garantía..."
              className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 p-3 font-body text-body-md text-light-on-surface"
            />
          </div>
        </section>

        {savedSuccess && (
          <div
            role="status"
            className="rounded-lg p-3.5 bg-success-container text-on-success-container flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-md">
                Bien guardado correctamente en el inventario patrimonial.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('ficha-bien')}
              className="px-3 py-1.5 rounded-md bg-success text-on-success font-label text-label-sm self-start sm:self-auto"
            >
              Ver Ficha
            </button>
          </div>
        )}

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-5 py-3.5 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            save
          </span>
          <span className="font-label text-label-lg">Guardar</span>
        </button>
      </form>

      <NewCategoryModal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        onCreated={(newName) => setCategory(newName)}
      />
    </>
  );
};
