import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ModuleType,
  Branch,
  StoreSettings,
  Patient,
  Prescription,
  WorkOrder,
  Invoice,
  Product,
  CashMovement,
  OrderStatus,
} from '../types';
import {
  MODULE_THEMES,
  INITIAL_STORE_SETTINGS,
  INITIAL_BRANCHES,
  INITIAL_PATIENTS,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_INVOICES,
  INITIAL_CASH_MOVEMENTS,
} from '../data/mockData';
import { dbService } from '../services/supabaseService';
import { isSupabaseConfigured } from '../lib/supabase';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface AppContextType {
  activeModule: ModuleType;
  setActiveModule: (module: ModuleType) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  activeBranch: Branch;
  setActiveBranch: (branch: Branch) => void;
  branches: Branch[];
  isMultiBranch: boolean;
  setIsMultiBranch: (enabled: boolean) => void;
  addBranch: (branchData: Omit<Branch, 'id'>) => Branch;
  // Store Settings (Optical Store Profile)
  storeSettings: StoreSettings;
  updateStoreSettings: (settings: StoreSettings) => void;
  isStoreSettingsOpen: boolean;
  setIsStoreSettingsOpen: (open: boolean) => void;
  // Access Control: Seller (no costs) vs Owner/Admin (PIN protected)
  userRole: 'seller' | 'admin';
  isAdmin: boolean;
  unlockAdminMode: (pin: string) => boolean;
  lockAdminMode: () => void;
  isPinModalOpen: boolean;
  setIsPinModalOpen: (open: boolean) => void;
  openProtectedSettings: () => void;
  // Patients & Prescriptions
  patients: Patient[];
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'totalOrdersCount' | 'prescriptions'>) => Patient;
  updatePatient: (patient: Patient) => void;
  addPrescriptionToPatient: (patientId: string, prescription: Omit<Prescription, 'id'>) => void;
  // Orders
  orders: WorkOrder[];
  addWorkOrder: (order: Omit<WorkOrder, 'id' | 'createdAt'>) => WorkOrder;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateWorkOrder: (order: WorkOrder) => void;
  // Invoices & Cash
  invoices: Invoice[];
  createInvoice: (invoice: Omit<Invoice, 'id' | 'time' | 'cae' | 'caeVto'>) => Invoice;
  cashMovements: CashMovement[];
  addCashMovement: (movement: Omit<CashMovement, 'id' | 'date' | 'time'>) => void;
  // Products
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProductStock: (productId: string, branchId: string, delta: number) => void;
  transferStock: (productId: string, fromBranchId: string, toBranchId: string, quantity: number) => void;
  toggleProductWebVisibility: (productId: string) => void;
  deleteProduct: (productId: string) => void;
  // Notifications
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  // Reset demo
  resetToDefaults: () => void;
  // Global search modal
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  // Cloud sync status
  isCloudConnected: boolean;
  isSyncing: boolean;
  syncWithCloud: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme and Module
  const [activeModule, setActiveModuleState] = useState<ModuleType>(() => {
    return (localStorage.getItem('visioncloud_module') as ModuleType) || 'clients';
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('visioncloud_theme');
    if (saved !== null) return saved === 'dark';
    return true; // Default to dark mode as requested
  });

  // Apply dark mode class to documentElement
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('visioncloud_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('visioncloud_theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  const setActiveModule = (mod: ModuleType) => {
    setActiveModuleState(mod);
    localStorage.setItem('visioncloud_module', mod);
  };

  // Single Store vs Multi-Branch mode (Default: Local Único)
  const [isMultiBranch, setIsMultiBranchState] = useState<boolean>(() => {
    return localStorage.getItem('visioncloud_multibranch') === 'true';
  });

  const setIsMultiBranch = (enabled: boolean) => {
    setIsMultiBranchState(enabled);
    localStorage.setItem('visioncloud_multibranch', enabled ? 'true' : 'false');
    if (enabled && branches.length <= 1) {
      setBranches(INITIAL_BRANCHES);
    }
  };

  // Branches
  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('visioncloud_branches');
    if (saved) return JSON.parse(saved);
    return isMultiBranch ? INITIAL_BRANCHES : [INITIAL_BRANCHES[0]];
  });

  useEffect(() => {
    localStorage.setItem('visioncloud_branches', JSON.stringify(branches));
  }, [branches]);

  const [activeBranch, setActiveBranchState] = useState<Branch>(() => {
    const saved = localStorage.getItem('visioncloud_branch_id');
    const found = branches.find((b) => b.id === saved);
    return found || branches[0] || INITIAL_BRANCHES[0];
  });

  const setActiveBranch = (b: Branch) => {
    setActiveBranchState(b);
    localStorage.setItem('visioncloud_branch_id', b.id);
  };

  // Store Settings (Optical Store Profile)
  const [storeSettings, setStoreSettingsState] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('visioncloud_store_settings');
    if (saved) {
      try {
        return { ...INITIAL_STORE_SETTINGS, ...JSON.parse(saved) };
      } catch {
        return INITIAL_STORE_SETTINGS;
      }
    }
    return INITIAL_STORE_SETTINGS;
  });

  const [isStoreSettingsOpen, setIsStoreSettingsOpen] = useState<boolean>(false);

  // Access Control: starts in 'seller' mode by default (costs hidden for employees)
  const [userRole, setUserRole] = useState<'seller' | 'admin'>(() => {
    return sessionStorage.getItem('visioncloud_role') === 'admin' ? 'admin' : 'seller';
  });
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [pendingOpenSettings, setPendingOpenSettings] = useState<boolean>(false);

  const isAdmin = userRole === 'admin';

  const unlockAdminMode = (pin: string): boolean => {
    const validPin = (storeSettings.adminPin || '1234').trim();
    if (pin.trim() === validPin) {
      setUserRole('admin');
      sessionStorage.setItem('visioncloud_role', 'admin');
      setIsPinModalOpen(false);
      addToast({
        type: 'success',
        title: 'Modo Dueño / Admin activado',
        message: 'Ahora podés ver costos, márgenes y acceder a la configuración.',
      });
      if (pendingOpenSettings) {
        setPendingOpenSettings(false);
        setIsStoreSettingsOpen(true);
      }
      return true;
    }
    return false;
  };

  const lockAdminMode = () => {
    setUserRole('seller');
    sessionStorage.removeItem('visioncloud_role');
    setIsStoreSettingsOpen(false);
    addToast({
      type: 'info',
      title: 'Modo Vendedor activado',
      message: 'Costos y configuración protegidos. Solo lista de precios visible.',
    });
  };

  const openProtectedSettings = () => {
    if (isAdmin) {
      setIsStoreSettingsOpen(true);
    } else {
      setPendingOpenSettings(true);
      setIsPinModalOpen(true);
    }
  };

  useEffect(() => {
    localStorage.setItem('visioncloud_store_settings', JSON.stringify(storeSettings));
    document.title = `${storeSettings.name} | VisionCloud Core`;
  }, [storeSettings]);

  const updateStoreSettings = (updated: StoreSettings) => {
    setStoreSettingsState(updated);
    dbService.upsertStoreSettings(updated).catch(console.error);

    // Keep primary branch in sync with store name/address/phone
    setBranches((prev) => {
      if (prev.length === 0) return prev;
      const mainIndex = prev.findIndex((b) => b.isMain);
      const targetIdx = mainIndex >= 0 ? mainIndex : 0;
      const updatedMainBranch: Branch = {
        ...prev[targetIdx],
        name: updated.name,
        address: updated.address,
        city: updated.city,
        phone: updated.phone,
      };
      dbService.upsertBranch(updatedMainBranch).catch(console.error);
      if (activeBranch.id === updatedMainBranch.id) {
        setActiveBranchState(updatedMainBranch);
      }
      return prev.map((b, i) => (i === targetIdx ? updatedMainBranch : b));
    });

    addToast({
      type: 'success',
      title: 'Datos de la óptica guardados',
      message: `${updated.name} se actualizó en todo el sistema y en la nube.`,
    });
  };

  // Cloud sync state
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Sync with Supabase Cloud
  const syncWithCloud = async () => {
    if (!isSupabaseConfigured()) return;
    try {
      setIsSyncing(true);
      const dbProducts = await dbService.fetchProducts();
      if (dbProducts !== null) {
        setIsCloudConnected(true);
        if (dbProducts.length > 0) {
          setProducts(dbProducts);
        } else {
          // If remote is empty, seed from current local state
          for (const p of products) {
            await dbService.upsertProduct(p);
          }
        }

        const dbStoreSettings = await dbService.fetchStoreSettings();
        if (dbStoreSettings) {
          setStoreSettingsState((prev) => ({ ...INITIAL_STORE_SETTINGS, ...prev, ...dbStoreSettings }));
        } else {
          await dbService.upsertStoreSettings(storeSettings);
        }

        const dbBranches = await dbService.fetchBranches();
        if (dbBranches && dbBranches.length > 0) {
          setBranches(dbBranches);
          setActiveBranchState((curr) => dbBranches.find((b) => b.id === curr.id) || dbBranches[0]);
        } else if (dbBranches) {
          for (const b of branches) {
            await dbService.upsertBranch(b);
          }
        }

        const dbPatients = await dbService.fetchPatients();
        if (dbPatients && dbPatients.length > 0) {
          setPatients(dbPatients);
        } else if (dbPatients) {
          for (const pat of patients) {
            await dbService.upsertPatient(pat);
          }
        }

        const dbOrders = await dbService.fetchOrders();
        if (dbOrders && dbOrders.length > 0) {
          setOrders(dbOrders);
        } else if (dbOrders) {
          for (const ord of orders) {
            await dbService.upsertOrder(ord);
          }
        }

        const dbInvoices = await dbService.fetchInvoices();
        if (dbInvoices && dbInvoices.length > 0) {
          setInvoices(dbInvoices);
        } else if (dbInvoices) {
          for (const inv of invoices) {
            await dbService.upsertInvoice(inv);
          }
        }

        const dbCash = await dbService.fetchCashMovements();
        if (dbCash && dbCash.length > 0) {
          setCashMovements(dbCash);
        } else if (dbCash) {
          for (const c of cashMovements) {
            await dbService.upsertCashMovement(c);
          }
        }
      } else {
        setIsCloudConnected(false);
      }
    } catch (e) {
      console.warn('Sync error with Supabase:', e);
      setIsCloudConnected(false);
    } finally {
      setIsSyncing(false);
    }
  };

  // Run cloud check on mount
  useEffect(() => {
    syncWithCloud();
  }, []);

  const addBranch = (branchData: Omit<Branch, 'id'>): Branch => {
    const newId = `branch-${Date.now().toString(36)}`;
    const newBranch: Branch = {
      ...branchData,
      id: newId,
    };
    const updated = [...branches, newBranch];
    setBranches(updated);
    setIsMultiBranch(true);
    dbService.upsertBranch(newBranch).catch(console.error);
    addToast({
      type: 'success',
      title: 'Sucursal agregada',
      message: `${newBranch.name} (${newBranch.code}) dada de alta. Se activó el modo multisucursal.`,
    });
    return newBranch;
  };

  // Patients
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('visioncloud_patients');
    return saved ? JSON.parse(saved) : INITIAL_PATIENTS;
  });

  useEffect(() => {
    localStorage.setItem('visioncloud_patients', JSON.stringify(patients));
  }, [patients]);

  // Orders
  const [orders, setOrders] = useState<WorkOrder[]>(() => {
    const saved = localStorage.getItem('visioncloud_orders');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  useEffect(() => {
    localStorage.setItem('visioncloud_orders', JSON.stringify(orders));
  }, [orders]);

  // Invoices
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('visioncloud_invoices');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });

  useEffect(() => {
    localStorage.setItem('visioncloud_invoices', JSON.stringify(invoices));
  }, [invoices]);

  // Cash Movements
  const [cashMovements, setCashMovements] = useState<CashMovement[]>(() => {
    const saved = localStorage.getItem('visioncloud_cash');
    return saved ? JSON.parse(saved) : INITIAL_CASH_MOVEMENTS;
  });

  useEffect(() => {
    localStorage.setItem('visioncloud_cash', JSON.stringify(cashMovements));
  }, [cashMovements]);

  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('visioncloud_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  useEffect(() => {
    localStorage.setItem('visioncloud_products', JSON.stringify(products));
  }, [products]);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Global Search
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  // Keyboard shortcut Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Actions
  const addPatient = (patientData: Omit<Patient, 'id' | 'createdAt' | 'totalOrdersCount' | 'prescriptions'>): Patient => {
    const newId = `pat-${Date.now().toString(36)}`;
    const newPatient: Patient = {
      ...patientData,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
      totalOrdersCount: 0,
      prescriptions: [],
    };
    setPatients((prev) => [newPatient, ...prev]);
    dbService.upsertPatient(newPatient).catch(console.error);
    addToast({
      type: 'success',
      title: 'Paciente registrado',
      message: `${newPatient.fullName} agregado exitosamente a la base de datos.`,
    });
    return newPatient;
  };

  const updatePatient = (updated: Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    dbService.upsertPatient(updated).catch(console.error);
    addToast({
      type: 'info',
      title: 'Ficha actualizada',
      message: `Datos de ${updated.fullName} guardados.`,
    });
  };

  const addPrescriptionToPatient = (patientId: string, rxData: Omit<Prescription, 'id'>) => {
    const rxId = `rx-${Date.now().toString(36)}`;
    const newRx: Prescription = {
      ...rxData,
      id: rxId,
      isCurrent: true,
    };

    setPatients((prev) =>
      prev.map((pat) => {
        if (pat.id === patientId) {
          // Set all existing prescriptions as non-current
          const updatedRxList = pat.prescriptions.map((rx) => ({ ...rx, isCurrent: false }));
          const updatedPat = {
            ...pat,
            prescriptions: [newRx, ...updatedRxList],
          };
          dbService.upsertPatient(updatedPat).catch(console.error);
          return updatedPat;
        }
        return pat;
      })
    );

    addToast({
      type: 'success',
      title: 'Receta guardada',
      message: `Nueva refracción agregada para ${rxData.doctorName}.`,
    });
  };

  const addWorkOrder = (orderData: Omit<WorkOrder, 'id' | 'createdAt'>): WorkOrder => {
    const randomNro = Math.floor(1000 + Math.random() * 9000);
    const orderId = `OT-2024-${randomNro}`;
    const newOrder: WorkOrder = {
      ...orderData,
      id: orderId,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setOrders((prev) => [newOrder, ...prev]);
    dbService.upsertOrder(newOrder).catch(console.error);

    // Update patient orders count
    setPatients((prev) =>
      prev.map((pat) => {
        if (pat.id === orderData.patientId) {
          const updatedPat = { ...pat, totalOrdersCount: pat.totalOrdersCount + 1 };
          dbService.upsertPatient(updatedPat).catch(console.error);
          return updatedPat;
        }
        return pat;
      })
    );

    // If there was a deposit, record cash movement
    if (orderData.depositAmount > 0) {
      addCashMovement({
        type: 'INGRESO',
        category: 'Cobro Seña',
        concept: `Seña ${orderId} (${orderData.patientName})`,
        amount: orderData.depositAmount,
        paymentMethod: orderData.paymentMethod,
        referenceId: orderId,
        branchId: orderData.branchId,
      });
    }

    addToast({
      type: 'success',
      title: 'Orden de Taller creada',
      message: `${orderId} ingresó a ${orderData.status}.`,
    });

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          const updated = { ...o, status: newStatus };
          if (newStatus === 'Entregado' && !o.deliveredAt) {
            updated.deliveredAt = new Date().toISOString().split('T')[0];
          }
          dbService.upsertOrder(updated).catch(console.error);
          return updated;
        }
        return o;
      })
    );

    addToast({
      type: 'info',
      title: 'Estado actualizado',
      message: `${orderId} cambió a "${newStatus}".`,
    });
  };

  const updateWorkOrder = (updatedOrder: WorkOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    dbService.upsertOrder(updatedOrder).catch(console.error);
    addToast({
      type: 'success',
      title: 'Orden modificada',
      message: `Datos de ${updatedOrder.id} actualizados.`,
    });
  };

  const createInvoice = (invData: Omit<Invoice, 'id' | 'time' | 'cae' | 'caeVto'>): Invoice => {
    const randCae = '74' + Math.floor(100000000000 + Math.random() * 900000000000).toString();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const caeVto = futureDate.toISOString().split('T')[0];
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];

    const newInvoice: Invoice = {
      ...invData,
      id: `inv-${Date.now().toString(36)}`,
      time: timeStr,
      cae: randCae,
      caeVto: caeVto,
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    dbService.upsertInvoice(newInvoice).catch(console.error);

    // Record cash movement
    addCashMovement({
      type: 'INGRESO',
      category: 'Venta',
      concept: `${newInvoice.type} ${newInvoice.invoiceNumber} - ${newInvoice.clientName}`,
      amount: newInvoice.total,
      paymentMethod: newInvoice.paymentMethod,
      referenceId: newInvoice.invoiceNumber,
      branchId: newInvoice.branchId,
    });

    // If related to a work order, link it
    if (invData.relatedWorkOrderId) {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === invData.relatedWorkOrderId) {
            const updated = { ...o, invoiceId: newInvoice.invoiceNumber, balanceAmount: 0 };
            dbService.upsertOrder(updated).catch(console.error);
            return updated;
          }
          return o;
        })
      );
    }

    addToast({
      type: 'success',
      title: 'Comprobante emitido con ARCA',
      message: `${newInvoice.type} ${newInvoice.invoiceNumber} autorizada con CAE ${newInvoice.cae.slice(0, 6)}...`,
    });

    return newInvoice;
  };

  const addCashMovement = (mov: Omit<CashMovement, 'id' | 'date' | 'time'>) => {
    const now = new Date();
    const newMovement: CashMovement = {
      ...mov,
      id: `cash-${Date.now().toString(36)}`,
      date: now.toISOString().split('T')[0],
      time: now.toTimeString().split(' ')[0],
    };
    setCashMovements((prev) => [newMovement, ...prev]);
    dbService.upsertCashMovement(newMovement).catch(console.error);
  };

  const addProduct = (pData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...pData,
      id: `prod-${Date.now().toString(36)}`,
    };
    setProducts((prev) => [newProduct, ...prev]);
    dbService.upsertProduct(newProduct).catch(console.error);
    addToast({
      type: 'success',
      title: 'Producto añadido',
      message: `${newProduct.brand} ${newProduct.model} ingresó al catálogo.`,
    });
  };

  const updateProductStock = (productId: string, branchId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === productId) {
          const current = prod.stockByBranch[branchId] || 0;
          const next = Math.max(0, current + delta);
          const updatedProd = {
            ...prod,
            stockByBranch: {
              ...prod.stockByBranch,
              [branchId]: next,
            },
          };
          dbService.upsertProduct(updatedProd).catch(console.error);
          return updatedProd;
        }
        return prod;
      })
    );
    addToast({
      type: 'info',
      title: 'Stock ajustado',
      message: `Nuevo nivel de stock registrado.`,
    });
  };

  const transferStock = (productId: string, fromBranchId: string, toBranchId: string, quantity: number) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === productId) {
          const fromStock = prod.stockByBranch[fromBranchId] || 0;
          if (fromStock < quantity) {
            addToast({
              type: 'error',
              title: 'Error de transferencia',
              message: `Stock insuficiente en la sucursal de origen.`,
            });
            return prod;
          }
          const toStock = prod.stockByBranch[toBranchId] || 0;
          const updatedProd = {
            ...prod,
            stockByBranch: {
              ...prod.stockByBranch,
              [fromBranchId]: fromStock - quantity,
              [toBranchId]: toStock + quantity,
            },
          };
          dbService.upsertProduct(updatedProd).catch(console.error);
          return updatedProd;
        }
        return prod;
      })
    );
    addToast({
      type: 'success',
      title: 'Transferencia realizada',
      message: `Se transfirieron ${quantity} unidades entre sucursales.`,
    });
  };

  const toggleProductWebVisibility = (productId: string) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === productId) {
          const currentVisible = prod.isActiveWeb !== false;
          const newVisible = !currentVisible;
          const updatedProd = {
            ...prod,
            isActiveWeb: newVisible,
          };
          dbService.upsertProduct(updatedProd).catch(console.error);
          addToast({
            type: newVisible ? 'success' : 'info',
            title: newVisible ? 'Publicado en la vidriera' : 'Oculto del catálogo web',
            message: newVisible
              ? `${prod.brand} ${prod.model} ahora es visible para los clientes en la web.`
              : `${prod.brand} ${prod.model} fue quitado de la vidriera pública (se mantiene en inventario interno).`,
          });
          return updatedProd;
        }
        return prod;
      })
    );
  };

  const deleteProduct = (productId: string) => {
    const prodToDelete = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    dbService.deleteProduct(productId).catch(console.error);
    addToast({
      type: 'warning',
      title: 'Producto eliminado',
      message: `${prodToDelete?.brand || 'Artículo'} ${prodToDelete?.model || ''} fue dado de baja definitivamente del catálogo e inventario.`,
    });
  };

  const resetToDefaults = () => {
    localStorage.removeItem('visioncloud_patients');
    localStorage.removeItem('visioncloud_orders');
    localStorage.removeItem('visioncloud_invoices');
    localStorage.removeItem('visioncloud_products');
    localStorage.removeItem('visioncloud_cash');
    localStorage.removeItem('visioncloud_multibranch');
    localStorage.removeItem('visioncloud_branches');
    setIsMultiBranchState(false);
    setBranches([INITIAL_BRANCHES[0]]);
    setActiveBranchState(INITIAL_BRANCHES[0]);
    setPatients(INITIAL_PATIENTS);
    setOrders(INITIAL_ORDERS);
    setInvoices(INITIAL_INVOICES);
    setProducts(INITIAL_PRODUCTS);
    setCashMovements(INITIAL_CASH_MOVEMENTS);
    addToast({
      type: 'info',
      title: 'Datos restaurados',
      message: 'Se cargaron los datos de demostración iniciales (Modo Local Único).',
    });
  };

  return (
    <AppContext.Provider
      value={{
        activeModule,
        setActiveModule,
        isDarkMode,
        toggleDarkMode,
        activeBranch,
        setActiveBranch,
        branches,
        isMultiBranch,
        setIsMultiBranch,
        addBranch,
        storeSettings,
        updateStoreSettings,
        isStoreSettingsOpen,
        setIsStoreSettingsOpen,
        userRole,
        isAdmin,
        unlockAdminMode,
        lockAdminMode,
        isPinModalOpen,
        setIsPinModalOpen,
        openProtectedSettings,
        patients,
        addPatient,
        updatePatient,
        addPrescriptionToPatient,
        orders,
        addWorkOrder,
        updateOrderStatus,
        updateWorkOrder,
        invoices,
        createInvoice,
        cashMovements,
        addCashMovement,
        products,
        addProduct,
        updateProductStock,
        transferStock,
        toggleProductWebVisibility,
        deleteProduct,
        toasts,
        addToast,
        removeToast,
        resetToDefaults,
        isSearchModalOpen,
        setIsSearchModalOpen,
        isCloudConnected,
        isSyncing,
        syncWithCloud,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
