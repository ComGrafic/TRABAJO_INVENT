import React, { useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { StatusBadge } from '../components/StatusBadge';
import { usePatrimonio } from '../context/PatrimonioContext';

export const ScannerView: React.FC = () => {
  const { assets, offices, moveAssetOffice, navigate } = usePatrimonio();

  const [flashlightOn, setFlashlightOn] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [foundAssetId, setFoundAssetId] = useState<string>(assets[0]?.id || 'asset-cpu-01');
  const [scanSource, setScanSource] = useState<'camera' | 'manual'>('camera');
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);
  const [movePanelOpen, setMovePanelOpen] = useState(false);
  const [targetOffice, setTargetOffice] = useState<string>(offices[0]?.name || 'Contabilidad');
  const [moveMessage, setMoveMessage] = useState<string | null>(null);

  const foundAsset = assets.find((a) => a.id === foundAssetId) || assets[0];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = manualQuery.trim().toLowerCase();
    if (!q) {
      setNotFoundMsg(null);
      return;
    }
    const match = assets.find(
      (a) =>
        a.pat.toLowerCase().includes(q) ||
        a.serial.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q)
    );
    if (match) {
      setFoundAssetId(match.id);
      setScanSource('manual');
      setNotFoundMsg(null);
      setMoveMessage(null);
    } else {
      setNotFoundMsg(`No se encontró ningún bien con el código "${manualQuery.trim()}".`);
    }
  };

  const handleConfirmMove = () => {
    if (!foundAsset) return;
    moveAssetOffice(foundAsset.id, targetOffice);
    setMovePanelOpen(false);
    setMoveMessage(`Bien ${foundAsset.pat} trasladado a oficina ${targetOffice}.`);
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Visor de cámara para escaneo */}
      <section
        aria-label="Visor de cámara para escaneo"
        className="relative w-full h-[380px] bg-dark-surface overflow-hidden shrink-0"
      >
        {/* Escena simulada del visor de cámara enfocando etiqueta patrimonial */}
        <div
          className={`absolute inset-0 transition-all duration-300 ${
            flashlightOn ? 'brightness-125' : 'brightness-90'
          }`}
        >
          <svg
            viewBox="0 0 800 420"
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="chassisGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1e2430" />
                <stop offset="55%" stopColor="#2c3444" />
                <stop offset="100%" stopColor="#12161f" />
              </linearGradient>
              <radialGradient id="torchGlow" cx="50%" cy="52%" r="48%">
                <stop offset="0%" stopColor={flashlightOn ? 'rgba(255,255,240,0.28)' : 'rgba(173,199,247,0.1)'} />
                <stop offset="100%" stopColor="rgba(18,19,22,0)" />
              </radialGradient>
            </defs>
            <rect width="800" height="420" fill="url(#chassisGrad)" />
            {/* Vent grid lines */}
            {Array.from({ length: 14 }).map((_, i) => (
              <line
                key={i}
                x1={60 + i * 52}
                y1="20"
                x2={30 + i * 52}
                y2="400"
                stroke="#ffffff"
                strokeOpacity="0.04"
                strokeWidth="2"
              />
            ))}
            {/* Asset chassis plate */}
            <rect x="190" y="95" width="420" height="230" rx="14" fill="#171b24" stroke="#3c4659" strokeWidth="2" />
            {/* Asset label sticker */}
            <rect x="275" y="148" width="250" height="122" rx="8" fill="#f8fafc" />
            <text x="292" y="172" fill="#1A365D" fontSize="13" fontWeight="700" fontFamily="sans-serif">
              OCTA · PATRIMONIO
            </text>
            {/* Barcode lines */}
            {[294, 300, 305, 312, 316, 323, 330, 335, 342, 349, 353, 360, 368, 372, 379, 386, 392, 399, 404, 412, 419, 424, 432, 438, 446, 452, 460, 466, 474, 480, 488, 495, 502].map(
              (x, idx) => (
                <rect
                  key={x}
                  x={x}
                  y="182"
                  width={idx % 3 === 0 ? 4 : idx % 2 === 0 ? 2.5 : 1.5}
                  height="52"
                  fill="#0f172a"
                />
              )
            )}
            <text x="400" y="254" textAnchor="middle" fill="#1A365D" fontSize="15" fontWeight="600" fontFamily="monospace">
              {foundAsset?.pat || 'PAT-2025-0142'}
            </text>
            <rect width="800" height="420" fill="url(#torchGlow)" />
          </svg>
        </div>

        <div className="absolute inset-0 bg-dark-surface/35" />

        {/* Top Overlay Bar */}
        <header className="absolute top-0 left-0 right-0 z-20 px-page-margin pt-4 pb-6 bg-gradient-to-b from-dark-surface/85 via-dark-surface/60 to-transparent flex items-center justify-between">
          <div>
            <h1 className="font-headline text-headline-md text-light-on-primary">Escanear código</h1>
            <p className="font-body text-body-sm text-light-on-primary/90">
              Apunta al código de barras o QR
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFlashlightOn((v) => !v)}
            aria-pressed={flashlightOn}
            aria-label={flashlightOn ? 'Desactivar linterna' : 'Activar linterna'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border transition-colors duration-state-change whitespace-nowrap ${
              flashlightOn
                ? 'bg-alert-orange text-light-on-primary border-alert-orange'
                : 'bg-dark-surface/80 text-light-on-primary border-light-on-primary/30 hover:bg-dark-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {flashlightOn ? 'flashlight_on' : 'flashlight_off'}
            </span>
            <span className="font-label text-label-sm">Linterna</span>
          </button>
        </header>

        {/* Marco de escaneo central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-6 pointer-events-none">
          <div className="relative w-64 h-40 rounded-md">
            <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-light-on-primary rounded-tl-sm" />
            <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-light-on-primary rounded-tr-sm" />
            <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-light-on-primary rounded-bl-sm" />
            <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-light-on-primary rounded-br-sm" />
            <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-0.5 bg-alert-orange" />
          </div>
          <span className="mt-3 px-3 py-1 rounded-full bg-dark-surface/85 text-light-on-primary font-mono text-mono-sm tabular-nums">
            Detectado: {foundAsset?.pat || 'PAT-2025-0142'}
          </span>
        </div>

        {/* Botón Ingresar código manualmente */}
        <div className="absolute bottom-4 left-0 right-0 px-page-margin flex justify-center z-20">
          <button
            type="button"
            onClick={() => setManualOpen((v) => !v)}
            className="inline-flex items-center justify-center gap-gutter-sm px-4 py-2 rounded-full bg-light-surface-container-lowest text-light-primary shadow-md hover:bg-light-surface-container-low active:scale-95 transition-transform whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              keyboard
            </span>
            <span className="font-label text-label-md">Ingresar código manualmente</span>
          </button>
        </div>
      </section>

      {/* Panel de ingreso manual */}
      {manualOpen && (
        <section className="px-page-margin pt-4">
          <form
            onSubmit={handleSearch}
            className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-sm"
          >
            <label htmlFor="manual-code-input" className="font-label text-label-md text-light-on-surface">
              Código patrimonial o N° de serie
            </label>
            <div className="flex items-center gap-gutter-sm">
              <input
                id="manual-code-input"
                type="text"
                value={manualQuery}
                onChange={(e) => setManualQuery(e.target.value)}
                placeholder="Ej. PAT-2025-0142"
                className="flex-1 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-95 whitespace-nowrap"
              >
                Buscar
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="font-body text-body-sm text-light-on-surface-variant">Códigos rápidos:</span>
              {assets.slice(0, 4).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    setManualQuery(a.pat);
                    setFoundAssetId(a.id);
                    setScanSource('manual');
                    setNotFoundMsg(null);
                    setMoveMessage(null);
                  }}
                  className="px-2 py-0.5 rounded-md bg-light-surface-container text-light-primary font-mono text-mono-sm hover:bg-light-primary-container/60"
                >
                  {a.pat}
                </button>
              ))}
            </div>
            {notFoundMsg && (
              <p className="font-body text-body-sm text-light-error bg-light-error-container/50 rounded-md px-3 py-2">
                {notFoundMsg}
              </p>
            )}
          </form>
        </section>
      )}

      {/* Resultado del bien encontrado */}
      {foundAsset && (
        <main className="px-page-margin pt-4 flex-1 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] text-success icon-filled">
                check_circle
              </span>
              <h2 className="font-title text-title-md text-light-on-surface">Bien encontrado</h2>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {scanSource === 'camera' ? 'Escaneo exitoso' : 'Búsqueda manual'}
            </span>
          </div>

          <article className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <AssetImage
                src={foundAsset.photo}
                alt={foundAsset.name}
                className="w-20 h-20 rounded-md object-cover bg-light-surface-container-low shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <StatusBadge status={foundAsset.status} showDot />
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    Stock: {foundAsset.stock}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface truncate">
                  {foundAsset.name}
                </h3>
                <p className="font-mono text-mono-md text-light-primary tabular-nums">
                  {foundAsset.pat}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  S/N: {foundAsset.serial} · {foundAsset.office}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm pt-2 border-t border-light-outline-variant/30">
              <button
                type="button"
                onClick={() => navigate('ficha-bien', { assetId: foundAsset.id })}
                className="inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  visibility
                </span>
                <span className="font-label text-label-sm text-center">Ver ficha</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('entrega', { assetId: foundAsset.id })}
                className="inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 hover:bg-light-surface-container active:scale-95 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  assignment_ind
                </span>
                <span className="font-label text-label-sm text-center">Entregar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTargetOffice(foundAsset.office);
                  setMovePanelOpen((v) => !v);
                  setMoveMessage(null);
                }}
                className="inline-flex flex-col items-center justify-center gap-1 px-2 py-2.5 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 hover:bg-light-surface-container active:scale-95 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  drive_file_move
                </span>
                <span className="font-label text-label-sm text-center">Mover oficina</span>
              </button>
            </div>

            {movePanelOpen && (
              <div className="bg-light-surface-container-low rounded-md p-3 border border-light-outline-variant/50 flex flex-col sm:flex-row sm:items-center gap-gutter-sm">
                <label htmlFor="scan-move-office" className="font-label text-label-sm text-light-on-surface shrink-0">
                  Oficina destino:
                </label>
                <select
                  id="scan-move-office"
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
                  className="px-3 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                >
                  Confirmar traslado
                </button>
              </div>
            )}

            {moveMessage && (
              <p
                role="status"
                className="font-body text-body-sm text-light-primary bg-light-primary-container/40 rounded-md px-3 py-2"
              >
                {moveMessage}
              </p>
            )}
          </article>
        </main>
      )}
    </div>
  );
};
