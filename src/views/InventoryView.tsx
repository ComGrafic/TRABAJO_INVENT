import React, { useMemo, useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { NewCategoryModal } from '../components/NewCategoryModal';
import { StatusBadge } from '../components/StatusBadge';
import { usePatrimonio } from '../context/PatrimonioContext';

function escapeCsvCell(val: string): string {
  return `"${val.replace(/"/g, '""')}"`;
}

export const InventoryView: React.FC = () => {
  const {
    isAdmin,
    assets,
    offices,
    selectedAssetId,
    setSelectedAssetId,
    inventorySearch,
    setInventorySearch,
    inventoryCategory,
    setInventoryCategory,
    categorySummaries,
    stockTotals,
    navigate,
  } = usePatrimonio();

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [officeFilter, setOfficeFilter] = useState<string>('Todas');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  const chipCategories = useMemo(() => {
    const base = ['Todos', 'CPU', 'Monitores', 'UPS', 'Impresoras', 'Escritorios', 'Sillas'];
    const dynamic = categorySummaries
      .map((c) => c.name)
      .filter((name) => !base.includes(name));
    return [...base, ...dynamic];
  }, [categorySummaries]);

  const normalizeForFilter = (cat: string) => {
    if (cat === 'Monitor') return 'Monitores';
    if (cat === 'Impresora') return 'Impresoras';
    if (cat === 'Escritorio') return 'Escritorios';
    if (cat === 'Silla') return 'Sillas';
    return cat;
  };

  const filteredAssets = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    return assets.filter((a) => {
      const catMatch =
        inventoryCategory === 'Todos' ||
        normalizeForFilter(a.category) === inventoryCategory ||
        a.category === inventoryCategory;
      const officeMatch =
        officeFilter === 'Todas' || a.office.toLowerCase() === officeFilter.toLowerCase();
      const statusMatch = statusFilter === 'Todos' || a.status === statusFilter;
      const hay = `${a.name} ${a.pat} ${a.serial} ${a.office} ${a.brand} ${a.model}`.toLowerCase();
      const qMatch = !q || hay.includes(q);
      return catMatch && officeMatch && statusMatch && qMatch;
    });
  }, [assets, inventoryCategory, inventorySearch, officeFilter, statusFilter]);

  const filteredUnits = useMemo(
    () => filteredAssets.reduce((sum, a) => sum + a.stock, 0),
    [filteredAssets]
  );

  const selectedAsset =
    filteredAssets.find((a) => a.id === selectedAssetId) ||
    filteredAssets[0] ||
    assets[0];

  const exportGeneralDatabaseCsv = () => {
    const headers = [
      'Código Patrimonial',
      'Nombre del Bien',
      'Categoría',
      'Marca',
      'Modelo',
      'N° Serie',
      'Oficina Actual',
      'Estado',
      'Stock Unidades',
      'Stock Mínimo',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filteredAssets.map((a) =>
        [
          a.pat,
          a.name,
          a.category,
          a.brand,
          a.model,
          a.serial,
          a.office,
          a.status,
          String(a.stock),
          String(a.minStock),
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'base_datos_general_bienes_octa.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-5 pb-3 border-b border-light-outline-variant/40">
        <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Base de Datos General
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              {stockTotals.totalRecords} fichas registradas · {stockTotals.total.toLocaleString('en-US')} unidades totales en sistema
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('movimientos')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                swap_horiz
              </span>
              <span>Ingresos / Egresos</span>
            </button>
            <button
              type="button"
              onClick={exportGeneralDatabaseCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                download
              </span>
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* Resumen General en vivo */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-xs bg-light-surface-container-low rounded-md p-2.5 mb-3 border border-light-outline-variant/40">
          <div className="px-2 py-1">
            <p className="font-label text-label-sm text-light-on-surface-variant">Total General</p>
            <p className="font-headline text-title-md text-light-primary tabular-nums">
              {stockTotals.total.toLocaleString('en-US')} uds.
            </p>
          </div>
          <div className="px-2 py-1 lg:border-l border-light-outline-variant/40">
            <p className="font-label text-label-sm text-light-on-surface-variant">Disponibles</p>
            <p className="font-headline text-title-md text-success tabular-nums">
              {stockTotals.disponibles.toLocaleString('en-US')} uds.
            </p>
          </div>
          <div className="px-2 py-1 lg:border-l border-light-outline-variant/40">
            <p className="font-label text-label-sm text-light-on-surface-variant">En Oficinas</p>
            <p className="font-headline text-title-md text-info tabular-nums">
              {stockTotals.asignados.toLocaleString('en-US')} uds.
            </p>
          </div>
          <div className="px-2 py-1 lg:border-l border-light-outline-variant/40">
            <p className="font-label text-label-sm text-light-on-surface-variant">Mant. / Baja</p>
            <p className="font-headline text-title-md text-warning tabular-nums">
              {(stockTotals.mantenimiento + stockTotals.baja).toLocaleString('en-US')} uds.
            </p>
          </div>
        </div>

        {/* Buscador y filtros por oficina / estado */}
        <div className="flex flex-col lg:flex-row gap-gutter-sm mb-3">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex-1 flex items-center gap-gutter-sm bg-light-surface-container-low border border-light-outline-variant/60 rounded-md px-3.5 py-2 focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20"
          >
            <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
              aria-label="Buscar por nombre, marca, código patrimonial o N° de serie"
              placeholder="Buscar por nombre, marca, PAT, serie u oficina..."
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

          <div className="grid grid-cols-2 gap-gutter-sm lg:w-80 shrink-0">
            <select
              aria-label="Filtrar por oficina"
              value={officeFilter}
              onChange={(e) => setOfficeFilter(e.target.value)}
              className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 font-body text-body-sm text-light-on-surface"
            >
              <option value="Todas">Oficina: Todas</option>
              {offices.map((o) => (
                <option key={o.id} value={o.name}>
                  {o.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtrar por estado"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-2.5 py-2 font-body text-body-sm text-light-on-surface"
            >
              <option value="Todos">Estado: Todos</option>
              <option value="Disponible">Disponible</option>
              <option value="Asignado">Asignado</option>
              <option value="Mantenimiento">Mantenimiento</option>
              <option value="Dado de baja">Dado de baja</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-gutter-sm mb-2">
          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
            Mostrando {filteredAssets.length} bienes · {filteredUnits.toLocaleString('en-US')} unidades
          </span>
          {isAdmin && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCatModalOpen(true)}
                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap shrink-0"
              >
                + Categoría
              </button>
              <button
                type="button"
                onClick={() => navigate('agregar-editar', { editAssetId: undefined })}
                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap shrink-0"
              >
                + Ficha Nueva
              </button>
            </div>
          )}
        </div>

        {/* Filtros por categoría */}
        <div
          role="group"
          aria-label="Filtrar por categoría"
          className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-1"
        >
          {chipCategories.map((cat) => {
            const active = inventoryCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setInventoryCategory(cat)}
                className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant/60 hover:bg-light-surface-container-low'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </header>

      {/* Lista móvil */}
      <main className="lg:hidden px-page-margin pt-4 flex flex-col gap-gutter-md">
        {filteredAssets.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant/40 text-center flex flex-col items-center gap-2">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No hay bienes que coincidan con el filtro actual.
            </p>
            <button
              type="button"
              onClick={() => {
                setInventoryCategory('Todos');
                setInventorySearch('');
                setOfficeFilter('Todas');
                setStatusFilter('Todos');
              }}
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              Ver toda la base de datos
            </button>
          </div>
        ) : (
          filteredAssets.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => navigate('ficha-bien', { assetId: asset.id })}
              className="w-full text-left bg-light-surface-container-lowest rounded-lg p-3 border border-light-outline-variant/40 shadow-sm flex items-center gap-gutter-md hover:border-light-primary/50 active:scale-[0.99] transition-transform duration-state-change"
            >
              <AssetImage
                src={asset.photo}
                alt={asset.name}
                className={`w-24 h-24 rounded-md object-cover bg-light-surface-container-low shrink-0 ${
                  asset.status === 'Dado de baja' ? 'opacity-75' : ''
                }`}
              />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <h2 className="font-title text-title-sm text-light-on-surface truncate">
                  {asset.name}
                </h2>
                <p className="font-mono text-mono-md text-light-primary tabular-nums">
                  {asset.pat}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {asset.brand} {asset.model} · S/N: {asset.serial}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {asset.category} · {asset.office}
                </p>
                <div className="flex items-center justify-between gap-gutter-sm pt-1">
                  <StatusBadge status={asset.status} showDot />
                  <span className="font-mono text-label-md text-light-on-surface tabular-nums">
                    Stock: {asset.stock}
                  </span>
                </div>
              </div>
            </button>
          ))
        )}
      </main>

      {/* Vista PC: Tabla General + Panel lateral derecho */}
      <section className="hidden lg:grid lg:grid-cols-12 lg:gap-gutter-lg px-page-margin pt-4 items-start">
        <div className="lg:col-span-8 bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/40 shadow-sm overflow-hidden">
          {filteredAssets.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-3">
              <p className="font-body text-body-md text-light-on-surface-variant">
                No se encontraron bienes con estos filtros.
              </p>
              <button
                type="button"
                onClick={() => {
                  setInventoryCategory('Todos');
                  setInventorySearch('');
                  setOfficeFilter('Todas');
                  setStatusFilter('Todos');
                }}
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant/40">
                  <tr>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant">Foto</th>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant">Bien</th>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant">Código PAT</th>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant">Serie</th>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant">Oficina</th>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant">Estado</th>
                    <th className="px-3 py-3 font-label text-label-sm text-light-on-surface-variant text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/30 font-body text-body-sm">
                  {filteredAssets.map((asset) => {
                    const isSelected = selectedAsset?.id === asset.id;
                    return (
                      <tr
                        key={asset.id}
                        onClick={() => setSelectedAssetId(asset.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-light-primary-container/15'
                            : 'hover:bg-light-primary-container/10'
                        }`}
                      >
                        <td className="px-3 py-2.5">
                          <AssetImage
                            src={asset.photo}
                            alt={asset.name}
                            className="w-10 h-10 rounded-md object-cover bg-light-surface-container-low"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <p className="font-title text-title-sm text-light-on-surface">{asset.name}</p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {asset.category} · {asset.brand} {asset.model}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-mono-sm text-light-primary tabular-nums whitespace-nowrap">
                          {asset.pat}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                          {asset.serial}
                        </td>
                        <td className="px-3 py-2.5 text-light-on-surface whitespace-nowrap">
                          {asset.office}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={asset.status} />
                        </td>
                        <td className="px-3 py-2.5 font-mono text-mono-sm text-right tabular-nums">
                          {asset.stock}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Panel lateral derecho: Ficha del Bien en PC */}
        {selectedAsset && (
          <aside
            aria-label="Ficha del bien seleccionado"
            className="lg:col-span-4 bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/50 shadow-sm flex flex-col gap-gutter-md lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-primary">Detalle del Bien</span>
              <button
                type="button"
                onClick={() => navigate('ficha-bien', { assetId: selectedAsset.id })}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Abrir ficha completa →
              </button>
            </div>

            <AssetImage
              src={selectedAsset.photo}
              alt={selectedAsset.name}
              className="w-full h-44 rounded-md object-cover bg-light-surface-container-low"
            />

            <div className="flex flex-col gap-1">
              <div className="mb-1">
                <StatusBadge status={selectedAsset.status} />
              </div>
              <h2 className="font-headline text-title-md text-light-on-surface">
                {selectedAsset.name}
              </h2>
              <p className="font-mono text-mono-md text-light-primary tabular-nums">
                {selectedAsset.pat}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {selectedAsset.brand} {selectedAsset.model} · S/N: {selectedAsset.serial}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Oficina: {selectedAsset.office} · Stock: <strong className="tabular-nums">{selectedAsset.stock} uds.</strong>
              </p>
            </div>

            <div className="flex flex-col gap-gutter-xs pt-2 border-t border-light-outline-variant/30">
              <button
                type="button"
                onClick={() => {
                  setSelectedAssetId(selectedAsset.id);
                  navigate('movimientos');
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-95"
              >
                <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
                <span>Registrar Ingreso / Egreso</span>
              </button>

              <div className="grid grid-cols-2 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate('entrega', { assetId: selectedAsset.id })}
                  className="inline-flex items-center justify-center gap-1 py-2 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container"
                >
                  Generar Acta
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate('agregar-editar', { editAssetId: selectedAsset.id })}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-md bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 font-label text-label-sm hover:bg-light-surface-container"
                  >
                    Editar Ficha
                  </button>
                )}
              </div>
            </div>
          </aside>
        )}
      </section>

      <NewCategoryModal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        onCreated={(name) => setInventoryCategory(name)}
      />
    </>
  );
};
