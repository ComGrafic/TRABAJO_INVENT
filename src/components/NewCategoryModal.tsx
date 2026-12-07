import React, { useState } from 'react';
import { usePatrimonio } from '../context/PatrimonioContext';

interface NewCategoryModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (categoryName: string) => void;
}

const AVAILABLE_FIELDS = [
  'Código Patrimonial',
  'N° de Serie',
  'Color',
  'Marca / Modelo',
  'Capacidad / Potencia',
  'Dimensiones',
];

export const NewCategoryModal: React.FC<NewCategoryModalProps> = ({
  open,
  onClose,
  onCreated,
}) => {
  const { addCustomCategory } = usePatrimonio();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('videocam');
  const [fields, setFields] = useState<string[]>([
    'Código Patrimonial',
    'N° de Serie',
    'Marca / Modelo',
  ]);
  const [askPhoto, setAskPhoto] = useState(true);

  if (!open) return null;

  const toggleField = (field: string) => {
    setFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    addCustomCategory({ name: trimmed, icon, fields, askPhoto });
    onCreated?.(trimmed);
    setName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-cat-modal-title"
    >
      <form
        onSubmit={handleSave}
        className="w-full max-w-[390px] bg-light-surface-container-lowest rounded-xl p-4 border border-light-outline-variant/60 shadow-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/40">
          <h2 id="new-cat-modal-title" className="font-title text-title-md text-light-on-surface">
            Nueva Categoría
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="new-cat-name" className="font-label text-label-md text-light-on-surface">
            Nombre de categoría
          </label>
          <input
            id="new-cat-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Proyectores, Laptops, Teclados"
            className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="new-cat-icon" className="font-label text-label-md text-light-on-surface">
            Icono
          </label>
          <select
            id="new-cat-icon"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full rounded-md bg-light-surface-container-low border border-light-outline-variant/60 px-3 py-2 font-body text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          >
            <option value="videocam">Proyector (videocam)</option>
            <option value="laptop_mac">Laptop (laptop_mac)</option>
            <option value="keyboard">Teclado / Periférico (keyboard)</option>
            <option value="router">Red / Router (router)</option>
            <option value="devices_other">Otros equipos (devices_other)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">Campos que debe pedir</span>
          <div className="grid grid-cols-2 gap-1.5 font-body text-body-sm">
            {AVAILABLE_FIELDS.map((field) => (
              <label key={field} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={fields.includes(field)}
                  onChange={() => toggleField(field)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span>{field}</span>
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 font-body text-body-sm text-light-on-surface cursor-pointer">
          <input
            type="checkbox"
            checked={askPhoto}
            onChange={(e) => setAskPhoto(e.target.checked)}
            className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
          />
          <span>Solicitar fotografía del bien</span>
        </label>

        <button
          type="submit"
          className="w-full py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-95 transition-opacity"
        >
          Guardar Categoría
        </button>
      </form>
    </div>
  );
};
