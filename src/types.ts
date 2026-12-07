export type Role = 'admin' | 'user1' | 'user2';

export type AppScreen =
  | 'login'
  | 'dashboard'
  | 'inventario'
  | 'movimientos'
  | 'ubicacion'
  | 'ficha-bien'
  | 'agregar-editar'
  | 'escanear'
  | 'entrega'
  | 'acta'
  | 'historial'
  | 'oficinas'
  | 'usuarios';

export type AssetStatus = 'Disponible' | 'Asignado' | 'Mantenimiento' | 'Dado de baja';

export interface AssetSpec {
  label: string;
  value: string;
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serial: string;
  pat: string;
  office: string;
  status: AssetStatus;
  stock: number;
  minStock: number;
  photo: string;
  notes: string;
  specs: AssetSpec[];
}

export interface CategorySummary {
  name: string;
  icon: string;
  total: number;
  disponibles: number;
  asignados: number;
  mantenimiento: number;
  baja: number;
  lowThreshold: number;
}

export interface CustomCategory {
  name: string;
  icon: string;
  fields: string[];
  askPhoto: boolean;
}

export interface AdminAccount {
  uid?: string;
  dni: string;
  nombres: string;
  apellidos: string;
  correo: string;
  celular: string;
  cargo: string;
  pass: string;
  estado: 'Aprobado' | 'Pendiente de aprobación';
}

export interface ResponsibleUser {
  id: string;
  dni: string;
  nombres: string;
  apellidos: string;
  direccion: string;
  correo: string;
  celular: string;
  profesion: string;
  oficina: string;
  bienesCount: number;
  accentColor: string;
}

export interface Office {
  id: string;
  name: string;
  responsable: string;
  location: string;
  icon: string;
  count: number;
}

export interface DeliveryItem {
  tipo: string;
  pat: string;
  serie: string;
  detalle: string;
  especificaciones: string;
  color: string;
  condicion: 'Nuevo' | 'Bueno' | 'Regular' | 'Deteriorado';
}

export interface DeliveryRecord {
  acta: string;
  fecha: string;
  tipoEntrega: string;
  responsable: {
    dni: string;
    nombres: string;
    apellidos: string;
    direccion: string;
    correo: string;
    celular: string;
    profesion: string;
    oficina: string;
  };
  quienEntrega: {
    nombres: string;
    dni: string;
    cargo: string;
  };
  observaciones: string;
  items: DeliveryItem[];
}

export interface MovementLog {
  id: string;
  tipo: 'Entrega' | 'Ingreso' | 'Egreso' | 'Devolución' | 'Edición';
  timeLabel: string;
  title: string;
  detail: string;
  code: string;
  assetId?: string;
}

export interface AssetMovementRecord {
  id: string;
  tipo: 'Ingreso' | 'Egreso';
  subtipo: string;
  fecha: string;
  documentoRef: string;
  assetId: string;
  assetName: string;
  assetCategory: string;
  assetBrand: string;
  assetModel: string;
  assetPat: string;
  assetSerial: string;
  cantidad: number;
  oficina: string;
  personaNombre: string;
  personaDni: string;
  observaciones: string;
}
