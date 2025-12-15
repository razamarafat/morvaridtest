
export type UserType = 'admin' | 'sales' | 'operator';
export type FarmType = 'morvaridi' | 'motafareghe';
export type ProductType =
  | 'simple_egg'
  | 'printed_egg'
  | 'kodi'
  | 'noki'
  | 'dozardeh'
  | 'shekasteh'
  | 'shrink_simple'
  | 'shrink_printed'
  | 'custom';

export interface User {
  id: number;
  username: string;
  password?: string; // Only for admin
  userType: UserType;
  assignedFarmId?: number;
  assignedFarm?: Farm;
}

export interface Farm {
  id: number;
  name: string;
  location?: string;
  farmType: FarmType;
  isActive: boolean;
  products?: FarmProduct[];
}

export interface Product {
  id: number;
  name: string;
  productType: ProductType;
  unitType: 'carton' | 'kilogram' | 'piece';
  isActive: boolean;
  isDefault: boolean;
  isCustom: boolean;
}

export interface FarmProduct {
  id: number;
  farmId: number;
  productId: number;
  product: Product;
  displayOrder: number;
}

export interface DailyRecord {
  id: number;
  farmId: number;
  farm?: Farm;
  recordDate: string;
  createdById: number;
  createdBy?: User;
  details: RecordDetail[];
  notes?: string;
  createdAt: string;
}

export interface RecordDetail {
  id: number;
  dailyRecordId: number;
  productId: number;
  product?: Product;
  previousStock: number;
  dailyProduction: number;
  totalSales: number;
  currentStock: number;
  separatedAmount?: number;
  notes?: string;
}

export interface Invoice {
  id: number;
  invoiceCode: string;
  farmId: number;
  farm?: Farm;
  createdById: number;
  createdBy?: User;
  totalCartons: number;
  totalWeight: number;
  driverPhone: string;
  driverName?: string;
  vehiclePlate?: string;
  loadingTime?: string;
  items?: InvoiceItem[];
  isPreviousDay: boolean;
  invoiceDate: string;
  actualLoadDate?: string;
  notes?: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: number;
  invoiceId: number;
  productId: number;
  product?: Product;
  quantity: number;
}

export interface AppContextType {
  currentUser: User | null;
  isLoading: boolean;
  logo: string;
  farms: Farm[];
  products: Product[];
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshFarms: () => Promise<void>;
  refreshProducts: () => Promise<void>;
}
