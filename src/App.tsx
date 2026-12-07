/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OctaLogo } from './components/OctaLogo';
import { PatrimonioProvider, usePatrimonio } from './context/PatrimonioContext';
import { ActaView } from './views/ActaView';
import { AddEditAssetView } from './views/AddEditAssetView';
import { AssetDetailView } from './views/AssetDetailView';
import { DashboardView } from './views/DashboardView';
import { DeliveryView } from './views/DeliveryView';
import { HistoryView } from './views/HistoryView';
import { InventoryView } from './views/InventoryView';
import { LocationLookupView } from './views/LocationLookupView';
import { LoginView } from './views/LoginView';
import { MovementsView } from './views/MovementsView';
import { OfficesView } from './views/OfficesView';
import { ScannerView } from './views/ScannerView';
import { UsersView } from './views/UsersView';

const WorkspaceRouter: React.FC = () => {
  const { screen, authReady, authProfileLoading, authUser, authProfile } = usePatrimonio();

  if (!authReady || authProfileLoading) {
    return (
      <main className="min-h-screen w-full bg-light-surface flex flex-col items-center justify-center gap-3 px-page-margin">
        <div className="bg-light-surface-container-lowest rounded-lg px-5 py-3 border border-light-outline-variant/40 shadow-sm">
          <OctaLogo />
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Verificando sesión de usuario...
        </p>
      </main>
    );
  }

  const isAuthorized =
    Boolean(authUser) &&
    Boolean(authUser?.emailVerified) &&
    authProfile?.estado === 'Aprobado';

  if (!isAuthorized || screen === 'login') {
    return <LoginView />;
  }

  return (
    <AppShell>
      {screen === 'dashboard' && <DashboardView />}
      {screen === 'inventario' && <InventoryView />}
      {screen === 'movimientos' && <MovementsView />}
      {screen === 'ubicacion' && <LocationLookupView />}
      {screen === 'ficha-bien' && <AssetDetailView />}
      {screen === 'agregar-editar' && <AddEditAssetView />}
      {screen === 'escanear' && <ScannerView />}
      {screen === 'entrega' && <DeliveryView />}
      {screen === 'acta' && <ActaView />}
      {screen === 'historial' && <HistoryView />}
      {screen === 'oficinas' && <OfficesView />}
      {screen === 'usuarios' && <UsersView />}
    </AppShell>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <PatrimonioProvider>
        <WorkspaceRouter />
      </PatrimonioProvider>
    </ErrorBoundary>
  );
}
