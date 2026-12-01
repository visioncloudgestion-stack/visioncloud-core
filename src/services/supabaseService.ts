import { supabase } from '../lib/supabase';
import { Product, Patient, WorkOrder, Invoice, CashMovement, Branch, StoreSettings } from '../types';

const STORE_SETTINGS_ROW_ID = '__store_settings__';

// ==========================================
// MAPPERS: TypeScript CamelCase <-> SQL SnakeCase
// ==========================================

export const mapProductFromDb = (row: any): Product => {
  const rawM = row.measurements || null;
  const hasFrameDims = rawM && typeof rawM.caliber === 'number';
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    category: row.category,
    brand: row.brand,
    model: row.model,
    color: row.color,
    shape: row.shape,
    material: row.material,
    gender: row.gender,
    costPrice: Number(row.cost_price) || 0,
    salePrice: Number(row.sale_price) || 0,
    minStock: Number(row.min_stock) || 3,
    stockByBranch: row.stock_by_branch || {},
    measurements: hasFrameDims
      ? {
          caliber: rawM.caliber,
          bridge: rawM.bridge,
          temple: rawM.temple,
          diagonal: rawM.diagonal,
          verticalB: rawM.verticalB,
        }
      : undefined,
    contactLensSpecs: rawM?._contactLensSpecs,
    crystalSpecs: rawM?._crystalSpecs,
    accessorySpecs: rawM?._accessorySpecs,
    description: row.description || '',
    image: row.image || '',
    featured: Boolean(row.featured),
    isActiveWeb: row.is_active_web !== false,
  };
};

export const mapProductToDb = (p: Product) => {
  let dbMeasurements: any = p.measurements ? { ...p.measurements } : null;
  if (p.contactLensSpecs || p.crystalSpecs || p.accessorySpecs) {
    dbMeasurements = {
      ...(dbMeasurements || {}),
      ...(p.contactLensSpecs ? { _contactLensSpecs: p.contactLensSpecs } : {}),
      ...(p.crystalSpecs ? { _crystalSpecs: p.crystalSpecs } : {}),
      ...(p.accessorySpecs ? { _accessorySpecs: p.accessorySpecs } : {}),
    };
  }

  return {
    id: p.id,
    code: p.code,
    name: p.name,
    category: p.category,
    brand: p.brand,
    model: p.model,
    color: p.color,
    shape: p.shape,
    material: p.material,
    gender: p.gender,
    cost_price: p.costPrice,
    sale_price: p.salePrice,
    min_stock: p.minStock,
    stock_by_branch: p.stockByBranch,
    measurements: dbMeasurements,
    description: p.description,
    image: p.image,
    featured: p.featured,
    is_active_web: p.isActiveWeb,
  };
};

export const mapPatientFromDb = (row: any): Patient => ({
  id: row.id,
  fullName: row.full_name,
  dni: row.dni,
  phone: row.phone,
  email: row.email,
  address: row.address,
  city: row.city,
  birthDate: row.birth_date,
  healthInsurance: row.health_insurance || { name: 'Particular', plan: 'Sin Cobertura', affiliateNumber: '-' },
  occupation: row.occupation || '',
  prescriptions: row.prescriptions || [],
  notes: row.notes || '',
  createdAt: row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '',
  totalOrdersCount: Number(row.total_orders_count) || 0,
});

export const mapPatientToDb = (p: Patient) => ({
  id: p.id,
  full_name: p.fullName,
  dni: p.dni,
  phone: p.phone,
  email: p.email,
  address: p.address,
  city: p.city,
  birth_date: p.birthDate,
  health_insurance: p.healthInsurance,
  occupation: p.occupation,
  prescriptions: p.prescriptions,
  notes: p.notes,
  total_orders_count: p.totalOrdersCount,
});

