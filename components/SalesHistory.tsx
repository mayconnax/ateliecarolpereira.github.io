import React, { useState, useMemo, useEffect } from 'react';
import type { SaleRecord, User } from '../types';

interface SalesHistoryProps {
    sales: SaleRecord[];
    users: User[];
    addSale: (saleData: Omit<SaleRecord, 'id' | 'createdAt'>) => Promise<void>;
    updateSale: (saleData: SaleRecord) => Promise<void>;
    deleteSale: (saleId: string) => Promise<void>;
    fetchSales: () => Promise<void>;
}

const formatPrice = (price: number) => price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const formatDate = (dateString: string) => {
    if (!dateString) return '';
    // Corrigido para interpretar a data como local, evitando problemas de fuso horário na exibição.
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit'});
};


export const SalesHistory: React.FC<SalesHistoryProps> = ({ sales, users, addSale, updateSale, deleteSale, fetchSales }) => {
    // Form state
    const [description, setDescription] = useState('');
    const [total, setTotal] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('Pix');
    const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
    const [deliveryDate, setDeliveryDate] = useState('');
    const [isFormVisible, setIsFormVisible] = useState(false);
    
    // Customer state
    const [selectedUserId, setSelectedUserId] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');

    // Editing State
    const [editingSale, setEditingSale] = useState<SaleRecord | null>(null);

    useEffect(() => {
        if (editingSale) {
            setDescription(editingSale.description);
            setTotal(String(editingSale.total));
            setPaymentMethod(editingSale.paymentMethod);
            setOrderDate(editingSale.orderDate.split('T')[0]);
            setDeliveryDate(editingSale.deliveryDate.split('T')[0]);
            setSelectedUserId(editingSale.customerId || '');
            setCustomerName(editingSale.customerName);
            setCustomerPhone(editingSale.customerPhone);
            setCustomerAddress(editingSale.customerAddress);
            setIsFormVisible(true);
        }
    }, [editingSale]);


    const monthlyTotal = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        return sales
            .filter(sale => {
                // Corrigido para interpretar a data como local, evitando problemas de fuso horário no cálculo.
                const saleDate = new Date(sale.orderDate + 'T00:00:00');
                return saleDate.getMonth() === currentMonth && saleDate.getFullYear() === currentYear;
            })
            .reduce((sum, sale) => sum + sale.total, 0);
    }, [sales]);

    const monthName = new Date().toLocaleString('pt-BR', { month: 'long' });

    const sortedSales = useMemo(() => {
        return [...sales].sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());
    }, [sales]);
    
    const handleUserSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const userId = e.target.value;
        setSelectedUserId(userId);
        if (userId) {
            const user = users.find(u => u.id === userId);
            setCustomerName(user ? user.name : '');
            setCustomerPhone('');
            setCustomerAddress('');
        } else {
            setCustomerName('');
            setCustomerPhone('');
            setCustomerAddress('');
        }
    };
    
    const resetForm = () => {
        setDescription('');
        setTotal('');
        setPaymentMethod('Pix');
        setOrderDate(new Date().toISOString().split('T')[0]);
        setDeliveryDate('');
        setSelectedUserId('');
        setCustomerName('');
        setCustomerPhone('');
        setCustomerAddress('');
        setEditingSale(null);
        setIsFormVisible(false);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !total || !orderDate || !deliveryDate || !customerName) {
            alert('Por favor, preencha os campos obrigatórios (Descrição, Valor, Datas e Nome do Cliente).');
            return;
        }
        
        const salePayload = {
            description,
            total: parseFloat(total),
            paymentMethod,
            orderDate,
            deliveryDate,
            customerId: selectedUserId || null,
            customerName,
            customerPhone,
            customerAddress,
        };
        
        try {
            if (editingSale) {
                await updateSale({
                    ...editingSale,
                    ...salePayload
                });
            } else {
                await addSale(salePayload);
            }
            resetForm();
            await fetchSales(); // Re-fetch on success
        } catch (error) {
            console.error("Falha ao salvar venda:", error);
            alert("Falha ao salvar venda. Verifique as regras de segurança do Firebase (Firestore).");
        }
    };

    const handleEditClick = (sale: SaleRecord) => {
        setEditingSale(sale);
    }

    const handleDeleteClick = async (saleId: string) => {
        if (window.confirm('Tem certeza que deseja excluir este registro de venda?')) {
            try {
                await deleteSale(saleId);
                 // Se a venda que está sendo excluída é a que está em edição, limpa o formulário.
                if (editingSale && editingSale.id === saleId) {
                    resetForm();
                }
                await fetchSales(); // Re-fetch on success
            } catch (error) {
                console.error("Falha ao excluir a venda:", error);
                alert("Ocorreu um erro ao excluir a venda. Verifique as regras de segurança do Firebase (Firestore).");
            }
        }
    }

    const handleToggleForm = () => {
        if (isFormVisible && editingSale) {
            resetForm();
        } else {
             setIsFormVisible(!isFormVisible);
        }
    }


    return (
        <div>
            {/* Monthly Summary */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h2 className="font-heading text-3xl text-brand-teal-medium mb-2 capitalize">Vendas de {monthName}</h2>
                <p className="text-4xl font-bold text-brand-pink-dark">{formatPrice(monthlyTotal)}</p>
            </div>

            {/* Add/Edit Sale Form Section */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <button onClick={handleToggleForm} className="font-heading text-3xl text-brand-teal-medium w-full text-left flex justify-between items-center">
                    <span>{editingSale ? 'Editar Venda' : 'Registrar Nova Venda'}</span>
                    <span className={`transform transition-transform ${isFormVisible ? 'rotate-180' : 'rotate-0'}`}>▼</span>
                </button>

                {isFormVisible && (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        
                        {/* Customer Details */}
                        <div className="p-4 border rounded-md bg-gray-50 space-y-4">
                            <h3 className="font-bold text-gray-800">Dados do Cliente</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Selecionar Cliente Cadastrado (Opcional)</label>
                                <select
                                    value={selectedUserId}
                                    onChange={handleUserSelect}
                                    className="w-full p-2 border rounded shadow-sm bg-white"
                                >
                                    <option value="">-- Registrar Novo Cliente --</option>
                                    {users.filter(u => u.role === 'CUSTOMER').map(user => (
                                        <option key={user.id} value={user.id}>{user.name} - {user.email}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Nome do Cliente <span className="text-red-500">*</span></label>
                                    <input
                                        type="text" value={customerName} onChange={e => setCustomerName(e.target.value)}
                                        placeholder="Nome completo" className="w-full p-2 border rounded shadow-sm" required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                                    <input
                                        type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                                        placeholder="(41) 99999-9999" className="w-full p-2 border rounded shadow-sm"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                                <input
                                    type="text" value={customerAddress} onChange={e => setCustomerAddress(e.target.value)}
                                    placeholder="Rua, Número, Bairro, Cidade" className="w-full p-2 border rounded shadow-sm"
                                />
                            </div>
                        </div>

                        {/* Order Details */}
                        <div className="p-4 border rounded-md bg-gray-50 space-y-4">
                             <h3 className="font-bold text-gray-800">Detalhes da Venda</h3>
                             <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Descrição do Pedido <span className="text-red-500">*</span></label>
                                <textarea value={description} onChange={e => setDescription(e.target.value)}
                                    placeholder="Ex: Bolo 2kg tema Sereia, 100 docinhos..."
                                    className="w-full p-2 border rounded shadow-sm" rows={3} required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Valor Total (R$) <span className="text-red-500">*</span></label>
                                    <input type="number" value={total} onChange={e => setTotal(e.target.value)}
                                        placeholder="150.00" className="w-full p-2 border rounded shadow-sm" step="0.01" required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Forma de Pagamento</label>
                                    <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}
                                        className="w-full p-2 border rounded shadow-sm bg-white" required
                                    >
                                        <option>Pix</option>
                                        <option>Cartão de Crédito</option>
                                        <option>Cartão de Débito</option>
                                        <option>Dinheiro</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Data do Pedido <span className="text-red-500">*</span></label>
                                    <input type="date" value={orderDate} onChange={e => setOrderDate(e.target.value)}
                                        className="w-full p-2 border rounded shadow-sm" required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Data da Entrega/Retirada <span className="text-red-500">*</span></label>
                                    <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)}
                                        className="w-full p-2 border rounded shadow-sm" required
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex justify-end pt-4 gap-4">
                             <button type="button" onClick={resetForm} className="py-2 px-6 bg-gray-300 text-gray-800 font-bold rounded-lg hover:bg-gray-400 transition-colors">
                                {editingSale ? 'Cancelar Edição' : 'Cancelar'}
                            </button>
                             <button type="submit" className="py-2 px-6 bg-brand-pink-medium text-white font-bold rounded-lg hover:bg-brand-pink-dark transition-colors">
                                {editingSale ? 'Salvar Alterações' : 'Salvar Venda'}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Sales List */}
             <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="font-heading text-3xl text-brand-teal-medium mb-4">Histórico Completo</h2>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left table-auto">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="p-3 font-semibold text-sm text-gray-600">Datas</th>
                                <th className="p-3 font-semibold text-sm text-gray-600">Cliente</th>
                                <th className="p-3 font-semibold text-sm text-gray-600">Descrição</th>
                                <th className="p-3 font-semibold text-sm text-gray-600 text-right">Total</th>
                                <th className="p-3 font-semibold text-sm text-gray-600">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedSales.length > 0 ? (
                                sortedSales.map(sale => (
                                    <tr key={sale.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 text-sm whitespace-nowrap">
                                            <p><span className="font-semibold">Pedido:</span> {formatDate(sale.orderDate)}</p>
                                            <p><span className="font-semibold">Entrega:</span> {formatDate(sale.deliveryDate)}</p>
                                        </td>
                                        <td className="p-3 text-sm">
                                            <p className="font-semibold">{sale.customerName || 'N/A'}</p>
                                            {sale.customerPhone && <p className="text-xs text-gray-600">{sale.customerPhone}</p>}
                                            {sale.customerAddress && <p className="text-xs text-gray-600">{sale.customerAddress}</p>}
                                        </td>
                                        <td className="p-3 text-sm max-w-xs whitespace-pre-wrap">{sale.description}</td>
                                        <td className="p-3 text-sm font-semibold text-right whitespace-nowrap">{formatPrice(sale.total)}</td>
                                        <td className="p-3 text-sm whitespace-nowrap">
                                            <button onClick={() => handleEditClick(sale)} className="py-1 px-3 bg-blue-500 text-white rounded text-xs mr-2 hover:bg-blue-600">Editar</button>
                                            <button onClick={() => handleDeleteClick(sale.id)} className="py-1 px-3 bg-red-500 text-white rounded text-xs hover:bg-red-600">Excluir</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="text-center text-gray-500 py-8">Nenhuma venda registrada ainda.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
             </div>
        </div>
    );
};