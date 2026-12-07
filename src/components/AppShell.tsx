import React from 'react';
import { usePatrimonio } from '../context/PatrimonioContext';
import type { AppScreen } from '../types';
import { OctaLogo } from './OctaLogo';

interface AppShellProps {
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: Array<{ id: AppScreen; label: string; icon: string; matchScreens?: AppScreen[] }> = [
  { id: 'dashboard', label: 'Inicio', icon: 'home' },
  {
    id: 'inventario',
    label: 'Base de Datos',
    icon: 'inventory_2',
    matchScreens: ['inventario', 'ficha-bien', 'agregar-editar'],
  },
  { id: 'movimientos', label: 'Ingresos y Egresos', icon: 'swap_horiz' },
  { id: 'ubicacion', label: 'Ubicar Bien', icon: 'location_searching' },
  { id: 'escanear', label: 'Escanear', icon: 'qr_code_scanner' },
  { id: 'entrega', label: 'Actas Entrega', icon: 'assignment_ind', matchScreens: ['entrega', 'acta'] },
  { id: 'oficinas', label: 'Oficinas', icon: 'apartment' },
  { id: 'usuarios', label: 'Personas', icon: 'group' },
  { id: 'historial', label: 'Historial Actas', icon: 'history' },
];

const MOBILE_TABS: Array<{ id: AppScreen; label: string; icon: string; matchScreens?: AppScreen[] }> = [
  { id: 'dashboard', label: 'Inicio', icon: 'home' },
  {
    id: 'inventario',
    label: 'Base Datos',
    icon: 'inventory_2',
    matchScreens: ['inventario', 'ficha-bien', 'agregar-editar'],
  },
  { id: 'ubicacion', label: 'Ubicar', icon: 'location_searching' },
  { id: 'movimientos', label: 'Ing./Egr.', icon: 'swap_horiz' },
];

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { screen, navigate, isAdmin, userName, authProfile, signOutUser } = usePatrimonio();

  const showMobileNav =
    screen === 'dashboard' ||
    screen === 'inventario' ||
    screen === 'movimientos' ||
    screen === 'ubicacion' ||
    screen === 'ficha-bien' ||
    screen === 'escanear' ||
    screen === 'oficinas';

  const showMobileFab = isAdmin && screen === 'dashboard';

  return (
    <div className="min-h-screen w-full bg-light-surface lg:flex">
      {/* Sidebar fijo en PC */}
      <aside
        aria-label="Menú lateral"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant/50 lg:sticky lg:top-0 lg:h-screen p-4 justify-between"
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm px-2 pt-1">
            <OctaLogo />
            <span className="font-body text-body-sm text-light-on-surface-variant">Patrimonio</span>
          </div>

          <nav aria-label="Navegación PC" className="flex flex-col gap-1">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = item.matchScreens
                ? item.matchScreens.includes(screen)
                : screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container/70 text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isActive ? 'icon-filled' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('historial', { autoExport: true })}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-success hover:bg-success-container/40 font-label text-label-md transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]">table_view</span>
                <span>Exportar Excel</span>
              </button>
            )}
          </nav>
        </div>

        <div className="px-2 pt-4 border-t border-light-outline-variant/40 flex flex-col gap-2">
          {authProfile && (
            <div className="px-2 py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant/40">
              <p className="font-label text-label-sm text-light-on-surface truncate">{userName}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {authProfile.email}
              </p>
            </div>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('agregar-editar', { editAssetId: undefined })}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Agregar Bien</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-light-surface-container-low text-light-on-surface-variant hover:text-light-error font-label text-label-sm transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Contenedor principal */}
      <div className="flex-1 min-w-0">
        <div
          className={`min-h-screen w-full max-w-[430px] lg:max-w-[1200px] mx-auto bg-light-surface relative ${
            showMobileNav ? 'pb-28 lg:pb-10' : 'pb-12'
          }`}
        >
          {children}

          {showMobileFab && (
            <button
              type="button"
              onClick={() => navigate('agregar-editar')}
              aria-label="Agregar bien"
              className="lg:hidden fixed bottom-20 right-4 z-30 inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-primary text-light-on-primary shadow-lg hover:opacity-95 active:scale-95 transition-transform duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span className="material-symbols-outlined text-[28px]">add</span>
            </button>
          )}

          {showMobileNav && (
            <nav
              aria-label="Navegación principal"
              className="lg:hidden fixed bottom-0 left-0 right-0 z-40 max-w-[430px] mx-auto bg-light-surface-container-lowest border-t border-light-outline-variant/60 px-2 py-2 print-hide"
            >
              <ul className="grid grid-cols-4 items-center">
                {MOBILE_TABS.map((tab) => {
                  const isActive = tab.matchScreens
                    ? tab.matchScreens.includes(screen)
                    : screen === tab.id;
                  return (
                    <li key={tab.id}>
                      <button
                        type="button"
                        onClick={() => navigate(tab.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex flex-col items-center justify-center gap-0.5 py-1 transition-colors duration-state-change ${
                          isActive
                            ? 'text-light-primary'
                            : 'text-light-on-surface-variant hover:text-light-primary'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center justify-center px-4 py-0.5 rounded-full ${
                            isActive ? 'bg-light-primary-container/60' : ''
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[22px] ${
                              isActive ? 'icon-filled' : ''
                            }`}
                          >
                            {tab.icon}
                          </span>
                        </span>
                        <span className="font-label text-label-sm">{tab.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};
