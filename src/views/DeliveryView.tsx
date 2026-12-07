import React, { useMemo, useRef, useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { StatusBadge } from '../components/StatusBadge';
import { usePatrimonio } from '../context/PatrimonioContext';
import { DELIVERER_OPTIONS } from '../data/initialData';
import type { DeliveryItem, DeliveryRecord } from '../types';

interface KitSlot {
  slot: string;
  pat: string;
  serie: string;
  detalle: string;
  especificaciones: string;
  color: string;
  estado: 'Disponible' | 'Asignado';
  condicion: 'Nuevo' | 'Bueno' | 'Regular' | 'Deteriorado';
  included: boolean;
}

const DEFAULT_KIT_SLOTS: KitSlot[] = [
  {
    slot: 'CPU',
    pat: 'PAT-2025-0142',
    serie: 'DL7010X992A',
    detalle: 'Dell OptiPlex 7010 SFF',
    especificaciones: 'Proc: Intel Core i7-13700 · RAM: 16 GB · Disco: 512 GB NVMe · Video: Intel UHD 770 · Placa: Dell Q670 · SO: Win 11 Pro',
    color: 'Negro',
    estado: 'Disponible',
    condicion: 'Nuevo',
    included: true,
  },
  {
    slot: 'Monitor',
    pat: 'PAT-2025-0218',
    serie: 'LGM27IPS884',
    detalle: 'Monitor LG 27" IPS',
    especificaciones: 'Serie: LGM27IPS884 · Cód. Pat.: PAT-2025-0218 (27", IPS, FHD)',
    color: 'Negro',
    estado: 'Disponible',
    condicion: 'Bueno',
    included: true,
  },
  {
    slot: 'UPS',
    pat: 'PAT-2024-0881',
    serie: 'APC1200VA441',
    detalle: 'APC Back-UPS 1200VA',
    especificaciones: 'Serie: APC1200VA441 · Cód. Pat.: PAT-2024-0881 (1200 VA)',
    color: 'Negro',
    estado: 'Disponible',
    condicion: 'Bueno',
    included: true,
  },
  {
    slot: 'Escritorio',
    pat: 'PAT-2025-0304',
    serie: 'ESC-RB-150',
    detalle: 'Escritorio Ejecutivo',
    especificaciones: 'Cód. Pat.: PAT-2025-0304 · Color: Roble natural · Dim: 150x70x75 cm',
    color: 'Roble natural',
    estado: 'Disponible',
    condicion: 'Nuevo',
    included: true,
  },
  {
    slot: 'Silla',
    pat: 'PAT-2025-0412',
    serie: 'SIL-ERG-092',
    detalle: 'Silla Ergonómica Mesh',
    especificaciones: 'Cód. Pat.: PAT-2025-0412 · Color: Negro · Tipo: Silla · Material: Giratoria',
    color: 'Negro',
    estado: 'Disponible',
    condicion: 'Nuevo',
    included: true,
  },
];

function formatDateInputToDisplay(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const DeliveryView: React.FC = () => {
  const { assets, selectedAssetId, offices, users, recordDelivery, navigate } = usePatrimonio();

  const [mode, setMode] = useState<'single' | 'kit'>('single');

  // Single mode state
  const [singleAssetId, setSingleAssetId] = useState<string>(selectedAssetId || assets[0]?.id || '');
  const singleAsset = useMemo(
    () => assets.find((a) => a.id === singleAssetId) || assets[0],
    [assets, singleAssetId]
  );
  const [singleOffice, setSingleOffice] = useState<string>(offices[2]?.name || 'Contabilidad');
  const [singleUserIdx, setSingleUserIdx] = useState<number>(0);
  const [deliveryDate, setDeliveryDate] = useState<string>('2026-11-26');
  const [deliveryQty, setDeliveryQty] = useState<number>(1);
  const [singleNotes, setSingleNotes] = useState<string>(
    'Se entrega equipo operativo con cable de corriente y periféricos sellados para puesto asignado.'
  );
  const [hasSignature, setHasSignature] = useState<boolean>(true);
  const [confirmedCheck, setConfirmedCheck] = useState<boolean>(true);
  const [singleConfirmedActa, setSingleConfirmedActa] = useState<string | null>(null);

  // Canvas signature support
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnCustomSig, setDrawnCustomSig] = useState(false);

  // Kit mode state
  const [kitUserIdx, setKitUserIdx] = useState<number>(0);
  const [kitDelivIdx, setKitDelivIdx] = useState<number>(0);
  const [kitItems, setKitItems] = useState<KitSlot[]>(DEFAULT_KIT_SLOTS);
  const [kitNotes, setKitNotes] = useState<string>(
    'Se hace entrega de kit completo operativo con cables de alimentación, HDMI y accesorios verificados.'
  );
  const [kitConfirmedActa, setKitConfirmedActa] = useState<string | null>(null);

  const singleUser = users[singleUserIdx] || users[0];
  const kitUser = users[kitUserIdx] || users[0];
  const kitDeliverer = DELIVERER_OPTIONS[kitDelivIdx] || DELIVERER_OPTIONS[0];
  const activeKitItems = kitItems.filter((i) => i.included);

  const generateActaId = () =>
    `ACTA-2026-${String(Math.floor(100 + Math.random() * 899)).padStart(4, '0')}`;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#1A365D';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
    setDrawnCustomSig(true);
    setHasSignature(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (drawnCustomSig) {
      setDrawnCustomSig(false);
      setHasSignature(false);
    } else {
      setHasSignature((v) => !v);
    }
  };

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleAsset || !singleUser) return;
    const actaId = generateActaId();
    const specsSummary = singleAsset.specs.map((s) => `${s.label}: ${s.value}`).join(' · ');
    const record: DeliveryRecord = {
      acta: actaId,
      fecha: formatDateInputToDisplay(deliveryDate),
      tipoEntrega: `Entrega Individual (${deliveryQty} ud.)`,
      responsable: {
        dni: singleUser.dni,
        nombres: singleUser.nombres,
        apellidos: singleUser.apellidos,
        direccion: singleUser.direccion,
        correo: singleUser.correo,
        celular: singleUser.celular,
        profesion: singleUser.profesion,
        oficina: singleOffice,
      },
      quienEntrega: DELIVERER_OPTIONS[0],
      observaciones: singleNotes,
      items: [
        {
          tipo: singleAsset.category,
          pat: singleAsset.pat,
          serie: singleAsset.serial,
          detalle: singleAsset.name,
          especificaciones: specsSummary || 'Entrega individual verificada',
          color: 'Negro',
          condicion: 'Bueno',
        },
      ],
    };
    recordDelivery(record, [singleAsset.pat]);
    setSingleConfirmedActa(actaId);
  };

  const handleKitPatChange = (idx: number, nextValue: string) => {
    const matched = assets.find(
      (a) =>
        a.pat.toLowerCase() === nextValue.trim().toLowerCase() ||
        a.serial.toLowerCase() === nextValue.trim().toLowerCase()
    );
    setKitItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (matched) {
          return {
            ...item,
            pat: matched.pat,
            serie: matched.serial,
            detalle: matched.name,
            especificaciones: matched.specs.map((s) => `${s.label}: ${s.value}`).join(' · '),
          };
        }
        return { ...item, pat: nextValue };
      })
    );
  };

  const handleKitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitUser || activeKitItems.length === 0) return;
    const actaId = generateActaId();
    const today = new Date();
    const formattedDate = `${String(today.getDate()).padStart(2, '0')}/${String(
      today.getMonth() + 1
    ).padStart(2, '0')}/${today.getFullYear()}`;

    const items: DeliveryItem[] = activeKitItems.map((it) => ({
      tipo: it.slot,
      pat: it.pat,
      serie: it.serie,
      detalle: it.detalle,
      especificaciones: it.especificaciones,
      color: it.color,
      condicion: it.condicion,
    }));

    const record: DeliveryRecord = {
      acta: actaId,
      fecha: formattedDate,
      tipoEntrega: `Kit Completo (${items.length} bienes)`,
      responsable: {
        dni: kitUser.dni,
        nombres: kitUser.nombres,
        apellidos: kitUser.apellidos,
        direccion: kitUser.direccion,
        correo: kitUser.correo,
        celular: kitUser.celular,
        profesion: kitUser.profesion,
        oficina: kitUser.oficina,
      },
      quienEntrega: kitDeliverer,
      observaciones: kitNotes,
      items,
    };

    recordDelivery(
      record,
      items.map((it) => it.pat)
    );
    setKitItems((prev) => prev.map((it) => (it.included ? { ...it, estado: 'Asignado' } : it)));
    setKitConfirmedActa(actaId);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin py-3.5 border-b border-light-outline-variant/40 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={() => navigate('ficha-bien')}
            aria-label="Volver a la ficha del bien"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container active:scale-95 transition-transform shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">
              Entrega de Bienes
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
              Individual o Kit Completo
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('historial')}
          className="px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shrink-0 hover:opacity-90 whitespace-nowrap"
        >
          Historial
        </button>
      </header>

      {/* Selector de modo de entrega */}
      <div className="px-page-margin pt-4">
        <div
          role="tablist"
          aria-label="Tipo de entrega"
          className="grid grid-cols-2 gap-gutter-xs p-1 rounded-lg bg-light-surface-container border border-light-outline-variant/40"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'single'}
            onClick={() => setMode('single')}
            className={`py-2 px-2 rounded-md font-label text-label-sm text-center transition-colors ${
              mode === 'single'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Entrega Individual
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'kit'}
            onClick={() => setMode('kit')}
            className={`py-2 px-2 rounded-md font-label text-label-sm text-center transition-colors ${
              mode === 'kit'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Kit Completo / PC
          </button>
        </div>
      </div>

      {/* MODO 1: ENTREGA INDIVIDUAL */}
      {mode === 'single' && singleAsset && (
        <form onSubmit={handleSingleSubmit} className="px-page-margin pt-4 flex flex-col gap-gutter-lg max-w-[760px]">
          <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">Bien a entregar</h2>
              <StatusBadge status={singleConfirmedActa ? 'Asignado' : singleAsset.status} showDot />
            </div>

            <div className="flex items-center gap-gutter-md bg-light-surface-container-low rounded-md p-2.5 border border-light-outline-variant/40">
              <AssetImage
                src={singleAsset.photo}
                alt={singleAsset.name}
                className="w-14 h-14 rounded-md object-cover bg-light-surface-container-lowest shrink-0"
              />
              <div className="flex-1 min-w-0">
                <label htmlFor="select-asset" className="sr-only">
                  Seleccionar bien
                </label>
                <select
                  id="select-asset"
                  value={singleAsset.id}
                  onChange={(e) => {
                    setSingleAssetId(e.target.value);
                    setSingleConfirmedActa(null);
                  }}
                  className="w-full bg-transparent border-0 p-0 font-title text-title-sm text-light-on-surface focus:outline-none focus:ring-0"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                  {singleAsset.pat} · Stock: {singleAsset.stock} uds.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-light-on-surface">Datos de asignación</h2>

            <div className="flex flex-col gap-1">
              <label htmlFor="select-office" className="font-label text-label-md text-light-on-surface">
                Oficina destino
              </label>
              <select
                id="select-office"
                value={singleOffice}
                onChange={(e) => setSingleOffice(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              >
                {offices.map((o) => (
                  <option key={o.id} value={o.name}>
                    {o.name} · {o.location}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="select-user" className="font-label text-label-md text-light-on-surface">
                Usuario responsable
              </label>
              <select
                id="select-user"
                value={singleUserIdx}
                onChange={(e) => setSingleUserIdx(Number(e.target.value))}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              >
                {users.map((u, idx) => (
                  <option key={u.id} value={idx}>
                    {u.nombres} {u.apellidos} ({u.profesion})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <label htmlFor="delivery-date" className="font-label text-label-md text-light-on-surface">
                  Fecha de entrega
                </label>
                <input
                  id="delivery-date"
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface tabular-nums"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="delivery-qty" className="font-label text-label-md text-light-on-surface">
                  Cantidad
                </label>
                <input
                  id="delivery-qty"
                  type="number"
                  min={1}
                  max={Math.max(1, singleAsset.stock)}
                  value={deliveryQty}
                  onChange={(e) => setDeliveryQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="delivery-notes" className="font-label text-label-md text-light-on-surface">
                Observaciones
              </label>
              <textarea
                id="delivery-notes"
                rows={3}
                value={singleNotes}
                onChange={(e) => setSingleNotes(e.target.value)}
                className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 p-3 font-body text-body-md text-light-on-surface"
              />
            </div>
          </section>

          <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Firma de conformidad</h2>
              <button
                type="button"
                onClick={handleClearSignature}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                {hasSignature ? 'Limpiar firma' : 'Restaurar firma'}
              </button>
            </div>

            <div className="relative rounded-md bg-light-surface-container-low border border-dashed border-light-outline-variant p-3 flex flex-col items-center justify-center h-28 overflow-hidden">
              <canvas
                ref={canvasRef}
                width={320}
                height={76}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="absolute inset-0 w-full h-full cursor-crosshair touch-none z-10"
              />
              {!drawnCustomSig && (
                <svg
                  width="180"
                  height="56"
                  viewBox="0 0 180 56"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-label="Firma manuscrita del receptor"
                  className={`transition-opacity ${hasSignature ? 'opacity-100' : 'opacity-0'}`}
                >
                  <path
                    d="M14 42C24 20 34 10 38 38C41 52 52 16 64 26C72 33 76 42 86 34C96 26 108 18 118 32C124 40 138 32 164 28"
                    stroke="#1A365D"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              <span className="font-body text-body-sm text-light-on-surface-variant pointer-events-none">
                {singleUser?.nombres} {singleUser?.apellidos} · DNI {singleUser?.dni}
              </span>
            </div>

            <label className="flex items-start gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={confirmedCheck}
                onChange={(e) => setConfirmedCheck(e.target.checked)}
                className="mt-0.5 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span className="font-body text-body-sm text-light-on-surface">
                Confirmo la recepción física del bien patrimonial en óptimas condiciones de funcionamiento.
              </span>
            </label>
          </section>

          {singleConfirmedActa && (
            <div
              role="status"
              className="rounded-lg p-3.5 bg-info-container text-on-info-container flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                  task_alt
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-md">Entrega confirmada ({singleConfirmedActa})</span>
                  <span className="font-body text-body-sm">
                    El bien cambió a estado <strong>Asignado</strong> y se registró en el historial permanente.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('acta', { actaId: singleConfirmedActa })}
                className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  description
                </span>
                <span>Ver Ficha de Entrega / Acta</span>
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={!confirmedCheck}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-5 py-3.5 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-lg">Confirmar Entrega</span>
          </button>
        </form>
      )}

      {/* MODO 2: KIT COMPLETO / PC */}
      {mode === 'kit' && (
        <form
          onSubmit={handleKitSubmit}
          className="px-page-margin pt-4 flex flex-col gap-gutter-lg lg:grid lg:grid-cols-12 lg:gap-gutter-xl lg:items-start"
        >
          <div className="flex flex-col gap-gutter-lg lg:col-span-7">
            {/* Paso 1: Usuario Responsable */}
            <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm pb-2 border-b border-light-outline-variant/30">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                  1
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">Usuario Responsable</h2>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="kit-user-select" className="font-label text-label-md text-light-on-surface">
                  Seleccionar responsable
                </label>
                <select
                  id="kit-user-select"
                  value={kitUserIdx}
                  onChange={(e) => setKitUserIdx(Number(e.target.value))}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
                >
                  {users.map((u, idx) => (
                    <option key={u.id} value={idx}>
                      {u.nombres} {u.apellidos} · DNI {u.dni}
                    </option>
                  ))}
                </select>
              </div>

              {kitUser && (
                <div className="rounded-md bg-light-surface-container-low p-3 border border-light-outline-variant/40 grid grid-cols-2 gap-x-gutter-md gap-y-1 font-body text-body-sm">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">DNI: </span>
                    <span className="font-mono text-mono-sm tabular-nums">{kitUser.dni}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Oficina: </span>
                    <span>{kitUser.oficina}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Nombres y Apellidos:{' '}
                    </span>
                    <span>
                      {kitUser.nombres} {kitUser.apellidos}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Dirección: </span>
                    <span>{kitUser.direccion}</span>
                  </div>
                  <div className="truncate">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Correo: </span>
                    <span>{kitUser.correo}</span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">Celular: </span>
                    <span className="font-mono text-mono-sm tabular-nums">{kitUser.celular}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Profesión: </span>
                    <span>{kitUser.profesion}</span>
                  </div>
                </div>
              )}
            </section>

            {/* Paso 2: Quien Entrega */}
            <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm pb-2 border-b border-light-outline-variant/30">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                  2
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">Quien Entrega</h2>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="kit-deliverer-select" className="font-label text-label-md text-light-on-surface">
                  Admin o Encargado
                </label>
                <select
                  id="kit-deliverer-select"
                  value={kitDelivIdx}
                  onChange={(e) => setKitDelivIdx(Number(e.target.value))}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
                >
                  {DELIVERER_OPTIONS.map((d, idx) => (
                    <option key={d.dni} value={idx}>
                      {d.nombres} · {d.cargo} (DNI {d.dni})
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Paso 3 y 4: Bienes del Kit */}
            <section className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm pb-2 border-b border-light-outline-variant/30">
                <div className="flex items-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                    3
                  </span>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Bienes del Kit y Condición
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('escanear')}
                  className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    qr_code_scanner
                  </span>
                  <span>Escanear</span>
                </button>
              </div>

              <div className="flex flex-col gap-gutter-md">
                {kitItems.map((item, idx) =>
                  !item.included ? (
                    <div
                      key={item.slot}
                      className="rounded-md bg-light-surface-container-low p-3 border border-dashed border-light-outline-variant flex items-center justify-between"
                    >
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {item.slot} omitido del kit
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setKitItems((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, included: true } : it))
                          )
                        }
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        Restaurar
                      </button>
                    </div>
                  ) : (
                    <div
                      key={item.slot}
                      className="rounded-md bg-light-surface-container-low p-3 border border-light-outline-variant/50 flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-label text-label-sm text-light-primary">
                              {item.slot}
                            </span>
                            <StatusBadge status={item.estado} />
                          </div>
                          <p className="font-title text-title-sm text-light-on-surface truncate mt-0.5">
                            {item.detalle}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {item.pat} · S/N: {item.serie}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setKitItems((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, included: false } : it))
                            )
                          }
                          className="font-label text-label-sm text-light-error hover:underline shrink-0"
                        >
                          Quitar
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-gutter-xs">
                        <input
                          type="text"
                          value={item.pat}
                          onChange={(e) => handleKitPatChange(idx, e.target.value)}
                          aria-label={`Buscar PAT o Serie de ${item.slot}`}
                          placeholder="PAT o Serie..."
                          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/60 px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface"
                        />
                        <select
                          value={item.condicion}
                          onChange={(e) =>
                            setKitItems((prev) =>
                              prev.map((it, i) =>
                                i === idx
                                  ? {
                                      ...it,
                                      condicion: e.target.value as KitSlot['condicion'],
                                    }
                                  : it
                              )
                            )
                          }
                          aria-label={`Condición de ${item.slot}`}
                          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant/60 px-2.5 py-1.5 font-body text-body-sm text-light-on-surface"
                        >
                          <option value="Nuevo">Nuevo</option>
                          <option value="Bueno">Bueno</option>
                          <option value="Regular">Regular</option>
                          <option value="Deteriorado">Deteriorado</option>
                        </select>
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant/30">
                <label htmlFor="kit-observations" className="font-label text-label-md text-light-on-surface">
                  4. Observaciones del Kit
                </label>
                <textarea
                  id="kit-observations"
                  rows={3}
                  value={kitNotes}
                  onChange={(e) => setKitNotes(e.target.value)}
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 p-3 font-body text-body-md text-light-on-surface"
                />
              </div>
            </section>
          </div>

          {/* Columna derecha en PC: Resumen del Kit en vivo + Confirmar */}
          <div className="flex flex-col gap-gutter-lg lg:col-span-5 lg:sticky lg:top-24">
            <section
              aria-label="Resumen del Kit en vivo"
              className="hidden lg:flex lg:flex-col gap-gutter-md bg-light-surface-container-lowest rounded-lg p-4 border border-light-primary/25 shadow-sm"
            >
              <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/30">
                <h2 className="font-title text-title-md text-light-primary">
                  Resumen del Kit en vivo
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums whitespace-nowrap">
                  {activeKitItems.length} bienes
                </span>
              </div>
              <ul className="flex flex-col gap-2 text-body-sm">
                {activeKitItems.map((i) => (
                  <li
                    key={i.slot}
                    className="flex items-center justify-between gap-2 py-1.5 border-b border-light-outline-variant/25 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-sm text-light-on-surface truncate">
                        {i.slot}: {i.detalle}
                      </p>
                      <p className="font-mono text-mono-sm text-light-primary tabular-nums">{i.pat}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-label text-label-sm shrink-0">
                      {i.condicion}
                    </span>
                  </li>
                ))}
                {activeKitItems.length === 0 && (
                  <li className="font-body text-body-sm text-light-on-surface-variant py-2">
                    Restaura al menos un bien para confirmar la entrega del kit.
                  </li>
                )}
              </ul>
            </section>

            {kitConfirmedActa && (
              <div
                role="status"
                className="rounded-lg p-3.5 bg-success-container text-on-success-container flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                    task_alt
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-md">Kit Completo Entregado</span>
                    <span className="font-body text-body-sm">
                      {kitConfirmedActa} · {activeKitItems.length} bienes asignados a {kitUser?.nombres}{' '}
                      {kitUser?.apellidos}. Se actualizó el stock disponible.
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => navigate('acta', { actaId: kitConfirmedActa })}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm text-center"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      description
                    </span>
                    <span>Ver Ficha / Acta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('historial')}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-primary/40 font-label text-label-sm text-center"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      history
                    </span>
                    <span>Historial</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={activeKitItems.length === 0}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-5 py-3.5 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-lg">5. Confirmar Entrega del Kit</span>
            </button>
          </div>
        </form>
      )}
    </>
  );
};