export const mapOrderFromDb = (row: any): WorkOrder => ({
  id: row.id,
  patientId: row.patient_id,
  patientName: row.patient_name,
  patientDni: row.patient_dni,
  patientPhone: row.patient_phone,
  patientEmail: row.patient_email,
  prescriptionId: row.prescription_id,
  prescriptionSummary: row.prescription_summary,
  branchId: row.branch_id,
  branchName: row.branch_name,
  frameType: row.frame_type,
  frameBrand: row.frame_brand,
  frameModel: row.frame_model,
  frameColor: row.frame_color,
  frameMeasurements: row.frame_measurements,
  lensCategory: row.lens_category,
  lensMaterial: row.lens_material,
  lensTreatments: row.lens_treatments || [],
  lensLab: row.lens_lab,
  sellerName: row.seller_name,
  technicianName: row.technician_name,
  estimatedDeliveryDate: row.estimated_delivery_date,
  status: row.status,
  totalAmount: Number(row.total_amount) || 0,
  depositAmount: Number(row.deposit_amount) || 0,
  balanceAmount: Number(row.balance_amount) || 0,
  paymentMethod: row.payment_method,
  notes: row.notes || '',
  invoiceId: row.invoice_id,
  deliveredAt: row.delivered_at,
  createdAt: row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '',
});

export const mapOrderToDb = (o: WorkOrder) => ({
  id: o.id,
  patient_id: o.patientId,
  patient_name: o.patientName,
  patient_dni: o.patientDni,
  patient_phone: o.patientPhone,
  patient_email: o.patientEmail,
  prescription_id: o.prescriptionId,
  prescription_summary: o.prescriptionSummary,
  branch_id: o.branchId,
  branch_name: o.branchName,
  frame_type: o.frameType,
  frame_brand: o.frameBrand,
  frame_model: o.frameModel,
  frame_color: o.frameColor,
  frame_measurements: o.frameMeasurements,
  lens_category: o.lensCategory,
  lens_material: o.lensMaterial,
  lens_treatments: o.lensTreatments,
  lens_lab: o.lensLab,
  seller_name: o.sellerName,
  technician_name: o.technicianName,
  estimated_delivery_date: o.estimatedDeliveryDate,
  status: o.status,
  total_amount: o.totalAmount,
  deposit_amount: o.depositAmount,
  balance_amount: o.balanceAmount,
  payment_method: o.paymentMethod,
  notes: o.notes,
  invoice_id: o.invoiceId,
  delivered_at: o.deliveredAt,
});

export const mapInvoiceFromDb = (row: any): Invoice => ({
  id: row.id,
  invoiceNumber: row.invoice_number,
  type: row.type,
  date: row.date,
  time: row.time,
  clientName: row.client_name,
  clientDni: row.client_dni,
  clientAddress: row.client_address,
  clientTaxCondition: row.client_tax_condition,
  branchId: row.branch_id,
  branchName: row.branch_name,
  posNumber: Number(row.pos_number) || 1,
  paymentMethod: row.payment_method,
  cae: row.cae,
  caeVto: row.cae_vto,
  relatedWorkOrderId: row.related_work_order_id,
  items: row.items || [],
  subtotal: Number(row.subtotal) || 0,
  vatRate: Number(row.vat_rate) || 21,
  vatAmount: Number(row.vat_amount) || 0,
  total: Number(row.total) || 0,
});

export const mapInvoiceToDb = (i: Invoice) => ({
  id: i.id,
  invoice_number: i.invoiceNumber,
  type: i.type,
  date: i.date,
  time: i.time,
  client_name: i.clientName,
  client_dni: i.clientDni,
  client_address: i.clientAddress,
  client_tax_condition: i.clientTaxCondition,
  branch_id: i.branchId,
  branch_name: i.branchName,
  pos_number: i.posNumber,
  payment_method: i.paymentMethod,
  cae: i.cae,
  cae_vto: i.caeVto,
  related_work_order_id: i.relatedWorkOrderId,
  items: i.items,
  subtotal: i.subtotal,
  vat_rate: i.vatRate,
  vat_amount: i.vatAmount,
  total: i.total,
});

