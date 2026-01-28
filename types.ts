
export interface CategoryInfo {
  name: string;
  spiceEnabled: boolean;
  dietaryEnabled: boolean;
}

export type Category = string;
export type SpiceLevel = 'No Spice' | 'Low Spice' | 'Mild' | 'Spicy';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: Category;
  description: string;
  images: string[];
  spiceLevel?: SpiceLevel;
  isVeg?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Preparing' | 'Out for Delivery' | 'Completed';

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: number;
  customerName?: string;
  customerPhone?: string;
}

export interface AppSettings {
  kitchenName: string;
  logoUrl: string | null;
  heroImageUrl: string;
  upiId: string;
  categories: CategoryInfo[];
  awsEndpoint?: string;
  awsApiKey?: string;
}

export interface AppState {
  menu: MenuItem[];
  orders: Order[];
  settings: AppSettings;
  cloudStoreId?: string;
}

export enum ViewMode {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN'
}
