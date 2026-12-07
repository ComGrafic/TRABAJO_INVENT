import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { signOut, onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ASSET_IMAGES,
  INITIAL_ADMINS,
  INITIAL_ASSETS,
  INITIAL_CATEGORY_SUMMARIES,
  INITIAL_DELIVERIES,
  INITIAL_MOVEMENTS,
  INITIAL_OFFICES,
  INITIAL_USERS,
} from '../data/initialData';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AdminAccount,
  AppScreen,
  Asset,
  AssetMovementRecord,
  CategorySummary,
  CustomCategory,
  DeliveryRecord,
  MovementLog,
  Office,
  ResponsibleUser,
  Role,
} from '../types';

export interface AuthUserProfile {
  uid: string;
  displayName: string;
  cargo: string;
  role: Role;
  estado: 'Aprobado' | 'Pendiente de aprobación';
  email: string;
}

interface PendingRegMeta {
  displayName: string;
  cargo: string;
  dni: string;
  celular: string;
}

interface PatrimonioContextValue {
  authUser: User | null;
  authReady: boolean;
  authProfileLoading: boolean;
  authProfile: AuthUserProfile | null;
  authError: string | null;
  clearAuthError: () => void;
  signOutUser: () => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  savePendingRegistrationMeta: (email: string, meta: PendingRegMeta) => void;

  screen: AppScreen;
  navigate: (
    screen: AppScreen,
    opts?: {
      assetId?: string;
      category?: string;
      actaId?: string;
      editAssetId?: string;
      autoExport?: boolean;
    }
  ) => void;
  role: Role;
  userName: string;
  setRole: (role: Role, name?: string) => void;
  isAdmin: boolean;

  admins: AdminAccount[];
  registerAdmin: (account: Omit<AdminAccount, 'estado'>) => void;
  approveAdmin: (correo: string) => void;
  rejectAdmin: (correo: string) => void;

  assets: Asset[];
  selectedAssetId: string;
  setSelectedAssetId: (id: string) => void;
  editingAssetId: string | null;
  setEditingAssetId: (id: string | null) => void;
  inventorySearch: string;
  setInventorySearch: (q: string) => void;
  inventoryCategory: string;
  setInventoryCategory: (cat: string) => void;

  saveAsset: (asset: Asset) => void;
  deleteAsset: (id: string) => void;
  adjustAssetStock: (id: string, delta: number, absolute?: number) => void;
  updateAssetNotes: (id: string, notes: string) => void;
  moveAssetOffice: (id: string, officeName: string) => void;

  categorySummaries: CategorySummary[];
  customCategories: CustomCategory[];
  addCustomCategory: (cat: CustomCategory) => void;
  stockTotals: {
    total: number;
    totalRecords: number;
    disponibles: number;
    asignados: number;
    mantenimiento: number;
    baja: number;
    bajaRecords: number;
  };

  offices: Office[];
  addOffice: (office: Omit<Office, 'id' | 'count' | 'icon'>) => void;

  users: ResponsibleUser[];
  addUser: (user: Omit<ResponsibleUser, 'id' | 'bienesCount' | 'accentColor'>) => void;

  deliveries: DeliveryRecord[];
  selectedActaId: string;
  setSelectedActaId: (acta: string) => void;
  recordDelivery: (record: DeliveryRecord, deliveredPatCodes: string[]) => void;

  movements: MovementLog[];
  assetMovements: AssetMovementRecord[];
  registerAssetMovement: (input: {
    tipo: 'Ingreso' | 'Egreso';
    subtipo: string;
    fecha: string;
    documentoRef?: string;
    existingAssetId?: string;
    assetData: {
      name: string;
      category: string;
      brand: string;
      model: string;
      serial: string;
      pat: string;
      minStock?: number;
      notes?: string;
      photo?: string;
    };
    cantidad: number;
    oficina: string;
    personaNombre: string;
    personaDni: string;
    observaciones: string;
    resultingStatus?: Asset['status'];
  }) => { ok: boolean; error?: string; movement?: AssetMovementRecord; asset?: Asset };
  autoExport: boolean;
  setAutoExport: (v: boolean) => void;
}

const BOOTSTRAP_ADMIN_EMAIL = 'aresxertec@gmail.com';
const PatrimonioContext = createContext<PatrimonioContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function saveStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function getPendingMeta(email: string | null | undefined): PendingRegMeta | null {
  if (!email) return null;
  try {
    const raw = sessionStorage.getItem(`octa_pending_reg_${email.toLowerCase()}`);
    if (raw) return JSON.parse(raw) as PendingRegMeta;
  } catch {
    // ignore
  }
  return null;
}

function clearPendingMeta(email: string | null | undefined): void {
  if (!email) return;
  try {
    sessionStorage.removeItem(`octa_pending_reg_${email.toLowerCase()}`);
  } catch {
    // ignore
  }
}