export const mapCashMovementFromDb = (row: any): CashMovement => ({
  id: row.id,
  date: row.date,
  time: row.time,
  type: row.type,
  category: row.category,
  concept: row.concept,
  amount: Number(row.amount) || 0,
  paymentMethod: row.payment_method,
  referenceId: row.reference_id,
  branchId: row.branch_id,
});

export const mapCashMovementToDb = (c: CashMovement) => ({
  id: c.id,
  date: c.date,
  time: c.time,
  type: c.type,
  category: c.category,
  concept: c.concept,
  amount: c.amount,
  payment_method: c.paymentMethod,
  reference_id: c.referenceId,
  branch_id: c.branchId,
});

export const mapBranchFromDb = (row: any): Branch => ({
  id: row.id,
  name: row.name,
  code: row.code,
  address: row.address,
  city: row.city,
  phone: row.phone,
  isMain: Boolean(row.is_main),
});

export const mapBranchToDb = (b: Branch) => ({
  id: b.id,
  name: b.name,
  code: b.code,
  address: b.address,
  city: b.city,
  phone: b.phone,
  is_main: b.isMain,
});

// ==========================================
// DB SERVICE API CALLS
// ==========================================

export const dbService = {
  // PRODUCTS
  async fetchProducts(): Promise<Product[] | null> {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapProductFromDb);
  },
  async upsertProduct(product: Product) {
    return supabase.from('products').upsert(mapProductToDb(product));
  },
  async deleteProduct(id: string) {
    return supabase.from('products').delete().eq('id', id);
  },

  // PATIENTS
  async fetchPatients(): Promise<Patient[] | null> {
    const { data, error } = await supabase.from('patients').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapPatientFromDb);
  },
  async upsertPatient(patient: Patient) {
    return supabase.from('patients').upsert(mapPatientToDb(patient));
  },

  // ORDERS
  async fetchOrders(): Promise<WorkOrder[] | null> {
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapOrderFromDb);
  },
  async upsertOrder(order: WorkOrder) {
    return supabase.from('orders').upsert(mapOrderToDb(order));
  },

  // INVOICES
  async fetchInvoices(): Promise<Invoice[] | null> {
    const { data, error } = await supabase.from('invoices').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapInvoiceFromDb);
  },
  async upsertInvoice(invoice: Invoice) {
    return supabase.from('invoices').upsert(mapInvoiceToDb(invoice));
  },

  // CASH MOVEMENTS
  async fetchCashMovements(): Promise<CashMovement[] | null> {
    const { data, error } = await supabase.from('cash_movements').select('*').order('created_at', { ascending: false });
    if (error) return null;
    return data.map(mapCashMovementFromDb);
  },
  async upsertCashMovement(movement: CashMovement) {
    return supabase.from('cash_movements').upsert(mapCashMovementToDb(movement));
  },

  // BRANCHES
  async fetchBranches(): Promise<Branch[] | null> {
    const { data, error } = await supabase.from('branches').select('*').order('created_at', { ascending: true });
    if (error) return null;
    return data
      .filter((row: any) => row.id !== STORE_SETTINGS_ROW_ID)
      .map(mapBranchFromDb);
  },
  async upsertBranch(branch: Branch) {
    return supabase.from('branches').upsert(mapBranchToDb(branch));
  },

  // STORE SETTINGS (stored seamlessly in branches config row without requiring extra SQL migration)
  async fetchStoreSettings(): Promise<Partial<StoreSettings> | null> {
    const { data, error } = await supabase
      .from('branches')
      .select('*')
      .eq('id', STORE_SETTINGS_ROW_ID)
      .maybeSingle();
    if (error || !data || !data.address) return null;
    try {
      return JSON.parse(data.address) as Partial<StoreSettings>;
    } catch {
      return null;
    }
  },
  async upsertStoreSettings(settings: StoreSettings) {
    return supabase.from('branches').upsert({
      id: STORE_SETTINGS_ROW_ID,
      name: settings.name,
      code: 'CONFIG',
      address: JSON.stringify(settings),
      city: settings.city,
      phone: settings.phone,
      is_main: false,
    });
  },
};
