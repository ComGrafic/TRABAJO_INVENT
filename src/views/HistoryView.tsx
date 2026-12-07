import React, { useEffect, useMemo, useState } from 'react';
import { usePatrimonio } from '../context/PatrimonioContext';

function escapeCsvCell(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export const HistoryView: React.FC = () => {
  const { deliveries, autoExport, setAutoExport, navigate } = usePatrimonio();

  const [searchQuery, setSearchQuery] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deliveries.filter((d) => {
      if (!q) return true;
      const fullName = `${d.responsable.nombres} ${d.responsable.apellidos}`.toLowerCase();
      return (
        d.acta.toLowerCase().includes(q) ||
        d.responsable.dni.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        d.responsable.oficina.toLowerCase().includes(q)
      );
    });
  }, [deliveries, searchQuery]);

  const excelRows = useMemo(() => {
    const rows: Array<{
      fecha: string;
      acta: string;
      dni: string;
      responsable: string;
      oficina: string;
      bien: string;
      pat: string;
      serie: string;
      condicion: string;
      entrega: string;
    }> = [];
    deliveries.forEach((d) => {
      d.items.forEach((item) => {
        rows.push({
          fecha: d.fecha,
          acta: d.acta,
          dni: d.responsable.dni,
          responsable: `${d.responsable.nombres} ${d.responsable.apellidos}`,
          oficina: d.responsable.oficina,
          bien: `${item.tipo} - ${item.detalle}`,
          pat: item.pat,
          serie: item.serie,
          condicion: item.condicion,
          entrega: d.quienEntrega.nombres,
        });
      });
    });
    return rows;
  }, [deliveries]);

  const downloadCsv = () => {
    const headers = [
      'Fecha',
      'N° Ficha',
      'DNI Responsable',
      'Nombre Responsable',
      'Oficina',
      'Bien',
      'Código Patrimonial',
      'Serie',
      'Condición',
      'Quien Entrega',
    ];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...excelRows.map((r) =>
        [
          r.fecha,
          r.acta,
          r.dni,
          r.responsable,
          r.oficina,
          r.bien,
          r.pat,
          r.serie,
          r.condicion,
          r.entrega,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'historial_entregas_octa.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportClick = () => {
    setPreviewOpen(true);
    downloadCsv();
  };

  useEffect(() => {
    if (autoExport) {
      setPreviewOpen(true);
      setAutoExport(false);
    }
  }, [autoExport, setAutoExport]);

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin pt-4 pb-3 border-b border-light-outline-variant/40">
        <div className="flex items-center justify-between gap-gutter-md mb-3">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => navigate('dashboard')}
              aria-label="Volver al inicio"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container active:scale-95 transition-transform shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-on-surface truncate">
                Historial de Entregas
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {filtered.length} actas registradas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportClick}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-success text-on-success shadow-sm hover:opacity-95 active:scale-95 transition-transform shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              table_view
            </span>
            <span className="font-label text-label-sm">Exportar a Excel</span>
          </button>
        </div>

        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center gap-gutter-sm w-full bg-light-surface-container-low border border-light-outline-variant/60 rounded-md px-3.5 py-2.5 focus-within:bg-light-surface-container-lowest focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20"
        >
          <span className="material-symbols-outlined text-[20px] text-light-outline shrink-0" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Buscar por DNI, nombre o N° de Ficha"
            placeholder="Buscar por DNI, nombre o N° de Ficha..."
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
          />
        </form>
      </header>

      <main className="px-page-margin pt-4 flex flex-col gap-gutter-md">
        {previewOpen && (
          <section className="bg-light-surface-container-lowest rounded-lg p-3.5 border border-success/40 shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-1.5 text-success">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  check_circle
                </span>
                <h2 className="font-label text-label-md">Archivo Excel generado</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Descargar CSV
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
                >
                  Cerrar
                </button>
              </div>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Vista previa de columnas exportadas (Fecha, N° Ficha, DNI, Responsable, Oficina, Bien, PAT, Serie, Condición, Quien Entrega):
            </p>
            <div className="overflow-x-auto rounded-md border border-light-outline-variant/50">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead className="bg-success-container text-on-success-container">
                  <tr>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Fecha</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">N° Ficha</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">DNI Responsable</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Nombre Responsable</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Oficina</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Bien</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Código Patrimonial</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Serie</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Condición</th>
                    <th className="px-2 py-1.5 font-label text-label-sm whitespace-nowrap">Quien Entrega</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40 font-body text-body-sm">
                  {excelRows.map((row, idx) => (
                    <tr key={`${row.acta}-${row.pat}-${idx}`}>
                      <td className="px-2 py-1.5 tabular-nums whitespace-nowrap">{row.fecha}</td>
                      <td className="px-2 py-1.5 font-mono text-mono-sm whitespace-nowrap">{row.acta}</td>
                      <td className="px-2 py-1.5 font-mono text-mono-sm tabular-nums">{row.dni}</td>
                      <td className="px-2 py-1.5">{row.responsable}</td>
                      <td className="px-2 py-1.5">{row.oficina}</td>
                      <td className="px-2 py-1.5">{row.bien}</td>
                      <td className="px-2 py-1.5 font-mono text-mono-sm whitespace-nowrap">{row.pat}</td>
                      <td className="px-2 py-1.5 font-mono text-mono-sm whitespace-nowrap">{row.serie}</td>
                      <td className="px-2 py-1.5">{row.condicion}</td>
                      <td className="px-2 py-1.5">{row.entrega}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Lista permanente de entregas */}
        {filtered.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-lg p-6 border border-light-outline-variant/40 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No se encontraron entregas con ese criterio.
            </p>
          </div>
        ) : (
          <section aria-label="Registros de entregas" className="flex flex-col lg:grid lg:grid-cols-2 gap-gutter-md">
            {filtered.map((d) => (
              <article
                key={d.acta}
                className="bg-light-surface-container-lowest rounded-lg p-4 border border-light-outline-variant/40 shadow-sm flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {d.acta}
                    </span>
                    <h2 className="font-title text-title-sm text-light-on-surface">
                      {d.responsable.nombres} {d.responsable.apellidos}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      DNI: {d.responsable.dni} · {d.responsable.oficina}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container font-label text-label-sm shrink-0 tabular-nums">
                    {d.fecha}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xs pt-1 border-t border-light-outline-variant/30">
                  <span className="px-2 py-0.5 rounded-md bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant">
                    {d.tipoEntrega}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Entrega: {d.quienEntrega.nombres}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('acta', { actaId: d.acta })}
                  className="mt-1 inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-md bg-light-primary-container/60 text-light-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    description
                  </span>
                  <span>Ver Ficha de Entrega / Acta</span>
                </button>
              </article>
            ))}
          </section>
        )}
      </main>
    </>
  );
};
