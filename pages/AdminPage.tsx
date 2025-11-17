import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import type { Product, Order, OrderStatus, User } from '../types';
import { CustomizationManager } from '../components/CustomizationManager';
import { SalesHistory } from '../components/SalesHistory';
import { SiteContentManager } from '../components/SiteContentManager';
import { FinancialReport } from '../components/FinancialReport';

const statusOptions: OrderStatus[] = ['Pendente', 'Aceito', 'Em Produção', 'Pronto para Retirada', 'Entregue', 'Cancelado'];

const ProductModal: React.FC<{
    product: Partial<Product> | null;
    onClose: () => void;
    onSave: (product: Omit<Product, 'id'> | Product) => Promise<void>;
    categories: string[];
}> = ({ product, onClose, onSave, categories }) => {
    const [formData, setFormData] = useState<Partial<Product>>({
        name: '',
        description: '',
        price: 0,
        category: categories[0] || '',
        image: ''
    });
    
    useEffect(() => {
        if (product) {
             setFormData({
                name: '',
                description: '',
                price: 0,
                category: categories[0] || '',
                image: '',
                ...product
            });
        }
    }, [product, categories]);

    if (!product) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'price' ? parseFloat(value) : value }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.description || !formData.category || !formData.price) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        if (!formData.image) {
            alert('Por favor, adicione uma imagem para o produto.');
            return;
        }
        await onSave(formData as Product);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">{product.id ? 'Editar' : 'Adicionar'} Produto</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Nome" className="w-full p-2 border rounded" required />
                    <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Descrição" className="w-full p-2 border rounded" required />
                    <input type="number" name="price" value={formData.price} onChange={handleChange} placeholder="Preço" className="w-full p-2 border rounded" required step="0.01" />
                    <select name="category" value={formData.category} onChange={handleChange} className="w-full p-2 border rounded" required>
                       {categories.map(c => <option key={c} value={c}>{c}</option>)}
                       <option value="Nova Categoria">-- Adicionar Nova --</option>
                    </select>
                    {formData.category === 'Nova Categoria' && (
                        <input type="text" onChange={e => setFormData(p => ({...p, category: e.target.value}))} placeholder="Nome da nova categoria" className="w-full p-2 border rounded"/>
                    )}
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Imagem do Produto
                        </label>
                        <input 
                            type="file" 
                            name="image" 
                            accept="image/*" 
                            onChange={handleImageChange} 
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-pink-light file:text-brand-pink-dark hover:file:bg-brand-pink-medium hover:file:text-white"
                        />
                        {formData.image && (
                           <div className="mt-4">
                             <p className="text-sm font-medium text-gray-700">Pré-visualização:</p>
                             <img src={formData.image} alt="Pré-visualização do produto" className="mt-2 w-40 h-40 object-cover rounded-lg shadow-sm" />
                           </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-300 rounded hover:bg-gray-400 transition-colors">Cancelar</button>
                        <button type="submit" className="py-2 px-4 bg-brand-pink-medium text-white rounded hover:bg-brand-pink-dark transition-colors">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


export const AdminPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
    const { user } = useAuth();
    const { 
        products, orders, users, sales, addProduct, updateProduct, deleteProduct, 
        updateOrderStatus, customizationConfig, updateCustomizationConfig, addSale,
        updateSale, deleteSale, portfolioItems, siteContent, addPortfolioItem, 
        updatePortfolioItem, deletePortfolioItem, updateSiteContent,
        fetchProducts, fetchSales, fetchPortfolioItems, fetchSiteContent
    } = useData();

    const [activeTab, setActiveTab] = useState('orders');
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    
    if (user?.role !== 'ADMIN') {
        navigate('/');
        return null;
    }
    
    const allCategories = [...new Set(products.map(p => p.category))];

    const sortedOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const handleSaveProduct = async (productData: Omit<Product, 'id'> | Product) => {
        try {
            if ('id' in productData && productData.id) {
                await updateProduct(productData as Product);
            } else {
                await addProduct(productData as Omit<Product, 'id'>);
            }
            setEditingProduct(null);
            await fetchProducts(); // Re-fetch on success
        } catch (error) {
            console.error("Falha ao salvar produto:", error);
            alert("Falha ao salvar produto. Verifique se você está online e se as regras de segurança do Firebase (Firestore e Storage) estão configuradas corretamente.");
        }
    };

    const handleDeleteProduct = async (productId: string) => {
        if (window.confirm('Tem certeza que deseja excluir este produto?')) {
            try {
                await deleteProduct(productId);
                await fetchProducts(); // Re-fetch on success
            } catch (error) {
                console.error("Falha ao excluir produto:", error);
                alert("Falha ao excluir produto. Verifique as regras de segurança do Firebase (Firestore).");
            }
        }
    };
    
    const formatPrice = (price: number) => price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const formatDate = (dateString: string) => new Date(dateString).toLocaleString('pt-BR');

    const renderOrderDetails = (order: Order) => {
        if (order.customOrder) {
            const { type, ...details } = order.customOrder;
            return (
                <div className="bg-gray-50 p-2 rounded">
                    <p className="font-bold">Orçamento para {type}</p>
                    <ul className="text-xs text-gray-600">
                        {Object.entries(details).map(([key, value]) => (
                            <li key={key}><strong>{key}:</strong> {Array.isArray(value) ? value.join(', ') : String(value)}</li>
                        ))}
                    </ul>
                </div>
            );
        }
        return (
             <ul className="space-y-1">
                {order.items?.map(item => (
                    <li key={item.productId} className="text-sm flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span>{formatPrice(item.price * item.quantity)}</span>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="font-heading text-5xl text-brand-pink-dark uppercase mb-8">Painel Admin</h1>

            <div className="mb-8 flex border-b flex-wrap">
                <button onClick={() => setActiveTab('orders')} className={`py-2 px-4 ${activeTab === 'orders' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Pedidos</button>
                <button onClick={() => setActiveTab('products')} className={`py-2 px-4 ${activeTab === 'products' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Produtos</button>
                <button onClick={() => setActiveTab('content')} className={`py-2 px-4 ${activeTab === 'content' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Conteúdo</button>
                <button onClick={() => setActiveTab('users')} className={`py-2 px-4 ${activeTab === 'users' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Clientes</button>
                <button onClick={() => setActiveTab('customization')} className={`py-2 px-4 ${activeTab === 'customization' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Personalização</button>
                <button onClick={() => setActiveTab('sales')} className={`py-2 px-4 ${activeTab === 'sales' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Histórico de Vendas</button>
                <button onClick={() => setActiveTab('reports')} className={`py-2 px-4 ${activeTab === 'reports' ? 'border-b-2 border-brand-pink-dark font-bold' : ''}`}>Relatórios Financeiros</button>
            </div>

            {activeTab === 'products' && (
                <div>
                    <button onClick={() => setEditingProduct({})} className="mb-4 py-2 px-4 bg-brand-pink-medium text-white rounded">Adicionar Produto</button>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {products.map(p => (
                            <div key={p.id} className="bg-white p-4 rounded shadow">
                                <img src={p.image} alt={p.name} className="w-full h-32 object-cover rounded mb-2"/>
                                <h3 className="font-bold">{p.name}</h3>
                                <p className="text-sm text-gray-600">{p.category}</p>
                                <p className="font-semibold my-2">{formatPrice(p.price)}</p>
                                <div className="flex gap-2 mt-2">
                                    <button onClick={() => setEditingProduct(p)} className="text-sm py-1 px-3 bg-blue-500 text-white rounded">Editar</button>
                                    <button onClick={() => handleDeleteProduct(p.id)} className="text-sm py-1 px-3 bg-red-500 text-white rounded">Excluir</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {activeTab === 'orders' && (
                 <div className="space-y-4">
                    {sortedOrders.map(order => (
                        <div key={order.id} className="bg-white p-4 rounded-lg shadow">
                             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                                <div>
                                    <p className="font-bold">#{order.id.substring(0, 6)}</p>
                                    <p className="text-sm text-gray-600">{order.customerName}</p>
                                    <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                                </div>
                                <div className="md:col-span-2">
                                    {renderOrderDetails(order)}
                                    {order.total > 0 && <p className="font-bold text-right mt-2">Total: {formatPrice(order.total)}</p>}
                                </div>
                                <div>
                                    <select 
                                        value={order.status}
                                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                                        className="w-full p-2 border rounded text-sm"
                                    >
                                        {statusOptions.map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                    ))}
                 </div>
            )}

             {activeTab === 'content' && siteContent && (
                <SiteContentManager 
                    siteContent={siteContent}
                    portfolioItems={portfolioItems}
                    onUpdateSiteContent={updateSiteContent}
                    onAddPortfolioItem={addPortfolioItem}
                    onUpdatePortfolioItem={updatePortfolioItem}
                    onDeletePortfolioItem={deletePortfolioItem}
                    fetchSiteContent={fetchSiteContent}
                    fetchPortfolioItems={fetchPortfolioItems}
                />
            )}

            {activeTab === 'users' && (
                 <div className="bg-white p-4 rounded-lg shadow">
                    <table className="w-full text-left">
                        <thead>
                            <tr>
                                <th className="p-2 border-b">Nome</th>
                                <th className="p-2 border-b">Email</th>
                                <th className="p-2 border-b">Tipo</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td className="p-2 border-b">{u.name}</td>
                                    <td className="p-2 border-b">{u.email}</td>
                                    <td className="p-2 border-b">{u.role}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            )}

            {activeTab === 'customization' && customizationConfig && (
                <CustomizationManager config={customizationConfig} onSave={updateCustomizationConfig} />
            )}

            {activeTab === 'sales' && (
                <SalesHistory 
                    sales={sales} 
                    users={users} 
                    addSale={addSale} 
                    updateSale={updateSale}
                    deleteSale={deleteSale}
                    fetchSales={fetchSales}
                />
            )}

            {activeTab === 'reports' && (
                <FinancialReport sales={sales} />
            )}


            {editingProduct && <ProductModal product={editingProduct} onClose={() => setEditingProduct(null)} onSave={handleSaveProduct} categories={allCategories} />}
        </div>
    );
};