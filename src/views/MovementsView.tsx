import React, { useEffect, useMemo, useState } from 'react';
import { usePatrimonio } from '../context/PatrimonioContext';
import type { AssetStatus } from '../types';

function escapeCsvCell(val: string): string {
  return `"${val.replace(/"/g, '""')}"`;
}

function todayFormatted(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export const MovementsView: React.FC = () => {
  const {
    isAdmin,
    assets,
    offices,
    users,
    customCategories,
    selectedAssetId,
    stockTotals,
    assetMovements,
    registerAssetMovement,
    navigate,
  } = usePatrimonio();

  const [mobileTab, setMobileTab] = useState<'form' | 'ledger'>('form');
  const [tipo, setTipo] = useState<'Ingreso' | 'Egreso'>('Ingreso');
  const [subtipo, setSubtipo] = useState<string>('Compra Institucional');
  const [selectedExistingId, setSelectedExistingId] = useState<string>(
    selectedAssetId || assets[0]?.id || 'NEW'
  );

  // Asset fields (always captured on both Ingreso and Egreso)
  const [assetName, setAssetName] = useState<string>('');
  const [assetCategory, setAssetCategory] = useState<string>('CPU');
  const [assetBrand, setAssetBrand] = useState<string>('');
  const [assetModel, setAssetModel] = useState<string>('');
  const [assetPat, setAssetPat] = useState<string>('');
  const [assetSerial, setAssetSerial] = useState<string>('');
  const [cantidad, setCantidad] = useState<number>(1);
  const [resultingStatus, setResultingStatus] = useState<AssetStatus>('Disponible');

  // Office & Person fields
  const [oficina, setOficina] = useState<string>(offices[0]?.name || 'Administración');
  const [customOficina, setCustomOficina] = useState<string>('');
  const [selectedPersonId, setSelectedPersonId] = useState<string>(users[0]?.id || 'MANUAL');
  const [personaNombre, setPersonaNombre] = useState<string>(
    users[0] ? `${users[0].nombres} ${users[0].apellidos}` : ''
  );
  const [personaDni, setPersonaDni] = useState<string>(users[0]?.dni || '');
  const [fecha, setFecha] = useState<string>(todayFormatted());
  const [documentoRef, setDocumentoRef] = useState<string>('');
  const [observaciones, setObservaciones] = useState<string>('');

  const [feedback, setFeedback] = useState<{ msg: string; kind: 'success' | 'error' } | null>(null);

  // Ledger filters
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState<'Todos' | 'Ingreso' | 'Egreso'>('Todos');
  const [ledgerOfficeFilter, setLedgerOfficeFilter] = useState<string>('Todas');
  const [ledgerSearch, setLedgerSearch] = useState<string>('');

  const categoryOptions = useMemo(() => {
    const base = ['CPU', 'Monitores', 'UPS', 'Impresoras', 'Escritorios', 'Sillas', 'Otros'];
    const custom = customCategories.map((c) => c.name).filter((n) => !base.includes(n));
    return [...base, ...custom];
  }, [customCategories]);

  const selectedAsset = useMemo(
    () => (selectedExistingId !== 'NEW' ? assets.find((a) => a.id === selectedExistingId) : undefined),
    [assets, selectedExistingId]
  );

  // Populate asset fields whenever selected asset changes
  useEffect(() => {
    if (selectedAsset) {
      setAssetName(selectedAsset.name);
      setAssetCategory(selectedAsset.category);
      setAssetBrand(selectedAsset.brand);
      setAssetModel(selectedAsset.model);
      setAssetPat(selectedAsset.pat);
      setAssetSerial(selectedAsset.serial);
    } else if (selectedExistingId === 'NEW') {
      setAssetName('');
      setAssetCategory('CPU');
      setAssetBrand('');
      setAssetModel('');
      setAssetPat('');
      setAssetSerial('');
    }
  }, [selectedAsset, selectedExistingId]);

  const handleTipoChange = (nextTipo: 'Ingreso' | 'Egreso') => {
    setTipo(nextTipo);
    if (nextTipo === 'Ingreso') {
      setSubtipo('Compra Institucional');
      setResultingStatus('Disponible');
    } else {
      setSubtipo('Asignación a Oficina y Persona');
      setResultingStatus('Asignado');
      if (selectedExistingId === 'NEW' && assets[0]) {
        setSelectedExistingId(assets[0].id);
      }
    }
  };

  const handlePersonSelect = (val: string) => {
    setSelectedPersonId(val);
    if (val === 'MANUAL') {
      setPersonaNombre('');
      setPersonaDni('');
      return;
    }
    const u = users.find((item) => item.id === val);
    if (u) {
      setPersonaNombre(`${u.nombres} ${u.apellidos}`);
      setPersonaDni(u.dni);
      if (offices.some((o) => o.name === u.oficina)) {
        setOficina(u.oficina);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const targetOffice = oficina === 'OTRA' ? customOficina.trim() : oficina.trim();
    if (!targetOffice) {
      setFeedback({ msg: 'Indica la oficina de origen o destino.', kind: 'error' });
      return;
    }
    if (!personaNombre.trim()) {
      setFeedback({ msg: 'Indica el nombre de la persona responsable.', kind: 'error' });
      return;
    }
    if (!assetName.trim() || !assetPat.trim() || !assetSerial.trim()) {
      setFeedback({
        msg: 'Completa los datos obligatorios del bien (nombre, código PAT y N° de serie).',
        kind: 'error',
      });
      return;
    }

    const res = registerAssetMovement({
      tipo,
      subtipo,
      fecha: fecha.trim() || todayFormatted(),
      documentoRef: documentoRef.trim() || undefined,
      existingAssetId: selectedExistingId === 'NEW' ? undefined : selectedExistingId,
      assetData: {
        name: assetName,
        category: assetCategory,
        brand: assetBrand || 'OCTA',
        model: assetModel || 'Estándar',
        serial: assetSerial,
        pat: assetPat,
      },
      cantidad,
      oficina: targetOffice,
      personaNombre: personaNombre.trim(),
      personaDni: personaDni.trim(),
      observaciones: observaciones.trim(),
      resultingStatus,
    });

    if (!res.ok) {
      setFeedback({ msg: res.error || 'No se pudo registrar el movimiento.', kind: 'error' });
      return;
    }

    setFeedback({
      msg: `${tipo} registrado (${res.movement?.documentoRef}): ${cantidad} ud(s). de ${res.asset?.name} · ${targetOffice} (${personaNombre.trim()}). Stock actualizado en Base de Datos General.`,
      kind: 'success',
    });
    setDocumentoRef('');
    setObservaciones('');
    if (selectedExistingId === 'NEW' && res.asset) {
      setSelectedExistingId(res.asset.id);
    }
  };

  const totalsSummary = useMemo(() => {
    return assetMovements.reduce(
      (acc, m) => {
        if (m.tipo === 'Ingreso') {
          acc.ingresosCount += 1;
          acc.ingresosUnits += m.cantidad;
        } else {
          acc.egresosCount += 1;
          acc.egresosUnits += m.cantidad;
        }
        return acc;
      },
      { ingresosCount: 0, ingresosUnits: 0, egresosCount: 0, egresosUnits: 0 }
    );
  }, [assetMovements]);

  const filteredMovements = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return assetMovements.filter((m) => {
      if (ledgerTypeFilter !== 'Todos' && m.tipo !== ledgerTypeFilter) return false;
      if (
        ledgerOfficeFilter !== 'Todas' &&
        m.oficina.toLowerCase() !== ledgerOfficeFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      const hay =
        `${m.documentoRef} ${m.assetName} ${m.assetPat} ${m.assetSerial} ${m.assetBrand} ${m.assetModel} ${m.assetCategory} ${m.oficina} ${m.personaNombre} ${m.personaDni} ${m.subtipo}`.toLowerCase();
      return hay.includes(q);
    });
  }, [assetMovements, ledgerTypeFilter, ledgerOfficeFilter, ledgerSearch]);

  const exportMovementsCsv = () => {
    const headers = [
      'Tipo',
      'Motivo',
      'Documento',
      'Fecha',
      'Cantidad',
      'Bien',
      'Categoría',
      'Marca',
      'Modelo',
      'Código Patrimonial',
      'N° Serie',
      'Oficina',
      'Persona Responsable',
      'DNI',
      'Observaciones',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filteredMovements.map((m) =>
        [
          m.tipo,
          m.subtipo,
          m.documentoRef,
          m.fecha,
          String(m.cantidad),
          m.assetName,
          m.assetCategory,
          m.assetBrand,
          m.assetModel,
          m.assetPat,
          m.assetSerial,
          m.oficina,
          m.personaNombre,
          m.personaDni,
          m.observaciones,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ingresos_egresos_patrimoniales_octa.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
                Ingresos y Egresos
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {assetMovements.length} movimientos · Base General: {stockTotals.total.toLocaleString('en-US')} uds.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('inventario', { category: 'Todos' })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                inventory_2
              </span>
              <span>Base de Datos</span>
            </button>
            <button
              type="button"
              onClick={exportMovementsCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-success text-on-success font-label text-label-sm hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                table_view
              </span>
              <span className="hidden sm:inline">Exportar Excel</span>
            </button>
          </div>
        </div>

        {/* Resumen rápido */}
        <div className="grid grid-cols-3 gap-gutter-xs bg-light-surface-container-low rounded-md p-2.5 border border-light-outline-variant/40">
          <div className="px-2">
            <p className="font-label text-label-sm text-light-on-surface-variant">Ingresos</p>
            <p className="font-headline text-title-md text-success tabular-nums">
              +{totalsSummary.ingresosUnits} uds.
            </p>
          </div>
          <div className="px-2 border-x border-light-outline-variant/40">
            <p className="font-label text-label-sm text-light-on-surface-variant">Egresos</p>
            <p className="font-headline text-title-md text-info tabular-nums">
              -{totalsSummary.egresosUnits} uds.
            </p>
          </div>
          <div className="px-2">
            <p className="font-label text-label-sm text-light-on-surface-variant">Stock General</p>
            <p className="font-headline text-title-md text-light-primary tabular-nums">
              {stockTotals.total} uds.
            </p>
          </div>
        </div>

        {/* Tabs móvil */}
        <div className="lg:hidden grid grid-cols-2 gap-1 p-1 mt-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40">
          <button
            type="button"
            onClick={() => setMobileTab('form')}
            className={`py-2 rounded-md font-label text-label-sm whitespace-nowrap ${
              mobileTab === 'form'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Registrar Movimiento
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('ledger')}
            className={`py-2 rounded-md font-label text-label-sm whitespace-nowrap ${
              mobileTab === 'ledger'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Libro ({assetMovements.length})
          </button>
        </div>
      </header>

      <main className="px-page-margin pt-4 grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Formulario de Ingreso / Egreso con Datos Completos del Bien */}
        <section
          aria-label="Registrar ingreso o egreso"
          className={`lg:col-span-5 bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md ${
            mobileTab === 'form' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40">
            <button
              type="button"
              onClick={() => handleTipoChange('Ingreso')}
              className={`py-2 rounded-md font-label text-label-md inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                tipo === 'Ingreso'
                  ? 'bg-success text-on-success shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">add_box</span>
              <span>Ingreso (+)</span>
            </button>
            <button
              type="button"
              onClick={() => handleTipoChange('Egreso')}
              className={`py-2 rounded-md font-label text-label-md inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                tipo === 'Egreso'
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">arrow_outward</span>
              <span>Egreso (-)</span>
            </button>
          </div>

          {feedback && (
            <div
              role="alert"
              className={`rounded-md px-3.5 py-2.5 font-body text-body-sm flex items-start gap-2 ${
                feedback.kind === 'error'
                  ? 'bg-light-error-container text-light-on-error-container'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">
                {feedback.kind === 'error' ? 'error' : 'check_circle'}
              </span>
              <span>{feedback.msg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
            {/* Selección del bien */}
            <div className="flex flex-col gap-1">
              <label htmlFor="mov-asset-select" className="font-label text-label-sm text-light-on-surface">
                Bien en Base de Datos General
              </label>
              <select
                id="mov-asset-select"
                value={selectedExistingId}
                onChange={(e) => setSelectedExistingId(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
              >
                {tipo === 'Ingreso' && isAdmin && (
                  <option value="NEW">+ Registrar bien nuevo en este ingreso</option>
                )}
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.pat} · {a.name} (Stock: {a.stock} uds.)
                  </option>
                ))}
              </select>
            </div>

            {/* Datos completos del bien */}
            <div className="pt-2 border-t border-light-outline-variant/30 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-sm text-light-primary">Datos del Bien</h2>
                {selectedAsset && (
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    Stock actual: {selectedAsset.stock} uds.
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="mov-name" className="font-label text-label-sm text-light-on-surface">
                  Nombre / Descripción del Bien
                </label>
                <input
                  id="mov-name"
                  type="text"
                  required
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  placeholder="Ej. CPU Dell OptiPlex 7010"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-cat" className="font-label text-label-sm text-light-on-surface">
                    Categoría
                  </label>
                  <select
                    id="mov-cat"
                    value={assetCategory}
                    onChange={(e) => setAssetCategory(e.target.value)}
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-qty" className="font-label text-label-sm text-light-on-surface">
                    Cantidad
                  </label>
                  <input
                    id="mov-qty"
                    type="number"
                    min={1}
                    max={tipo === 'Egreso' && selectedAsset ? Math.max(1, selectedAsset.stock) : 10000}
                    required
                    value={cantidad}
                    onChange={(e) => setCantidad(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-md text-light-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-brand" className="font-label text-label-sm text-light-on-surface">
                    Marca
                  </label>
                  <input
                    id="mov-brand"
                    type="text"
                    value={assetBrand}
                    onChange={(e) => setAssetBrand(e.target.value)}
                    placeholder="Dell, LG, HP..."
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-model" className="font-label text-label-sm text-light-on-surface">
                    Modelo
                  </label>
                  <input
                    id="mov-model"
                    type="text"
                    value={assetModel}
                    onChange={(e) => setAssetModel(e.target.value)}
                    placeholder="OptiPlex 7010..."
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-pat" className="font-label text-label-sm text-light-on-surface">
                    Código Patrimonial
                  </label>
                  <input
                    id="mov-pat"
                    type="text"
                    required
                    value={assetPat}
                    onChange={(e) => setAssetPat(e.target.value)}
                    placeholder="PAT-2026-0001"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-serial" className="font-label text-label-sm text-light-on-surface">
                    N° de Serie
                  </label>
                  <input
                    id="mov-serial"
                    type="text"
                    required
                    value={assetSerial}
                    onChange={(e) => setAssetSerial(e.target.value)}
                    placeholder="SN-000000"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums"
                  />
                </div>
              </div>
            </div>

            {/* Oficina y Persona */}
            <div className="pt-2 border-t border-light-outline-variant/30 flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-sm text-light-primary">
                {tipo === 'Ingreso' ? 'Oficina y Persona que Entrega / Ingresa' : 'Oficina y Persona Destino'}
              </h2>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-subtipo" className="font-label text-label-sm text-light-on-surface">
                    Motivo
                  </label>
                  <select
                    id="mov-subtipo"
                    value={subtipo}
                    onChange={(e) => setSubtipo(e.target.value)}
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 font-body text-body-sm text-light-on-surface"
                  >
                    {tipo === 'Ingreso' ? (
                      <>
                        <option value="Compra Institucional">Compra Institucional</option>
                        <option value="Devolución de Oficina">Devolución de Oficina</option>
                        <option value="Reposición de Stock">Reposición de Stock</option>
                        <option value="Transferencia de Entrada">Transferencia de Entrada</option>
                      </>
                    ) : (
                      <>
                        <option value="Asignación a Oficina y Persona">Asignación a Oficina y Persona</option>
                        <option value="Préstamo Temporal">Préstamo Temporal</option>
                        <option value="Envío a Mantenimiento">Envío a Mantenimiento</option>
                        <option value="Baja Patrimonial">Baja Patrimonial</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-status" className="font-label text-label-sm text-light-on-surface">
                    Estado resultante
                  </label>
                  <select
                    id="mov-status"
                    value={resultingStatus}
                    onChange={(e) => setResultingStatus(e.target.value as AssetStatus)}
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 font-body text-body-sm text-light-on-surface"
                  >
                    <option value="Disponible">Disponible</option>
                    <option value="Asignado">Asignado</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                    <option value="Dado de baja">Dado de baja</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="mov-office" className="font-label text-label-sm text-light-on-surface">
                  Oficina
                </label>
                <select
                  id="mov-office"
                  value={oficina}
                  onChange={(e) => setOficina(e.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                >
                  {offices.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name} ({o.location})
                    </option>
                  ))}
                  <option value="OTRA">Otra oficina (especificar)</option>
                </select>
                {oficina === 'OTRA' && (
                  <input
                    type="text"
                    required
                    value={customOficina}
                    onChange={(e) => setCustomOficina(e.target.value)}
                    placeholder="Nombre de la oficina..."
                    className="mt-1 w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                  />
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="mov-person-sel" className="font-label text-label-sm text-light-on-surface">
                  Persona Responsable
                </label>
                <select
                  id="mov-person-sel"
                  value={selectedPersonId}
                  onChange={(e) => handlePersonSelect(e.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nombres} {u.apellidos} · DNI {u.dni} ({u.oficina})
                    </option>
                  ))}
                  <option value="MANUAL">Otra persona (ingresar manualmente)</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="col-span-2 flex flex-col gap-1">
                  <label htmlFor="mov-person-name" className="font-label text-label-sm text-light-on-surface">
                    Nombre completo
                  </label>
                  <input
                    id="mov-person-name"
                    type="text"
                    required
                    value={personaNombre}
                    onChange={(e) => setPersonaNombre(e.target.value)}
                    placeholder="Nombre y apellidos"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-person-dni" className="font-label text-label-sm text-light-on-surface">
                    DNI
                  </label>
                  <input
                    id="mov-person-dni"
                    type="text"
                    value={personaDni}
                    onChange={(e) => setPersonaDni(e.target.value)}
                    placeholder="45891203"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-date" className="font-label text-label-sm text-light-on-surface">
                    Fecha
                  </label>
                  <input
                    id="mov-date"
                    type="text"
                    required
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="mov-doc" className="font-label text-label-sm text-light-on-surface">
                    N° Doc / Guía (opcional)
                  </label>
                  <input
                    id="mov-doc"
                    type="text"
                    value={documentoRef}
                    onChange={(e) => setDocumentoRef(e.target.value)}
                    placeholder={tipo === 'Ingreso' ? 'ING-2026-...' : 'EGR-2026-...'}
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-sm text-light-on-surface"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="mov-obs" className="font-label text-label-sm text-light-on-surface">
                  Observaciones
                </label>
                <textarea
                  id="mov-obs"
                  rows={2}
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Detalle de entrega, estado físico o referencia..."
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-sm text-light-on-surface resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className={`mt-1 w-full py-3 rounded-md font-label text-label-lg shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform inline-flex items-center justify-center gap-2 ${
                tipo === 'Ingreso'
                  ? 'bg-success text-on-success'
                  : 'bg-light-primary text-light-on-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {tipo === 'Ingreso' ? 'add_circle' : 'outbound'}
              </span>
              <span>
                {tipo === 'Ingreso' ? 'Confirmar Ingreso a Base General' : 'Confirmar Egreso a Oficina / Persona'}
              </span>
            </button>
          </form>
        </section>

        {/* Libro de Ingresos y Egresos */}
        <section
          aria-label="Libro de ingresos y egresos"
          className={`lg:col-span-7 flex flex-col gap-gutter-md ${
            mobileTab === 'ledger' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="bg-light-surface-container-lowest rounded-lg p-3.5 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                Libro de Ingresos y Egresos
              </h2>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40">
                {(['Todos', 'Ingreso', 'Egreso'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setLedgerTypeFilter(tab)}
                    className={`px-3 py-1 rounded-md font-label text-label-sm whitespace-nowrap ${
                      ledgerTypeFilter === tab
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {tab === 'Todos' ? 'Todos' : `${tab}s`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-gutter-sm">
              <div className="flex-1 flex items-center gap-2 bg-light-surface-container-low border border-light-outline-variant/60 rounded-md px-3 py-2">
                <span className="material-symbols-outlined text-[18px] text-light-outline">search</span>
                <input
                  type="search"
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  placeholder="Buscar por bien, PAT, serie, persona u oficina..."
                  className="w-full bg-transparent border-0 p-0 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:outline-none"
                />
              </div>
              <select
                aria-label="Filtrar movimientos por oficina"
                value={ledgerOfficeFilter}
                onChange={(e) => setLedgerOfficeFilter(e.target.value)}
                className="sm:w-48 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 font-body text-body-sm text-light-on-surface"
              >
                <option value="Todas">Oficina: Todas</option>
                {offices.map((o) => (
                  <option key={o.id} value={o.name}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredMovements.length === 0 ? (
            <div className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant/40 text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">
                No hay ingresos ni egresos que coincidan con la búsqueda.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {filteredMovements.map((mov) => {
                const isIngress = mov.tipo === 'Ingreso';
                return (
                  <article
                    key={mov.id}
                    className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-label text-label-sm">
                          <span className={isIngress ? 'text-success' : 'text-info'}>
                            {mov.tipo}
                          </span>
                          <span aria-hidden="true" className="text-light-outline">·</span>
                          <span className="text-light-on-surface-variant">{mov.subtipo}</span>
                          <span aria-hidden="true" className="text-light-outline">·</span>
                          <span className="font-mono text-light-primary tabular-nums">{mov.documentoRef}</span>
                        </div>
                        <h3 className="font-title text-title-sm text-light-on-surface truncate mt-0.5">
                          {mov.assetName}
                        </h3>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-headline text-title-md tabular-nums ${
                            isIngress ? 'text-success' : 'text-info'
                          }`}
                        >
                          {isIngress ? '+' : '-'}{mov.cantidad} ud{mov.cantidad === 1 ? '.' : 's.'}
                        </span>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {mov.fecha}
                        </p>
                      </div>
                    </div>

                    {/* Datos del bien */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-light-outline-variant/30 font-body text-body-sm">
                      <div>
                        <span className="text-light-on-surface-variant block">Código PAT</span>
                        <span className="font-mono text-light-primary tabular-nums">{mov.assetPat}</span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant block">N° Serie</span>
                        <span className="font-mono text-light-on-surface tabular-nums">{mov.assetSerial}</span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant block">Marca / Modelo</span>
                        <span className="text-light-on-surface truncate block">
                          {mov.assetBrand} {mov.assetModel}
                        </span>
                      </div>
                      <div>
                        <span className="text-light-on-surface-variant block">Categoría</span>
                        <span className="text-light-on-surface">{mov.assetCategory}</span>
                      </div>
                    </div>

                    {/* Oficina y Persona */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/30 font-body text-body-sm">
                      <div className="text-light-on-surface-variant">
                        Oficina: <strong className="text-light-on-surface">{mov.oficina}</strong>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        Persona: <strong className="text-light-on-surface">{mov.personaNombre}</strong>
                        {mov.personaDni && (
                          <span className="font-mono text-mono-sm ml-1 tabular-nums">
                            (DNI {mov.personaDni})
                          </span>
                        )}
                      </div>

                      {mov.assetId && assets.some((a) => a.id === mov.assetId) && (
                        <button
                          type="button"
                          onClick={() => navigate('ficha-bien', { assetId: mov.assetId })}
                          className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap shrink-0"
                        >
                          Ver bien →
                        </button>
                      )}
                    </div>

                    {mov.observaciones && (
                      <p className="font-body text-body-sm text-light-on-surface-variant italic">
                        {mov.observaciones}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
};
