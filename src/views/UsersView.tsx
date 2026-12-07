import React, { useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { usePatrimonio } from '../context/PatrimonioContext';

function UserAvatar({
  nombres,
  apellidos,
  accentColor,
  size = 'md',
}: {
  nombres: string;
  apellidos: string;
  accentColor: string;
  size?: 'md' | 'lg';
}) {
  const initials = `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  const dim = size === 'lg' ? 'w-16 h-16 text-[20px]' : 'w-14 h-14 text-[17px]';
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: accentColor }}
      className={`${dim} rounded-full shrink-0 flex items-center justify-center text-white font-headline font-bold shadow-sm`}
    >
      {initials}
    </div>
  );
}

export const UsersView: React.FC = () => {
  const { users, offices, assets, deliveries, addUser, navigate } = usePatrimonio();

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [direccion, setDireccion] = useState('');
  const [correo, setCorreo] = useState('');
  const [profesion, setProfesion] = useState('');
  const [oficina, setOficina] = useState(offices[0]?.name || 'Contabilidad');

  const selectedUser = users.find((u) => u.id === selectedUserId);

  const userAssignedAssets = selectedUser
    ? assets.filter((a) => a.office.toLowerCase() === selectedUser.oficina.toLowerCase())
    : [];

  const userDeliveryRecords = selectedUser
    ? deliveries.filter((d) => d.responsable.dni === selectedUser.dni)
    : [];

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombres.trim() || !apellidos.trim()) return;
    addUser({
      dni: dni.trim() || String(Math.floor(40000000 + Math.random() * 9999999)),
      celular: phone.trim() || '990 000 000',
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      direccion: direccion.trim() || 'Lima, Perú',
      correo: correo.trim() || 'responsable@octa.pe',
      profesion: profesion.trim() || 'Personal Administrativo',
      oficina,
    });
    setDni('');
    setPhone('');
    setNombres('');
    setApellidos('');
    setDireccion('');
    setCorreo('');
    setProfesion('');
    setModalOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-4 pb-4 border-b border-light-outline-variant/40">
        <div className="flex items-center gap-gutter-md mb-3">
          <button
            type="button"
            onClick={() => navigate('oficinas')}
            aria-label="Volver a oficinas"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Usuarios Responsables
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Personal con bienes a su cargo
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full lg:w-auto inline-flex items-center justify-center gap-gutter-sm px-4 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            person_add
          </span>
          <span className="font-label text-label-lg">+ Agregar Usuario</span>
        </button>
      </header>

      {!selectedUser ? (
        <main className="px-page-margin pt-4 flex flex-col lg:grid lg:grid-cols-2 gap-gutter-md">
          {users.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setSelectedUserId(u.id)}
              className="w-full text-left bg-light-surface-container-lowest rounded-lg p-3.5 border border-light-outline-variant/40 shadow-sm flex items-center gap-gutter-md hover:border-light-primary/50 active:scale-[0.99] transition-transform"
            >
              <UserAvatar
                nombres={u.nombres}
                apellidos={u.apellidos}
                accentColor={u.accentColor}
              />
              <div className="flex-1 min-w-0">
                <h2 className="font-title text-title-md text-light-on-surface truncate">
                  {u.nombres} {u.apellidos}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  Oficina: {u.oficina}
                </p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container/60 text-light-primary font-label text-label-sm mt-1 tabular-nums">
                  {u.bienesCount} bienes a cargo
                </span>
              </div>
              <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0">
                chevron_right
              </span>
            </button>
          ))}
        </main>
      ) : (
        <section className="px-page-margin pt-4 flex flex-col gap-gutter-md">
          <button
            type="button"
            onClick={() => setSelectedUserId(null)}
            className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Todos los usuarios</span>
          </button>

          {/* Tarjeta de perfil */}
          <div className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <UserAvatar
                nombres={selectedUser.nombres}
                apellidos={selectedUser.apellidos}
                accentColor={selectedUser.accentColor}
                size="lg"
              />
              <div className="flex-1 min-w-0">
                <h2 className="font-headline text-headline-md text-light-on-surface truncate">
                  {selectedUser.nombres} {selectedUser.apellidos}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {selectedUser.profesion}
                </p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container/60 text-light-primary font-label text-label-sm mt-1">
                  Oficina: {selectedUser.oficina}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-light-outline-variant/30">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">DNI</dt>
                <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {selectedUser.dni}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Celular</dt>
                <dd className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {selectedUser.celular}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">Correo</dt>
                <dd className="font-body text-body-md text-light-on-surface">
                  {selectedUser.correo}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">Dirección</dt>
                <dd className="font-body text-body-md text-light-on-surface">
                  {selectedUser.direccion}
                </dd>
              </div>
            </dl>
          </div>

          <h3 className="font-title text-title-md text-light-on-surface">
            Historial de bienes a su cargo
          </h3>

          <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/40 shadow-sm divide-y divide-light-outline-variant/30">
            {userAssignedAssets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => navigate('ficha-bien', { assetId: asset.id })}
                className="w-full text-left p-3.5 flex items-center gap-gutter-md hover:bg-light-surface-container-low/60 transition-colors"
              >
                <AssetImage
                  src={asset.photo}
                  alt={asset.name}
                  className="w-12 h-12 rounded-md object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-info">{asset.status}</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {userDeliveryRecords[0]?.fecha || '26/11/2026'}
                    </span>
                  </div>
                  <h4 className="font-title text-title-sm text-light-on-surface truncate">
                    {asset.name}
                  </h4>
                  <p className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {asset.pat}
                  </p>
                </div>
              </button>
            ))}

            {userAssignedAssets.length === 0 && (
              <div className="p-5 text-center font-body text-body-sm text-light-on-surface-variant">
                Sin bienes asignados actualmente en la oficina {selectedUser.oficina}.
              </div>
            )}
          </div>
        </section>
      )}

      {/* Modal Agregar Usuario */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark-surface/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-[430px] max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest rounded-t-xl sm:rounded-xl p-5 flex flex-col gap-gutter-md shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Nuevo Usuario Responsable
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

            <form onSubmit={handleSaveUser} className="flex flex-col gap-gutter-sm">
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="u-form-dni" className="font-label text-label-md text-light-on-surface">
                    DNI
                  </label>
                  <input
                    id="u-form-dni"
                    type="text"
                    required
                    value={dni}
                    onChange={(e) => setDni(e.target.value)}
                    placeholder="Ej. 45891203"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="u-form-phone" className="font-label text-label-md text-light-on-surface">
                    Celular
                  </label>
                  <input
                    id="u-form-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="987 654 321"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-mono text-mono-md text-light-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="u-form-names" className="font-label text-label-md text-light-on-surface">
                    Nombres
                  </label>
                  <input
                    id="u-form-names"
                    type="text"
                    required
                    value={nombres}
                    onChange={(e) => setNombres(e.target.value)}
                    placeholder="Nombres"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="u-form-last" className="font-label text-label-md text-light-on-surface">
                    Apellidos
                  </label>
                  <input
                    id="u-form-last"
                    type="text"
                    required
                    value={apellidos}
                    onChange={(e) => setApellidos(e.target.value)}
                    placeholder="Apellidos"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="u-form-addr" className="font-label text-label-md text-light-on-surface">
                  Dirección
                </label>
                <input
                  id="u-form-addr"
                  type="text"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Dirección domiciliaria"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="u-form-email" className="font-label text-label-md text-light-on-surface">
                  Correo
                </label>
                <input
                  id="u-form-email"
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="usuario@octa.pe"
                  className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <label htmlFor="u-form-prof" className="font-label text-label-md text-light-on-surface">
                    Profesión
                  </label>
                  <input
                    id="u-form-prof"
                    type="text"
                    value={profesion}
                    onChange={(e) => setProfesion(e.target.value)}
                    placeholder="Cargo o profesión"
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="u-form-office" className="font-label text-label-md text-light-on-surface">
                    Oficina asignada
                  </label>
                  <select
                    id="u-form-office"
                    value={oficina}
                    onChange={(e) => setOficina(e.target.value)}
                    className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface"
                  >
                    {offices.map((o) => (
                      <option key={o.id} value={o.name}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm"
              >
                Guardar Usuario
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
