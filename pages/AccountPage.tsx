import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import type { Order } from '../types';

export const AccountPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setLoading(true);
            api.getUserOrders(user.id)
                .then(userOrders => {
                    const sortedOrders = userOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                    setOrders(sortedOrders);
                })
                .catch(error => {
                    console.error("Failed to fetch user orders:", error);
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [user]);

    if (!user) {
        navigate('/login');
        return null;
    }

    const formatPrice = (price: number) => {
        return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };
    
    const statusColor: Record<Order['status'], string> = {
        'Pendente': 'bg-yellow-200 text-yellow-800',
        'Aceito': 'bg-blue-200 text-blue-800',
        'Em Produção': 'bg-indigo-200 text-indigo-800',
        'Pronto para Retirada': 'bg-purple-200 text-purple-800',
        'Entregue': 'bg-green-200 text-green-800',
        'Cancelado': 'bg-red-200 text-red-800',
    };

    const renderOrderDetails = (order: Order) => {
        if (order.customOrder) {
            const { type, ...details } = order.customOrder;
            return (
                <div>
                    <p className="font-bold text-lg">Orçamento para {type}</p>
                    <ul className="list-disc list-inside text-sm text-gray-600 mt-1">
                        {Object.entries(details).map(([key, value]) => (
                            <li key={key}>
                                <strong>{key}:</strong> {Array.isArray(value) ? value.join(', ') : String(value)}
                            </li>
                        ))}
                    </ul>
                </div>
            );
        }
        return (
             <ul className="space-y-1">
                {order.items?.map(item => (
                    <li key={item.productId} className="text-sm text-gray-600 flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span>{formatPrice(item.price * item.quantity)}</span>
                    </li>
                ))}
            </ul>
        );
    }

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="font-heading text-6xl text-brand-pink-dark uppercase">Minha Conta</h1>
                    <p className="text-lg text-gray-600">Bem-vindo(a) de volta, {user.name}!</p>
                </div>

                <div className="bg-white p-8 rounded-lg shadow-lg">
                    <h2 className="text-3xl font-heading text-brand-teal-medium mb-6 border-b pb-2">Meus Pedidos</h2>
                    {loading ? (
                        <p className="text-gray-500 text-center py-8">Buscando seus pedidos...</p>
                    ) : orders.length > 0 ? (
                        <div className="space-y-6">
                            {orders.map(order => (
                                <div key={order.id} className="border rounded-lg p-4">
                                    <div className="flex justify-between items-start flex-wrap gap-2">
                                        <div>
                                            <p className="font-bold">Pedido #{order.id.substring(0, 8)}</p>
                                            <p className="text-sm text-gray-500">Realizado em: {formatDate(order.createdAt)}</p>
                                        </div>
                                        <div className={`text-sm font-bold px-3 py-1 rounded-full ${statusColor[order.status]}`}>
                                            {order.status}
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-4 border-t">
                                        {renderOrderDetails(order)}
                                    </div>
                                    {order.total > 0 && (
                                        <div className="text-right font-bold text-lg mt-2">
                                            Total: {formatPrice(order.total)}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-center py-8">Você ainda não fez nenhum pedido.</p>
                    )}
                </div>
            </div>
        </div>
    );
};