export const PatrimonioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authProfileLoading, setAuthProfileLoading] = useState<boolean>(false);
  const [authProfile, setAuthProfile] = useState<AuthUserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [screen, setScreen] = useState<AppScreen>('login');
  const [role, setRoleState] = useState<Role>('user1');
  const [userName, setUserName] = useState<string>('Usuario OCTA');

  const [admins, setAdmins] = useState<AdminAccount[]>(() =>
    loadStorage('patrimonio_admins_db', INITIAL_ADMINS)
  );
  const [assets, setAssets] = useState<Asset[]>(() =>
    loadStorage('patrimonio_assets_db', INITIAL_ASSETS)
  );
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>(() =>
    loadStorage('patrimonio_custom_categories', [])
  );
  const [offices, setOffices] = useState<Office[]>(() =>
    loadStorage('patrimonio_offices_db', INITIAL_OFFICES)
  );
  const [users, setUsers] = useState<ResponsibleUser[]>(() =>
    loadStorage('patrimonio_users_db', INITIAL_USERS)
  );
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>(() =>
    loadStorage('patrimonio_deliveries_db', INITIAL_DELIVERIES)
  );
  const [movements, setMovements] = useState<MovementLog[]>(() =>
    loadStorage('patrimonio_movements_db', INITIAL_MOVEMENTS)
  );
  const [assetMovements, setAssetMovements] = useState<AssetMovementRecord[]>(() =>
    loadStorage('patrimonio_asset_movements_db', [
      {
        id: 'mov-init-1',
        tipo: 'Ingreso',
        subtipo: 'Compra Institucional',
        fecha: '20/11/2026',
        documentoRef: 'ING-2026-0014',
        assetId: 'asset-cpu-01',
        assetName: 'CPU Dell OptiPlex 7010',
        assetCategory: 'CPU',
        assetBrand: 'Dell',
        assetModel: 'OptiPlex 7010 SFF',
        assetPat: 'PAT-2025-0142',
        assetSerial: 'DL7010X992A',
        cantidad: 6,
        oficina: 'Administración',
        personaNombre: 'Lucía Paredes Silva',
        personaDni: '47651120',
        observaciones: 'Recepción técnica inicial en almacén central.',
      },
      {
        id: 'mov-init-2',
        tipo: 'Egreso',
        subtipo: 'Asignación a Oficina',
        fecha: '24/11/2026',
        documentoRef: 'EGR-2026-0042',
        assetId: 'asset-mon-01',
        assetName: 'Monitor LG 27" IPS 27MP400',
        assetCategory: 'Monitores',
        assetBrand: 'LG',
        assetModel: '27MP400-B',
        assetPat: 'PAT-2025-0089',
        assetSerial: 'LG27MP400881',
        cantidad: 1,
        oficina: 'Contabilidad',
        personaNombre: 'María Fernanda López Vargas',
        personaDni: '45891203',
        observaciones: 'Asignación de puesto de trabajo en Contabilidad.',
      },
    ])
  );

  const [selectedAssetId, setSelectedAssetId] = useState<string>(INITIAL_ASSETS[0].id);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [inventorySearch, setInventorySearch] = useState<string>('');
  const [inventoryCategory, setInventoryCategory] = useState<string>('Todos');
  const [selectedActaId, setSelectedActaId] = useState<string>(INITIAL_DELIVERIES[0].acta);
  const [autoExport, setAutoExport] = useState<boolean>(false);

  useEffect(() => saveStorage('patrimonio_admins_db', admins), [admins]);
  useEffect(() => saveStorage('patrimonio_assets_db', assets), [assets]);
  useEffect(() => saveStorage('patrimonio_custom_categories', customCategories), [customCategories]);
  useEffect(() => saveStorage('patrimonio_offices_db', offices), [offices]);
  useEffect(() => saveStorage('patrimonio_users_db', users), [users]);
  useEffect(() => saveStorage('patrimonio_deliveries_db', deliveries), [deliveries]);
  useEffect(() => saveStorage('patrimonio_movements_db', movements), [movements]);
  useEffect(() => saveStorage('patrimonio_asset_movements_db', assetMovements), [assetMovements]);

  const savePendingRegistrationMeta = useCallback((email: string, meta: PendingRegMeta) => {
    try {
      sessionStorage.setItem(`octa_pending_reg_${email.toLowerCase()}`, JSON.stringify(meta));
    } catch {
      // ignore
    }
  }, []);

  const syncVerifiedUser = useCallback(async (user: User) => {
    setAuthProfileLoading(true);
    setAuthError(null);
    const userPath = `users/${user.uid}`;
    const privatePath = `users/${user.uid}/private/info`;

    try {
      const profileRef = doc(db, 'users', user.uid);
      let snap;
      try {
        snap = await getDoc(profileRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, userPath);
      }

      const emailLower = (user.email || '').toLowerCase();
      const isBootstrap = emailLower === BOOTSTRAP_ADMIN_EMAIL;
      let loadedProfile: AuthUserProfile;

      if (!snap.exists()) {
        const pendingMeta = getPendingMeta(user.email);
        const displayName = (
          pendingMeta?.displayName ||
          user.displayName ||
          user.email?.split('@')[0] ||
          'Usuario OCTA'
        ).slice(0, 120);
        const cargo = (
          pendingMeta?.cargo || (isBootstrap ? 'Super Admin' : 'Admin Operativo')
        ).slice(0, 80);
        const assignedRole: Role = isBootstrap ? 'admin' : 'user1';
        const assignedEstado: AuthUserProfile['estado'] = isBootstrap
          ? 'Aprobado'
          : 'Pendiente de aprobación';

        const batch = writeBatch(db);
        batch.set(profileRef, {
          uid: user.uid,
          displayName,
          cargo,
          role: assignedRole,
          estado: assignedEstado,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'users', user.uid, 'private', 'info'), {
          uid: user.uid,
          dni: (pendingMeta?.dni || '00000000').slice(0, 20),
          correo: (user.email || 'sin-correo@octa.pe').slice(0, 160),
          celular: (pendingMeta?.celular || '900 000 000').slice(0, 30),
          updatedAt: serverTimestamp(),
        });

        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `${userPath} + ${privatePath}`);
        }

        clearPendingMeta(user.email);
        loadedProfile = {
          uid: user.uid,
          displayName,
          cargo,
          role: assignedRole,
          estado: assignedEstado,
          email: user.email || '',
        };
      } else {
        const data = snap.data();
        loadedProfile = {
          uid: user.uid,
          displayName: String(data.displayName || user.displayName || 'Usuario OCTA'),
          cargo: String(data.cargo || 'Admin Operativo'),
          role: (data.role as Role) || 'user1',
          estado: (data.estado as AuthUserProfile['estado']) || 'Pendiente de aprobación',
          email: user.email || '',
        };
      }

      setAuthProfile(loadedProfile);
      setRoleState(loadedProfile.role);
      setUserName(loadedProfile.displayName);

      if (loadedProfile.estado === 'Aprobado') {
        setScreen((prev) => (prev === 'login' ? 'dashboard' : prev));

        if (loadedProfile.role === 'admin') {
          try {
            const usersSnap = await getDocs(query(collection(db, 'users'), limit(50)));
            const cloudAdmins: AdminAccount[] = [];
            for (const uDoc of usersSnap.docs) {
              const uData = uDoc.data();
              let emailVal = '';
              let dniVal = '—';
              let celVal = '—';
              try {
                const privSnap = await getDoc(doc(db, 'users', uDoc.id, 'private', 'info'));
                if (privSnap.exists()) {
                  const priv = privSnap.data();
                  emailVal = String(priv.correo || '');
                  dniVal = String(priv.dni || '—');
                  celVal = String(priv.celular || '—');
                }
              } catch {
                // skip private doc if inaccessible
              }
              const parts = String(uData.displayName || 'Usuario OCTA').split(' ');
              cloudAdmins.push({
                uid: uDoc.id,
                dni: dniVal,
                nombres: parts[0] || 'Usuario',
                apellidos: parts.slice(1).join(' '),
                correo: emailVal || `${uDoc.id.slice(0, 8)}@octa.pe`,
                celular: celVal,
                cargo: String(uData.cargo || 'Admin Operativo'),
                pass: '',
                estado: uData.estado === 'Aprobado' ? 'Aprobado' : 'Pendiente de aprobación',
              });
            }
            if (cloudAdmins.length > 0) {
              setAdmins((prev) => {
                const byMail = new Map(prev.map((a) => [a.correo.toLowerCase(), a]));
                for (const ca of cloudAdmins) {
                  byMail.set(ca.correo.toLowerCase(), ca);
                }
                return Array.from(byMail.values());
              });
            }
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, 'users');
          }
        }

        // Load remote assets, offices, deliveries, and movements when available
        try {
          const [assetsSnap, officesSnap, delivSnap, movSnap] = await Promise.all([
            getDocs(query(collection(db, 'assets'), where('orgId', '==', 'octa'), limit(50))),
            getDocs(query(collection(db, 'offices'), where('orgId', '==', 'octa'), limit(50))),
            getDocs(query(collection(db, 'deliveries'), where('orgId', '==', 'octa'), limit(50))),
            getDocs(query(collection(db, 'movements'), where('orgId', '==', 'octa'), limit(50))),
          ]);

          if (!assetsSnap.empty) {
            setAssets((prev) => {
              const map = new Map(prev.map((a) => [a.id, a]));
              for (const d of assetsSnap.docs) {
                const data = d.data();
                const existing = map.get(d.id);
                map.set(d.id, {
                  id: d.id,
                  name: String(data.name || existing?.name || 'Bien'),
                  category: String(data.category || existing?.category || 'CPU'),
                  brand: existing?.brand || 'OCTA',
                  model: existing?.model || 'Estándar',
                  serial: String(data.serial || existing?.serial || ''),
                  pat: String(data.pat || existing?.pat || ''),
                  office: String(data.office || existing?.office || 'Administración'),
                  status: (data.status as Asset['status']) || existing?.status || 'Disponible',
                  stock: Number(data.stock ?? existing?.stock ?? 0),
                  minStock: Number(data.minStock ?? existing?.minStock ?? 1),
                  photo:
                    existing?.photo ||
                    ASSET_IMAGES[String(data.category || 'CPU')] ||
                    ASSET_IMAGES.CPU,
                  notes: String(data.notes ?? existing?.notes ?? ''),
                  specs: existing?.specs || [],
                });
              }
              return Array.from(map.values());
            });
          }

          if (!officesSnap.empty) {
            setOffices((prev) => {
              const map = new Map(prev.map((o) => [o.id, o]));
              for (const d of officesSnap.docs) {
                const data = d.data();
                const existing = map.get(d.id);
                map.set(d.id, {
                  id: d.id,
                  name: String(data.name || existing?.name || 'Oficina'),
                  responsable: String(data.responsable || existing?.responsable || 'Por asignar'),
                  location: String(data.location || existing?.location || 'Sede Central'),
                  icon: existing?.icon || 'apartment',
                  count: existing?.count || 0,
                });
              }
              return Array.from(map.values());
            });
          }

          if (!delivSnap.empty) {
            setDeliveries((prev) => {
              const map = new Map(prev.map((r) => [r.acta, r]));
              for (const d of delivSnap.docs) {
                const data = d.data();
                if (!map.has(d.id)) {
                  const full = String(data.responsableName || 'Usuario Responsable').split(' ');
                  map.set(d.id, {
                    acta: String(data.acta || d.id),
                    fecha: String(data.fecha || ''),
                    tipoEntrega: String(data.tipoEntrega || 'Entrega'),
                    responsable: {
                      dni: String(data.responsableDni || ''),
                      nombres: full[0] || '',
                      apellidos: full.slice(1).join(' '),
                      direccion: 'Sede Institucional',
                      correo: '',
                      celular: '',
                      profesion: '',
                      oficina: String(data.responsableOficina || ''),
                    },
                    quienEntrega: {
                      nombres: String(data.quienEntregaName || ''),
                      dni: '',
                      cargo: 'Encargado',
                    },
                    observaciones: String(data.observaciones || ''),
                    items: [],
                  });
                }
              }
              return Array.from(map.values());
            });
          }

          if (!movSnap.empty) {
            setAssetMovements((prev) => {
              const map = new Map(prev.map((m) => [m.id, m]));
              for (const d of movSnap.docs) {
                const data = d.data();
                map.set(d.id, {
                  id: d.id,
                  tipo: data.tipo === 'Egreso' ? 'Egreso' : 'Ingreso',
                  subtipo: String(data.subtipo || 'Movimiento'),
                  fecha: String(data.fecha || ''),
                  documentoRef: String(data.documentoRef || d.id),
                  assetId: String(data.assetId || ''),
                  assetName: String(data.assetName || 'Bien'),
                  assetCategory: String(data.assetCategory || 'Otros'),
                  assetBrand: String(data.assetBrand || 'OCTA'),
                  assetModel: String(data.assetModel || 'Estándar'),
                  assetPat: String(data.assetPat || ''),
                  assetSerial: String(data.assetSerial || ''),
                  cantidad: Number(data.cantidad ?? 1),
                  oficina: String(data.oficina || ''),
                  personaNombre: String(data.personaNombre || ''),
                  personaDni: String(data.personaDni || ''),
                  observaciones: String(data.observaciones || ''),
                });
              }
              return Array.from(map.values());
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'assets|offices|deliveries|movements');
        }
      } else {
        setScreen('login');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Error al sincronizar el perfil del usuario.'
      );
    } finally {
      setAuthProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user && user.emailVerified) {
        void syncVerifiedUser(user);
      } else {
        setAuthProfile(null);
        setAuthProfileLoading(false);
        setScreen('login');
      }
    });
    return unsubscribe;
  }, [syncVerifiedUser]);

  const refreshAuthUser = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    await current.reload();
    const updated = auth.currentUser;
    setAuthUser(updated ? ({ ...updated } as User) : null);
    if (updated && updated.emailVerified) {
      await syncVerifiedUser(updated);
    }
  }, [syncVerifiedUser]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setAuthProfile(null);
    setScreen('login');
  }, []);

  const setRole = (nextRole: Role, customName?: string) => {
    setRoleState(nextRole);
    const label =
      customName ||
      (nextRole === 'admin' ? 'Super Admin' : nextRole === 'user1' ? 'Admin Op. 1' : 'Admin Op. 2');
    setUserName(label);
  };

  const navigate = (
    nextScreen: AppScreen,
    opts?: {
      assetId?: string;
      category?: string;
      actaId?: string;
      editAssetId?: string;
      autoExport?: boolean;
    }
  ) => {
    if (!authUser || !authUser.emailVerified || authProfile?.estado !== 'Aprobado') {
      setScreen('login');
      return;
    }
    if (opts?.assetId) setSelectedAssetId(opts.assetId);
    if (opts?.category !== undefined) setInventoryCategory(opts.category);
    if (opts?.actaId) setSelectedActaId(opts.actaId);
    if (opts?.editAssetId !== undefined) setEditingAssetId(opts.editAssetId);
    else if (nextScreen === 'agregar-editar' && opts?.editAssetId === undefined)
      setEditingAssetId(null);
    setAutoExport(Boolean(opts?.autoExport));
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const registerAdmin = (account: Omit<AdminAccount, 'estado'>) => {
    setAdmins((prev) => [...prev, { ...account, estado: 'Pendiente de aprobación' }]);
  };

  const approveAdmin = (correo: string) => {
    const target = admins.find((a) => a.correo.toLowerCase() === correo.toLowerCase());
    setAdmins((prev) =>
      prev.map((a) =>
        a.correo.toLowerCase() === correo.toLowerCase() ? { ...a, estado: 'Aprobado' } : a
      )
    );
    if (target?.uid && authUser?.emailVerified) {
      const path = `users/${target.uid}`;
      void updateDoc(doc(db, 'users', target.uid), {
        estado: 'Aprobado',
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, path));
    }
  };

  const rejectAdmin = (correo: string) => {
    const target = admins.find((a) => a.correo.toLowerCase() === correo.toLowerCase());
    setAdmins((prev) => prev.filter((a) => a.correo.toLowerCase() !== correo.toLowerCase()));
    if (target?.uid && authUser?.emailVerified) {
      const path = `users/${target.uid}`;
      void deleteDoc(doc(db, 'users', target.uid, 'private', 'info'))
        .then(() => deleteDoc(doc(db, 'users', target.uid!)))
        .catch((err) => handleFirestoreError(err, OperationType.DELETE, path));
    }
  };

  const normalizeCatName = (cat: string): string => {
    if (cat === 'Monitor') return 'Monitores';
    if (cat === 'Impresora') return 'Impresoras';
    if (cat === 'Escritorio') return 'Escritorios';
    if (cat === 'Silla') return 'Sillas';
    return cat;
  };

  const syncAssetToFirestore = (asset: Asset, isNew: boolean) => {
    if (!authUser?.emailVerified || !authProfile || authProfile.estado !== 'Aprobado') return;
    const path = `assets/${asset.id}`;
    const ref = doc(db, 'assets', asset.id);
    const fullPayload = {
      id: asset.id.slice(0, 128),
      orgId: 'octa',
      name: asset.name.slice(0, 140),
      category: asset.category.slice(0, 60),
      pat: asset.pat.slice(0, 60),
      serial: asset.serial.slice(0, 80),
      office: asset.office.slice(0, 80),
      status: asset.status,
      stock: Math.max(0, asset.stock),
      minStock: Math.max(0, asset.minStock),
      notes: (asset.notes || '').slice(0, 1000),
      ownerUid: authUser.uid,
      updatedAt: serverTimestamp(),
    };

    if (isNew && authProfile.role === 'admin') {
      void setDoc(ref, fullPayload).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, path)
      );
      return;
    }

    void getDoc(ref)
      .then((snap) => {
        if (!snap.exists()) {
          if (authProfile.role === 'admin') {
            return setDoc(ref, fullPayload);
          }
          return undefined;
        }
        if (authProfile.role === 'admin') {
          return updateDoc(ref, {
            name: fullPayload.name,
            category: fullPayload.category,
            pat: fullPayload.pat,
            serial: fullPayload.serial,
            office: fullPayload.office,
            status: fullPayload.status,
            stock: fullPayload.stock,
            minStock: fullPayload.minStock,
            notes: fullPayload.notes,
            updatedAt: serverTimestamp(),
          });
        }
        return updateDoc(ref, {
          office: fullPayload.office,
          status: fullPayload.status,
          stock: fullPayload.stock,
          notes: fullPayload.notes,
          updatedAt: serverTimestamp(),
        });
      })
      .catch((err) => handleFirestoreError(err, OperationType.WRITE, path));
  };

  const saveAsset = (asset: Asset) => {
    const exists = assets.some((a) => a.id === asset.id);
    setAssets((prev) => {
      if (exists) {
        return prev.map((a) => (a.id === asset.id ? asset : a));
      }
      return [asset, ...prev];
    });
    syncAssetToFirestore(asset, !exists);

    setMovements((prev) => [
      {
        id: `mov-${Date.now()}`,
        tipo: exists ? 'Edición' : 'Ingreso',
        timeLabel: 'Ahora',
        title: `${asset.name} (${exists ? 'act.' : `+${asset.stock}`})`,
        detail: asset.office,
        code: asset.pat,
        assetId: asset.id,
      },
      ...prev,
    ]);
    setSelectedAssetId(asset.id);
  };

  const deleteAsset = (id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
    if (authUser?.emailVerified && authProfile?.role === 'admin') {
      const path = `assets/${id}`;
      void getDoc(doc(db, 'assets', id))
        .then((snap) => {
          if (snap.exists()) {
            return deleteDoc(doc(db, 'assets', id));
          }
          return undefined;
        })
        .catch((err) => handleFirestoreError(err, OperationType.DELETE, path));
    }
  };

  const adjustAssetStock = (id: string, delta: number, absolute?: number) => {
    const existing = assets.find((a) => a.id === id);
    if (!existing) return;
    const nextStock =
      absolute !== undefined ? Math.max(0, absolute) : Math.max(0, existing.stock + delta);
    const updated = { ...existing, stock: nextStock };

    setAssets((prev) => prev.map((a) => (a.id === id ? updated : a)));
    syncAssetToFirestore(updated, false);
  };

  const updateAssetNotes = (id: string, notes: string) => {
    const existing = assets.find((a) => a.id === id);
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, notes } : a)));
    if (existing) syncAssetToFirestore({ ...existing, notes }, false);
  };

  const moveAssetOffice = (id: string, officeName: string) => {
    const asset = assets.find((a) => a.id === id);
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, office: officeName } : a)));
    if (asset) {
      syncAssetToFirestore({ ...asset, office: officeName }, false);
      setMovements((prev) => [
        {
          id: `mov-${Date.now()}`,
          tipo: 'Edición',
          timeLabel: 'Ahora',
          title: asset.name,
          detail: `Traslado: ${asset.office} → ${officeName}`,
          code: asset.pat,
          assetId: asset.id,
        },
        ...prev,
      ]);
    }
  };

  const addCustomCategory = (cat: CustomCategory) => {
    setCustomCategories((prev) => {
      if (prev.some((c) => c.name.toLowerCase() === cat.name.toLowerCase())) return prev;
      return [...prev, cat];
    });
  };

  const addOffice = (office: Omit<Office, 'id' | 'count' | 'icon'>) => {
    const newId = `of-${Date.now()}`;
    setOffices((prev) => [
      ...prev,
      {
        id: newId,
        name: office.name,
        responsable: office.responsable,
        location: office.location,
        icon: 'apartment',
        count: 0,
      },
    ]);
    if (authUser?.emailVerified && authProfile?.role === 'admin') {
      const path = `offices/${newId}`;
      void setDoc(doc(db, 'offices', newId), {
        id: newId,
        orgId: 'octa',
        name: office.name.slice(0, 80),
        responsable: office.responsable.slice(0, 120),
        location: office.location.slice(0, 120),
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, path));
    }
  };

  const addUser = (user: Omit<ResponsibleUser, 'id' | 'bienesCount' | 'accentColor'>) => {
    const palette = ['#1A365D', '#1D4ED8', '#15803D', '#A73A00'];
    setUsers((prev) => [
      ...prev,
      {
        ...user,
        id: `u-${Date.now()}`,
        bienesCount: 0,
        accentColor: palette[prev.length % palette.length],
      },
    ]);
  };

  const persistMovementToFirestore = (mov: AssetMovementRecord) => {
    if (!authUser?.emailVerified || !authProfile || authProfile.estado !== 'Aprobado') return;
    const path = `movements/${mov.id}`;
    void setDoc(doc(db, 'movements', mov.id), {
      id: mov.id.slice(0, 128),
      orgId: 'octa',
      tipo: mov.tipo,
      subtipo: mov.subtipo.slice(0, 80),
      fecha: mov.fecha.slice(0, 32),
      documentoRef: mov.documentoRef.slice(0, 60),
      assetId: mov.assetId.slice(0, 128),
      assetName: mov.assetName.slice(0, 140),
      assetCategory: mov.assetCategory.slice(0, 60),
      assetBrand: mov.assetBrand.slice(0, 80),
      assetModel: mov.assetModel.slice(0, 80),
      assetPat: mov.assetPat.slice(0, 60),
      assetSerial: mov.assetSerial.slice(0, 80),
      cantidad: Math.max(1, Math.min(10000, mov.cantidad)),
      oficina: mov.oficina.slice(0, 80),
      personaNombre: mov.personaNombre.slice(0, 140),
      personaDni: mov.personaDni.slice(0, 20),
      observaciones: (mov.observaciones || '').slice(0, 1000),
      createdByUid: authUser.uid,
      createdAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.CREATE, path));
  };

  const registerAssetMovement: PatrimonioContextValue['registerAssetMovement'] = (input) => {
    const qty = Math.max(1, Math.floor(input.cantidad));
    const existing = input.existingAssetId
      ? assets.find((a) => a.id === input.existingAssetId)
      : assets.find(
          (a) =>
            a.pat.toLowerCase() === input.assetData.pat.trim().toLowerCase() &&
            input.assetData.pat.trim() !== ''
        );

    if (input.tipo === 'Egreso') {
      if (!existing) {
        return {
          ok: false,
          error: 'Selecciona un bien existente de la Base de Datos General para registrar un egreso.',
        };
      }
      if (qty > existing.stock) {
        return {
          ok: false,
          error: `Stock insuficiente para egresar ${qty} uds. Disponible actual: ${existing.stock} uds.`,
        };
      }
    }

    let finalAsset: Asset;
    if (existing) {
      const nextStock =
        input.tipo === 'Ingreso' ? existing.stock + qty : Math.max(0, existing.stock - qty);
      const nextStatus: Asset['status'] =
        input.resultingStatus ||
        (input.tipo === 'Ingreso'
          ? 'Disponible'
          : nextStock === 0
          ? 'Asignado'
          : existing.status);

      finalAsset = {
        ...existing,
        name: input.assetData.name.trim() || existing.name,
        category: input.assetData.category.trim() || existing.category,
        brand: input.assetData.brand.trim() || existing.brand,
        model: input.assetData.model.trim() || existing.model,
        serial: input.assetData.serial.trim() || existing.serial,
        pat: input.assetData.pat.trim() || existing.pat,
        office: input.oficina.trim() || existing.office,
        status: nextStatus,
        stock: nextStock,
        notes: input.observaciones.trim() ? input.observaciones.trim() : existing.notes,
      };
      setAssets((prev) => prev.map((a) => (a.id === finalAsset.id ? finalAsset : a)));
      syncAssetToFirestore(finalAsset, false);
    } else {
      const normCat = normalizeCatName(input.assetData.category.trim() || 'Otros');
      const newAssetId = `asset-${Date.now()}`;
      finalAsset = {
        id: newAssetId,
        name: input.assetData.name.trim(),
        category: normCat,
        brand: input.assetData.brand.trim() || 'OCTA',
        model: input.assetData.model.trim() || 'Estándar',
        serial: input.assetData.serial.trim(),
        pat: input.assetData.pat.trim(),
        office: input.oficina.trim() || 'Administración',
        status: input.resultingStatus || 'Disponible',
        stock: qty,
        minStock: Math.max(1, input.assetData.minStock ?? 2),
        photo:
          input.assetData.photo ||
          ASSET_IMAGES[normCat] ||
          ASSET_IMAGES[input.assetData.category] ||
          ASSET_IMAGES.CPU,
        notes: input.observaciones.trim() || 'Ingreso registrado en Base de Datos General.',
        specs: [
          { label: 'Marca', value: input.assetData.brand.trim() || 'OCTA' },
          { label: 'Modelo', value: input.assetData.model.trim() || 'Estándar' },
          { label: 'N° de Serie', value: input.assetData.serial.trim() },
          { label: 'Código Patrimonial', value: input.assetData.pat.trim() },
        ],
      };
      setAssets((prev) => [finalAsset, ...prev]);
      syncAssetToFirestore(finalAsset, true);
    }

    const prefix = input.tipo === 'Ingreso' ? 'ING' : 'EGR';
    const docRef =
      input.documentoRef?.trim() ||
      `${prefix}-2026-${String(Math.floor(100 + Math.random() * 899)).padStart(4, '0')}`;

    const movementRecord: AssetMovementRecord = {
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tipo: input.tipo,
      subtipo: input.subtipo.trim() || (input.tipo === 'Ingreso' ? 'Ingreso a Almacén' : 'Egreso a Oficina'),
      fecha: input.fecha.trim() || new Date().toLocaleDateString('es-PE'),
      documentoRef: docRef,
      assetId: finalAsset.id,
      assetName: finalAsset.name,
      assetCategory: finalAsset.category,
      assetBrand: finalAsset.brand || 'OCTA',
      assetModel: finalAsset.model || 'Estándar',
      assetPat: finalAsset.pat,
      assetSerial: finalAsset.serial,
      cantidad: qty,
      oficina: input.oficina.trim() || 'Administración',
      personaNombre: input.personaNombre.trim() || 'Encargado OCTA',
      personaDni: input.personaDni.trim(),
      observaciones: input.observaciones.trim(),
    };

    setAssetMovements((prev) => [movementRecord, ...prev]);
    persistMovementToFirestore(movementRecord);

    if (input.tipo === 'Egreso' && input.personaDni.trim()) {
      setUsers((prev) =>
        prev.map((u) =>
          u.dni === input.personaDni.trim() ? { ...u, bienesCount: u.bienesCount + qty } : u
        )
      );
    }

    setMovements((prev) => [
      {
        id: movementRecord.id,
        tipo: input.tipo,
        timeLabel: 'Ahora',
        title: `${finalAsset.name} (${input.tipo === 'Ingreso' ? '+' : '-'}${qty})`,
        detail: `${movementRecord.oficina} · ${movementRecord.personaNombre}`,
        code: `${finalAsset.pat} · ${movementRecord.documentoRef}`,
        assetId: finalAsset.id,
      },
      ...prev,
    ]);

    setSelectedAssetId(finalAsset.id);
    return { ok: true, movement: movementRecord, asset: finalAsset };
  };

  const recordDelivery = (record: DeliveryRecord, deliveredPatCodes: string[]) => {
    setDeliveries((prev) => [record, ...prev]);
    setSelectedActaId(record.acta);

    const matchedAssets = assets.filter((a) => deliveredPatCodes.includes(a.pat));

    setAssets((prev) =>
      prev.map((a) => {
        if (!deliveredPatCodes.includes(a.pat)) return a;
        const updated = {
          ...a,
          status: 'Asignado' as const,
          office: record.responsable.oficina,
          stock: Math.max(0, a.stock - 1),
        };
        syncAssetToFirestore(updated, false);
        return updated;
      })
    );

    const newMovs: AssetMovementRecord[] = matchedAssets.map((a, idx) => ({
      id: `mov-del-${Date.now()}-${idx}`,
      tipo: 'Egreso',
      subtipo: record.tipoEntrega || 'Entrega / Asignación',
      fecha: record.fecha,
      documentoRef: record.acta,
      assetId: a.id,
      assetName: a.name,
      assetCategory: a.category,
      assetBrand: a.brand || 'OCTA',
      assetModel: a.model || 'Estándar',
      assetPat: a.pat,
      assetSerial: a.serial,
      cantidad: 1,
      oficina: record.responsable.oficina,
      personaNombre: `${record.responsable.nombres} ${record.responsable.apellidos}`.trim(),
      personaDni: record.responsable.dni,
      observaciones: record.observaciones,
    }));

    if (newMovs.length > 0) {
      setAssetMovements((prev) => [...newMovs, ...prev]);
      newMovs.forEach(persistMovementToFirestore);
    }

    setUsers((prev) =>
      prev.map((u) =>
        u.dni === record.responsable.dni
          ? { ...u, bienesCount: u.bienesCount + record.items.length }
          : u
      )
    );

    setMovements((prev) => [
      {
        id: `mov-${Date.now()}`,
        tipo: 'Egreso',
        timeLabel: 'Ahora',
        title: record.items[0]?.detalle || record.tipoEntrega,
        detail: `${record.responsable.oficina} · ${record.responsable.nombres} ${record.responsable.apellidos}`,
        code: record.acta,
      },
      ...prev,
    ]);

    if (authUser?.emailVerified && authProfile?.estado === 'Aprobado') {
      const path = `deliveries/${record.acta}`;
      void setDoc(doc(db, 'deliveries', record.acta), {
        acta: record.acta.slice(0, 128),
        orgId: 'octa',
        fecha: record.fecha.slice(0, 32),
        tipoEntrega: record.tipoEntrega.slice(0, 80),
        responsableName: `${record.responsable.nombres} ${record.responsable.apellidos}`.trim().slice(0, 140),
        responsableDni: record.responsable.dni.slice(0, 20),
        responsableOficina: record.responsable.oficina.slice(0, 80),
        quienEntregaName: record.quienEntrega.nombres.slice(0, 140),
        observaciones: (record.observaciones || '').slice(0, 1000),
        itemsCount: Math.max(1, record.items.length),
        createdByUid: authUser.uid,
        createdAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, path));
    }
  };

  const categorySummaries = useMemo<CategorySummary[]>(() => {
    const iconMap = new Map(INITIAL_CATEGORY_SUMMARIES.map((c) => [c.name, c]));
    customCategories.forEach((cc) => {
      if (!iconMap.has(cc.name)) {
        iconMap.set(cc.name, {
          name: cc.name,
          icon: cc.icon || 'devices_other',
          total: 0,
          disponibles: 0,
          asignados: 0,
          mantenimiento: 0,
          baja: 0,
          lowThreshold: 2,
        });
      }
    });

    const map = new Map<string, CategorySummary>();
    iconMap.forEach((base, key) => {
      map.set(key, {
        ...base,
        total: 0,
        disponibles: 0,
        asignados: 0,
        mantenimiento: 0,
        baja: 0,
      });
    });

    for (const asset of assets) {
      const normCat = normalizeCatName(asset.category || 'Otros');
      if (!map.has(normCat)) {
        map.set(normCat, {
          name: normCat,
          icon: 'devices_other',
          total: 0,
          disponibles: 0,
          asignados: 0,
          mantenimiento: 0,
          baja: 0,
          lowThreshold: asset.minStock || 2,
        });
      }
      const entry = map.get(normCat)!;
      entry.total += asset.stock;
      if (asset.status === 'Disponible') entry.disponibles += asset.stock;
      else if (asset.status === 'Asignado') entry.asignados += asset.stock;
      else if (asset.status === 'Mantenimiento') entry.mantenimiento += asset.stock;
      else if (asset.status === 'Dado de baja') entry.baja += asset.stock;
    }

    return Array.from(map.values());
  }, [assets, customCategories]);

  const stockTotals = useMemo(() => {
    return assets.reduce(
      (acc, a) => ({
        total: acc.total + a.stock,
        totalRecords: acc.totalRecords + 1,
        disponibles: acc.disponibles + (a.status === 'Disponible' ? a.stock : 0),
        asignados: acc.asignados + (a.status === 'Asignado' ? a.stock : 0),
        mantenimiento: acc.mantenimiento + (a.status === 'Mantenimiento' ? a.stock : 0),
        baja: acc.baja + (a.status === 'Dado de baja' ? a.stock : 0),
        bajaRecords: acc.bajaRecords + (a.status === 'Dado de baja' ? 1 : 0),
      }),
      {
        total: 0,
        totalRecords: 0,
        disponibles: 0,
        asignados: 0,
        mantenimiento: 0,
        baja: 0,
        bajaRecords: 0,
      }
    );
  }, [assets]);

  const value: PatrimonioContextValue = {
    authUser,
    authReady,
    authProfileLoading,
    authProfile,
    authError,
    clearAuthError: () => setAuthError(null),
    signOutUser,
    refreshAuthUser,
    savePendingRegistrationMeta,
    screen,
    navigate,
    role,
    userName,
    setRole,
    isAdmin: role === 'admin',
    admins,
    registerAdmin,
    approveAdmin,
    rejectAdmin,
    assets,
    selectedAssetId,
    setSelectedAssetId,
    editingAssetId,
    setEditingAssetId,
    inventorySearch,
    setInventorySearch,
    inventoryCategory,
    setInventoryCategory,
    saveAsset,
    deleteAsset,
    adjustAssetStock,
    updateAssetNotes,
    moveAssetOffice,
    categorySummaries,
    customCategories,
    addCustomCategory,
    stockTotals,
    offices,
    addOffice,
    users,
    addUser,
    deliveries,
    selectedActaId,
    setSelectedActaId,
    recordDelivery,
    movements,
    assetMovements,
    registerAssetMovement,
    autoExport,
    setAutoExport,
  };

  return <PatrimonioContext.Provider value={value}>{children}</PatrimonioContext.Provider>;
};

export function usePatrimonio(): PatrimonioContextValue {
  const ctx = useContext(PatrimonioContext);
  if (!ctx) throw new Error('usePatrimonio must be used within PatrimonioProvider');
  return ctx;
}
