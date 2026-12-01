export type ModuleType = 'clients' | 'orders' | 'billing' | 'inventory' | 'catalog';

export interface ModuleTheme {
  id: ModuleType;
  name: string;
  shortName: string;
  tagline: string;
  colorHex: string;
  textColor: string;
  bgLight: string;
  borderLight: string;
  glowColor: string;
  badgeBg: string;
  activeSidebarBg: string;
  buttonClass: string;
  iconName: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  phone: string;
  isMain?: boolean;
}

export interface StoreSettings {
  name: string;
  tagline: string;
  legalName: string;
  cuit: string;
  taxCondition: string;
  iibb: string;
  activityStartDate: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  adminName: string;
  adminRole: string;
}

export interface EyeMeasurement {
  sphere: number; // Esfera (-12.00 a +12.00)
  cylinder: number; // Cilindro (-6.00 a +6.00)
  axis: number; // Eje (0 a 180)
  addition?: number; // Adición (0.75 a 3.50)
  dnp: number; // Distancia Naso-Pupilar en mm (25 a 38)
  height?: number; // Altura focal en mm (14 a 28)
}

export type LensType = 'Oftálmica' | 'Lente de Contacto' | 'Sol Graduado';
export type PrescriptionUse = 'Lejos' | 'Cerca' | 'Multifocal' | 'Bifocal' | 'Intermedia' | 'Ocupacional';

export interface Prescription {
  id: string;
  patientId: string;
  date: string;
  doctorName: string;
  doctorLicense: string; // Matrícula M.N. o M.P.
  doctorClinic?: string;
  lensType: LensType;
  prescriptionUse: PrescriptionUse;
  od: EyeMeasurement; // Ojo Derecho
  oi: EyeMeasurement; // Ojo Izquierdo
  notes: string;
  isCurrent: boolean;
}

export interface Patient {
  id: string;
  fullName: string;
  dni: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  birthDate: string;
  healthInsurance: {
    name: string; // OSDE, Swiss Medical, Galeno, PAMI, Particular
    plan: string;
    affiliateNumber: string;
  };
  occupation?: string;
  prescriptions: Prescription[];
  notes?: string;
  createdAt: string;
  totalOrdersCount: number;
}

export interface FrameMeasurements {
  caliber: number; // Ancho aro A (mm)
  bridge: number; // Puente B (mm)
  temple: number; // Largo patilla (mm)
  diagonal: number; // Diagonal mayor ED (mm)
  verticalB: number; // Altura B (mm)
}

export type OrderStatus = 'En laboratorio' | 'En montaje' | 'Listo para entregar' | 'Entregado';

export interface WorkOrder {
  id: string; // e.g. "OT-2024-0842"
  patientId: string;
  patientName: string;
  patientDni: string;
  patientPhone: string;
  patientEmail: string;
  prescriptionId: string;
  prescriptionSummary: string;
  branchId: string;
  branchName: string;
  // Armazón
  frameType: 'Armazón de Stock' | 'Armazón Propio de Paciente';
  frameBrand: string;
  frameModel: string;
  frameColor: string;
  frameMeasurements: FrameMeasurements;
  // Cristales
  lensCategory: string; // Monofocal, Multifocal, Bifocal
  lensMaterial: 'Orgánico CR-39' | 'Policarbonato' | 'Alto Índice 1.67' | 'Trivex' | 'Mineral';
  lensTreatments: string[]; // Antirreflejo Blue Light, Fotocromático Transitions, Hidrofóbico, etc.
  lensLab: string; // e.g. "Laboratorio Essilor", "Laboratorio Rodenstock", "Taller Interno"
  // Personal
  sellerName: string;
  technicianName: string;
  // Fechas y Estado
  createdAt: string;
  estimatedDeliveryDate: string;
  deliveredAt?: string;
  status: OrderStatus;
  // Finanzas
  totalAmount: number;
  depositAmount: number; // Seña
  balanceAmount: number; // Saldo pendiente
  paymentMethod: string;
  notes: string;
  invoiceId?: string;
}

export type InvoiceType = 'Factura B' | 'Factura C' | 'Nota de Crédito';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  type: InvoiceType;
  invoiceNumber: string; // e.g. "0003-00014298"
  date: string;
  time: string;
  clientName: string;
  clientDni: string;
  clientAddress: string;
  clientTaxCondition: 'Consumidor Final' | 'Monotributo' | 'Exento' | 'Resp. Inscripto';
  branchId: string;
  branchName: string;
  posNumber: number; // Punto de Venta (ej: 0003)
  paymentMethod: 'Efectivo' | 'Tarjeta de Débito' | 'Tarjeta de Crédito' | 'Transferencia' | 'Mercado Pago';
  items: InvoiceItem[];
  subtotal: number;
  vatRate: number; // 21%
  vatAmount: number;
  total: number;
  cae: string; // Código de Autorización Electrónico ARCA
  caeVto: string; // Vencimiento CAE
  relatedWorkOrderId?: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: 'Armazones' | 'Cristales' | 'Sol' | 'Líquidos' | 'Accesorios';
  brand: string;
  model: string;
  color: string;
  shape?: 'Aviador' | 'Rectangular' | 'Redondo' | 'Cat Eye' | 'Cuadrado' | 'Hexagonal' | 'Panto';
  material?: 'Acetato' | 'Metal' | 'Titanio' | 'TR90' | 'Grilamid' | 'Combinado';
  gender?: 'Unisex' | 'Hombre' | 'Mujer' | 'Niño';
  costPrice: number;
  salePrice: number;
  stockByBranch: Record<string, number>;
  minStock: number;
  measurements?: FrameMeasurements;
  description: string;
  image: string;
  featured?: boolean;
  isActiveWeb?: boolean; // True si está visible en el catálogo web público, False si está oculto/pausado
}

export interface CashMovement {
  id: string;
  date: string;
  time: string;
  type: 'INGRESO' | 'EGRESO';
  category: 'Venta' | 'Cobro Seña' | 'Cobro Saldo' | 'Gasto Taller' | 'Proveedores' | 'Retiro';
  concept: string;
  amount: number;
  paymentMethod: string;
  referenceId?: string;
  branchId: string;
}
