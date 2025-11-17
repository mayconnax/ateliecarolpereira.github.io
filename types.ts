export interface Product {
  id: string; // Changed to string for UUID
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface OrderItem {
    productId: string;
    name: string;
    quantity: number;
    price: number;
}

export type OrderStatus = 'Pendente' | 'Aceito' | 'Em Produção' | 'Pronto para Retirada' | 'Entregue' | 'Cancelado';

export interface AddOrderPayload {
    items?: OrderItem[];
    customOrder?: any;
    total: number;
    customerName: string;
    deliveryInfo: { address: string; date?: string; time?: string };
}


export interface Order extends AddOrderPayload {
    id: string;
    userId: string | null; // null for guest orders
    status: OrderStatus;
    createdAt: string; // ISO string date
}

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string; // In a real app, never store plain text passwords
    role: 'CUSTOMER' | 'ADMIN';
}

export interface CustomizationOption {
  id: string;
  value: string;
  label: string;
}

export interface CustomizationConfig {
  cakeSizes: CustomizationOption[];
  cakeBatters: CustomizationOption[];
  cakeFillings: CustomizationOption[];
  sweetTypes: CustomizationOption[];
  savoryTypes: CustomizationOption[];
}

export interface SaleRecord {
  id: string;
  description: string;
  total: number;
  paymentMethod: string;
  orderDate: string; // ISO string date YYYY-MM-DD
  deliveryDate: string; // ISO string date YYYY-MM-DD
  createdAt: string; // ISO string date
  customerId?: string | null;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  images: string[];
}

export interface SiteContent {
  aboutUs: string;
  portfolioIntro: string;
  instagramFeedImages: string[];
}