import React, { useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { StatusBadge } from '../components/StatusBadge';
import { usePatrimonio } from '../context/PatrimonioContext';

export const OfficesView: React.FC = () => {
  const { offices, assets, isAdmin, addOffice, navigate } = usePatrimonio();

  const [selectedOfficeId, setSelectedOfficeId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [officeName, setOfficeName] = useState('');
  const [officeResp, setOfficeResp] = useState('');
  const [officeLoc, setOfficeLoc] = useState('');

  const selectedOffice = offices.find((o) => o.id === selectedOfficeId);
  const officeAssets = selectedOffice
    ? assets.filter((a) => a.office.toLowerCase() === selectedOffice.name.toLowerCase())
    : [];

  const handleSaveOffice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!officeName.trim()) return;
    addOffice({
      name: officeName.trim(),
      responsable: officeResp.trim() || 'Por asignar',
      location: officeLoc.trim() || 'Sede Central',
    });
    setOfficeName('');
    setOfficeResp('');
    setOfficeLoc('');
    setModalOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-5 pb-4 border-b border-light-outline-variant/40">
        <div className="flex items-center justify-between gap-gutter-sm mb-3">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">Oficinas</h1>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {offices.length} oficinas registradas
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('usuarios')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 hover:bg-light-primary-container/40 transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              group
            </span>
            <span className="font-label text-label-md">Responsables</span>
          </button>
        </div>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-gutter-sm px-4 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_business
            </span>
            <span className="font-label text-label-lg">+ Agregar Oficina</span>
          </button>
        ) : (
          <div className="mt-2 rounded-md px-3 py-2 bg-light-surface-container text-light-on-surface-variant font-body text-body-sm">
            Vista de solo lectura · Solo el Administrador puede agregar o editar oficinas.
          </div>
        )}
      </header>

      {!selectedOffice ? (
        <main className="px-page-margin pt-4 flex flex-col lg:grid lg:grid-cols-2 gap-gutter-md">
          {offices.map((office) => {
            const matchedCount = assets.filter(
              (a) => a.office.toLowerCase() === office.name.toLowerCase()
            ).length;
            const displayCount = Math.max(office.count, matchedCount);
            return (
              <button
                key={office.id}
                type="button"
                onClick={() => setSelectedOfficeId(office.id)}
                className="w-full text-left bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex items-center gap-gutter-md hover:border-light-primary/50 active:scale-[0.99] transition-transform"
              >
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-md bg-light-primary-container/60 text-light-primary shrink-0">
                  <span className="material-symbols-outlined text-[24px]">{office.icon}</span>
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <h2 className="font-title text-title-md text-light-on-surface truncate">
                      {office.name}
                    </h2>
                    <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-light-surface-container text-light-primary tabular-nums shrink-0 whitespace-nowrap">
                      {displayCount} bienes
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    Resp: {office.responsable}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {office.location}
                  </p>
                </div>
                <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0">
                  chevron_right
                </span>
              </button>
            );
          })}
        </main>
      ) : (
        <section className="px-page-margin pt-4 flex flex-col gap-gutter-md">
          <button
            type="button"
            onClick={() => setSelectedOfficeId(null)}
            className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Todas las oficinas</span>
          </button>

          <div className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {selectedOffice.name}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Responsable: {selectedOffice.responsable} · {selectedOffice.location}
            </p>
          </div>

          <h3 className="font-title text-title-sm text-light-on-surface">
            Bienes asignados a esta oficina
          </h3>

          <div className="flex flex-col gap-gutter-sm">
            {officeAssets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => navigate('ficha-bien', { assetId: asset.id })}
                className="w-full text-left bg-light-surface-container-lowest rounded-lg p-3 border border-light-outline-variant/40 shadow-sm flex items-center gap-gutter-md hover:border-light-primary/50"
              >
                <AssetImage
                  src={asset.photo}
                  alt={asset.name}
                  className="w-16 h-16 rounded-md object-cover bg-light-surface-container-low shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-title text-title-sm text-light-on-surface truncate">
                    {asset.name}
                  </h4>
                  <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {asset.pat}
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={asset.status} />
                  </div>
                </div>
                <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0">
                  chevron_right
                </span>
              </button>
            ))}

            {officeAssets.length === 0 && (
              <div className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant/40 text-center flex flex-col items-center gap-2">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Aún no hay bienes individuales registrados en esta oficina.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('entrega')}
                  className="px-4 py-2 rounded-md bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
                >
                  Asignar bien mediante entrega
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Modal Agregar Oficina */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark-surface/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[430px] bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-5 flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Nueva Oficina
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar"
                className="w-9 h-9 rounded-full bg-light-surface-container-low inline-flex items-center justify-center text-light-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveOffice} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <label htmlFor="office-name-input" className="font-label text-label-md text-light-on-surface">
                  Nombre de la oficina
                </label>
                <input
                  id="office-name-input"
                  type="text"
                  required
                  value={officeName}
                  onChange={(e) => setOfficeName(e.target.value)}
                  placeholder="Ej. Recursos Humanos"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="office-resp-input" className="font-label text-label-md text-light-on-surface">
                  Responsable
                </label>
                <input
                  id="office-resp-input"
                  type="text"
                  value={officeResp}
                  onChange={(e) => setOfficeResp(e.target.value)}
                  placeholder="Ej. Ana Torres"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="office-loc-input" className="font-label text-label-md text-light-on-surface">
                  Ubicación
                </label>
                <input
                  id="office-loc-input"
                  type="text"
                  value={officeLoc}
                  onChange={(e) => setOfficeLoc(e.target.value)}
                  placeholder="Ej. Piso 2 · Oficina 205"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2.5 font-body text-body-md text-light-on-surface"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm"
              >
                Guardar Oficina
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
