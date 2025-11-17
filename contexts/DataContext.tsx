import React, { createContext, useContext, ReactNode, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import type { Product, Order, OrderStatus, CustomizationConfig, SaleRecord, PortfolioItem, SiteContent, OrderItem, User } from '../types';
import { useAuth } from './AuthContext';

interface AddOrderPayload {
    items?: OrderItem[];
    customOrder?: any;
    total: number;
    customerName: string;
    deliveryInfo: { address: string; date?: string; time?: string };
}


interface DataContextType {
  products: Product[];
  orders: Order[];
  users: User[];
  sales: SaleRecord[];
  customizationConfig: CustomizationConfig | null;
  portfolioItems: PortfolioItem[];
  siteContent: SiteContent | null;
  loading: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  addOrder: (payload: AddOrderPayload) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  addSale: (saleData: Omit<SaleRecord, 'id' | 'createdAt'>) => Promise<void>;
  updateSale: (saleData: SaleRecord) => Promise<void>;
  deleteSale: (saleId: string) => Promise<void>;
  updateCustomizationConfig: (config: CustomizationConfig) => Promise<void>;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => Promise<void>;
  updatePortfolioItem: (item: PortfolioItem) => Promise<void>;
  deletePortfolioItem: (itemId: string) => Promise<void>;
  updateSiteContent: (content: SiteContent) => Promise<void>;
  // Funções de busca expostas para re-fetch manual
  fetchProducts: () => Promise<void>;
  fetchSales: () => Promise<void>;
  fetchPortfolioItems: () => Promise<void>;
  fetchSiteContent: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [sales, setSales] = useState<SaleRecord[]>([]);
    const [customizationConfig, setCustomizationConfig] = useState<CustomizationConfig | null>(null);
    const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
    const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
    const [loading, setLoading] = useState(true);
    
    // --- Funções de busca de dados ---
    const fetchProducts = useCallback(async () => {
        try { setProducts(await api.getProducts()); } catch(e) { console.error("Error fetching products", e) }
    }, []);
    const fetchSiteContent = useCallback(async () => {
        try { setSiteContent(await api.getSiteContent()); } catch(e) { console.error("Error fetching site content", e) }
    }, []);
    const fetchCustomizationConfig = useCallback(async () => {
        try { setCustomizationConfig(await api.getCustomizationConfig()); } catch(e) { console.error("Error fetching customization config", e) }
    }, []);
    const fetchPortfolioItems = useCallback(async () => {
        try { setPortfolioItems(await api.getPortfolioItems()); } catch(e) { console.error("Error fetching portfolio items", e) }
    }, []);
    const fetchOrders = useCallback(async () => {
        try { setOrders(await api.getOrders()); } catch(e) { console.error("Error fetching orders", e) }
    }, []);
    const fetchUsers = useCallback(async () => {
        try { setUsers(await api.getUsers()); } catch(e) { console.error("Error fetching users", e) }
    }, []);
    const fetchSales = useCallback(async () => {
        try { setSales(await api.getSales()); } catch(e) { console.error("Error fetching sales", e) }
    }, []);


    // Efeito 1: Carrega dados críticos
    useEffect(() => {
        const fetchCriticalData = async () => {
            setLoading(true);
            try {
                await api.seedInitialData();
                await Promise.all([fetchProducts(), fetchSiteContent()]);
            } catch (error) {
                console.error("Failed to fetch critical initial data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCriticalData();
    }, [fetchProducts, fetchSiteContent]);

    // Efeito 2: Carrega dados não críticos
    useEffect(() => {
        const fetchNonCriticalData = async () => {
            try {
                await Promise.all([fetchCustomizationConfig(), fetchPortfolioItems()]);
            } catch (error) {
                console.error("Failed to fetch non-critical data:", error);
            }
        };
        const timer = setTimeout(fetchNonCriticalData, 500);
        return () => clearTimeout(timer);
    }, [fetchCustomizationConfig, fetchPortfolioItems]);

    // Efeito 3: Carrega dados de administrador
    useEffect(() => {
        const fetchAdminData = async () => {
            if (user && user.role === 'ADMIN') {
                try {
                    await Promise.all([fetchOrders(), fetchUsers(), fetchSales()]);
                } catch (error) {
                    console.error("Failed to fetch admin data:", error);
                }
            } else {
                setOrders([]);
                setUsers([]);
                setSales([]);
            }
        };
        fetchAdminData();
    }, [user, fetchOrders, fetchUsers, fetchSales]);

    // --- Funções de Mutação (sem Re-fetch automático) ---
    const addProduct = (product: Omit<Product, 'id'>) => api.addProduct(product);
    const updateProduct = (product: Product) => api.updateProduct(product);
    const deleteProduct = (productId: string) => api.deleteProduct(productId);
    const updateOrderStatus = (orderId: string, status: OrderStatus) => api.updateOrderStatus(orderId, status).then(fetchOrders); // Orders are simple, can refetch here.

    const addOrder = async (payload: AddOrderPayload) => {
        const userId = user?.id || null;
        await api.addOrder(payload, userId);
        if (user?.role === 'ADMIN') {
           await fetchOrders();
        }
    };
    
    const addSale = (saleData: Omit<SaleRecord, 'id' | 'createdAt'>) => api.addSale(saleData);
    const updateSale = (saleData: SaleRecord) => api.updateSale(saleData);
    const deleteSale = (saleId: string) => api.deleteSale(saleId);

    const updateCustomizationConfig = (config: CustomizationConfig) => api.updateCustomizationConfig(config).then(fetchCustomizationConfig);
    
    const addPortfolioItem = (item: Omit<PortfolioItem, 'id'>) => api.addPortfolioItem(item);
    const updatePortfolioItem = (item: PortfolioItem) => api.updatePortfolioItem(item);
    const deletePortfolioItem = (itemId: string) => api.deletePortfolioItem(itemId);

    const updateSiteContent = (content: SiteContent) => api.updateSiteContent(content);


  return (
    <DataContext.Provider value={{ 
        products, orders, users, sales, loading, addProduct, updateProduct, deleteProduct, 
        addOrder, updateOrderStatus, addSale, updateSale, deleteSale, customizationConfig, 
        updateCustomizationConfig, portfolioItems, siteContent, addPortfolioItem, 
        updatePortfolioItem, deletePortfolioItem, updateSiteContent,
        fetchProducts, fetchSales, fetchPortfolioItems, fetchSiteContent
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};