import React, { useState } from 'react';
import { OctaLogo } from '../components/OctaLogo';
import { usePatrimonio } from '../context/PatrimonioContext';

export const ActaView: React.FC = () => {
  const { deliveries, selectedActaId, navigate } = usePatrimonio();
  const [feedback, setFeedback] = useState<string | null>(null);

  const record =
    deliveries.find((d) => d.acta === selectedActaId) || deliveries[0];

  if (!record) {
    return (
      <div className="p-6 text-center">
        <p className="font-body text-body-md text-light-on-surface-variant">
          No hay actas registradas.
        </p>
      </div>
    );
  }

  const handlePrint = () => {
    setFeedback(
      'Formato de Acta preparado para impresión o exportación PDF desde la barra de herramientas.'
    );
    window.print();
  };

  const handleShare = async () => {
    const summary = `${record.acta} · ${record.responsable.nombres} ${record.responsable.apellidos} (${record.responsable.oficina}) · ${record.items.length} bien(es) entregado(s) el ${record.fecha}.`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Ficha de Entrega ${record.acta}`,
          text: summary,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
      }
    } catch {
      // ignore cancelled share
    }
    setFeedback(`Resumen de ${record.acta} listo para compartir con el responsable.`);
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest px-page-margin py-3.5 border-b border-light-outline-variant/40 flex items-center justify-between gap-gutter-md print-hide">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={() => navigate('entrega')}
            aria-label="Volver a entregas"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/40 hover:bg-light-surface-container active:scale-95 transition-transform shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">
              Ficha de Entrega
            </h1>
            <p className="font-mono text-mono-sm text-light-primary tabular-nums truncate">
              {record.acta}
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

      <main className="px-page-margin pt-4 flex flex-col gap-gutter-lg lg:max-w-[794px] lg:mx-auto lg:pt-6">
        {/* Botones de acción (arriba en PC) */}
        <div className="grid grid-cols-2 gap-gutter-sm lg:order-first print-hide">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-md bg-light-primary text-light-on-primary shadow-sm hover:opacity-95 active:scale-[0.99] transition-transform"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              print
            </span>
            <span className="font-label text-label-md text-center">Imprimir / PDF</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-md bg-light-surface-container-lowest text-light-primary border border-light-primary/40 shadow-sm hover:bg-light-surface-container-low active:scale-[0.99] transition-transform"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              share
            </span>
            <span className="font-label text-label-md text-center">Compartir</span>
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className="rounded-lg p-3.5 bg-success-container text-on-success-container flex items-center gap-gutter-sm print-hide"
          >
            <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
              check_circle
            </span>
            <span className="font-label text-label-md">{feedback}</span>
          </div>
        )}

        {/* Documento / Acta Imprimible (Hoja A4) */}
        <article className="print-sheet bg-light-surface-container-lowest rounded-lg p-4 lg:p-8 border border-light-outline-variant/60 shadow-sm lg:shadow-md flex flex-col gap-gutter-md">
          <div className="border-b-2 border-light-primary pb-3 text-center flex flex-col items-center gap-1.5">
            <OctaLogo className="h-9" />
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              OCTA · Control Patrimonial
            </span>
            <h2 className="font-headline text-title-sm text-light-on-surface text-balance leading-snug">
              FORMATO DE FICHA DE ENTREGA DE LEVANTAMIENTO DE INFORMACIÓN - INVENTARIO PATRIMONIAL
            </h2>
            <div className="grid grid-cols-2 gap-gutter-sm pt-2 text-left w-full max-w-[440px]">
              <div className="rounded-md bg-light-surface-container-low px-3 py-2 border border-light-outline-variant/40">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  N° de Ficha / Acta
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {record.acta}
                </span>
              </div>
              <div className="rounded-md bg-light-surface-container-low px-3 py-2 border border-light-outline-variant/40">
                <span className="font-label text-label-sm text-light-on-surface-variant block">
                  Fecha de entrega
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {record.fecha}
                </span>
              </div>
            </div>
          </div>

          {/* 1. Datos del Usuario Responsable */}
          <section aria-labelledby="resp-heading" className="flex flex-col gap-gutter-sm">
            <h3
              id="resp-heading"
              className="font-label text-label-md text-light-primary border-b border-light-outline-variant/40 pb-1"
            >
              1. Datos del Usuario Responsable
            </h3>
            <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-xs text-body-sm">
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">DNI</dt>
                <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {record.responsable.dni}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Oficina</dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.responsable.oficina}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Nombres</dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.responsable.nombres}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Apellidos</dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.responsable.apellidos}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">Dirección</dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.responsable.direccion}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Correo</dt>
                <dd className="font-body text-body-sm text-light-on-surface truncate">
                  {record.responsable.correo}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Celular</dt>
                <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {record.responsable.celular}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">Profesión</dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.responsable.profesion}
                </dd>
              </div>
            </dl>
          </section>

          {/* 2. Datos de Quien Entrega */}
          <section aria-labelledby="deliverer-heading" className="flex flex-col gap-gutter-sm">
            <h3
              id="deliverer-heading"
              className="font-label text-label-md text-light-primary border-b border-light-outline-variant/40 pb-1"
            >
              2. Datos de Quien Entrega
            </h3>
            <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-xs text-body-sm">
              <div className="col-span-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Nombres y Apellidos
                </dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.quienEntrega.nombres}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">DNI</dt>
                <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {record.quienEntrega.dni}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-light-on-surface-variant">Cargo</dt>
                <dd className="font-body text-body-sm text-light-on-surface">
                  {record.quienEntrega.cargo}
                </dd>
              </div>
            </dl>
          </section>

          {/* 3. Bienes Entregados */}
          <section aria-labelledby="tabla-bienes-heading" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-1">
              <h3 id="tabla-bienes-heading" className="font-label text-label-md text-light-primary">
                3. Bienes Entregados
              </h3>
              <span className="font-label text-label-sm text-light-on-surface-variant lg:hidden">
                Deslizar tabla →
              </span>
            </div>

            <div className="overflow-x-auto rounded-md border border-light-outline-variant/60">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead className="bg-light-primary text-light-on-primary">
                  <tr>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">N°</th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">Bien</th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">
                      Código Patrimonial
                    </th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">
                      N° de Serie
                    </th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">
                      Detalle del Bien
                    </th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">
                      Especificaciones
                    </th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">Color</th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">Oficina</th>
                    <th className="px-2.5 py-2 font-label text-label-sm whitespace-nowrap">
                      Condición
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40 bg-light-surface-container-lowest font-body text-body-sm">
                  {record.items.map((item, idx) => (
                    <tr key={`${item.pat}-${idx}`}>
                      <td className="px-2.5 py-2 font-mono text-mono-sm tabular-nums">{idx + 1}</td>
                      <td className="px-2.5 py-2 font-label text-label-sm text-light-on-surface">
                        {item.tipo}
                      </td>
                      <td className="px-2.5 py-2 font-mono text-mono-sm text-light-primary whitespace-nowrap tabular-nums">
                        {item.pat}
                      </td>
                      <td className="px-2.5 py-2 font-mono text-mono-sm whitespace-nowrap tabular-nums">
                        {item.serie}
                      </td>
                      <td className="px-2.5 py-2">{item.detalle}</td>
                      <td className="px-2.5 py-2">{item.especificaciones}</td>
                      <td className="px-2.5 py-2">{item.color}</td>
                      <td className="px-2.5 py-2">{record.responsable.oficina}</td>
                      <td className="px-2.5 py-2 font-label text-label-sm text-success">
                        {item.condicion}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Observaciones Generales */}
          <section aria-labelledby="obs-gen-heading" className="flex flex-col gap-1">
            <h3 id="obs-gen-heading" className="font-label text-label-md text-light-primary">
              4. Observaciones Generales
            </h3>
            <p className="font-body text-body-sm text-light-on-surface bg-light-surface-container-low rounded-md p-3 border border-light-outline-variant/40">
              {record.observaciones || 'Sin observaciones adicionales.'}
            </p>
          </section>

          {/* Firmas */}
          <section
            aria-label="Firmas de conformidad"
            className="grid grid-cols-2 gap-gutter-md pt-4 border-t border-light-outline-variant/40"
          >
            <div className="flex flex-col items-center text-center gap-1 pt-6">
              <div className="w-full border-t border-light-on-surface/70 pt-1.5">
                <p className="font-label text-label-sm text-light-on-surface">
                  Usuario Responsable
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {record.responsable.nombres} {record.responsable.apellidos}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  DNI: {record.responsable.dni}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center text-center gap-1 pt-6">
              <div className="w-full border-t border-light-on-surface/70 pt-1.5">
                <p className="font-label text-label-sm text-light-on-surface">Quien Entrega</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {record.quienEntrega.nombres}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  DNI: {record.quienEntrega.dni}
                </p>
              </div>
            </div>
          </section>
        </article>
      </main>
    </>
  );
};
