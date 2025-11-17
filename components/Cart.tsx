import React, { useMemo } from 'react';
import { WHATSAPP_NUMBER } from '../constants';
import type { CartItem, OrderItem } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { CloseIcon } from './icons/CloseIcon';
import { PlusIcon } from './icons/PlusIcon';
import { MinusIcon } from './icons/MinusIcon';
import { TrashIcon } from './icons/TrashIcon';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, newQuantity: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  navigate: (path: string) => void;
}

export const Cart: React.FC<CartProps> = ({ isOpen, onClose, cartItems, onUpdateQuantity, onRemoveItem, onClearCart, navigate }) => {
  const { user } = useAuth();
  const { addOrder } = useData();
  
  const totalPrice = useMemo(() => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cartItems]);

  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleWhatsAppRedirect = () => {
    if (cartItems.length === 0) return;

    const orderItems: OrderItem[] = cartItems.map(item => ({
        productId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
    }));
    
    // Save order to our "database"
    addOrder({
        items: orderItems,
        total: totalPrice,
        customerName: user?.name || 'Cliente Visitante',
        deliveryInfo: { address: 'A combinar' }
    });


    let message = `Olá, Ateliê Carol Pereira! Gostaria de fazer o seguinte pedido:\n\n`;
    cartItems.forEach(item => {
      message += `- ${item.quantity}x ${item.name} (${formatPrice(item.price * item.quantity)})\n`;
    });
    message += `\n*Total: ${formatPrice(totalPrice)}*\n\n`;

    if(user) {
        message += `Pedido feito por: *${user.name}*\n\n`;
    }

    message += 'Aguardo o contato para combinar o pagamento e a entrega. Obrigada!';

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, '_blank');
    
    alert('Seu pedido foi registrado em nosso sistema! Continue no WhatsApp para finalizar.');

    onClearCart();
    onClose();

    if (user) {
        navigate('/minha-conta');
    }
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      ></div>
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-3xl font-heading text-brand-pink-dark uppercase">Meu Pedido</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100"><CloseIcon /></button>
          </div>

          {cartItems.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                <p className="text-gray-500">Seu carrinho está vazio.</p>
                <p className="text-sm text-gray-400 mt-2">Adicione delícias do nosso cardápio!</p>
            </div>
          ) : (
            <div className="flex-grow overflow-y-auto p-6 space-y-4">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center space-x-4">
                  <img src={item.image} alt={item.name} className="w-20 h-20 rounded-md object-cover"/>
                  <div className="flex-grow">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-brand-teal-medium">{formatPrice(item.price)}</p>
                    <div className="flex items-center mt-2">
                      <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="p-1 border rounded-full hover:bg-gray-100"><MinusIcon /></button>
                      <span className="px-3 font-semibold">{item.quantity}</span>
                      <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="p-1 border rounded-full hover:bg-gray-100"><PlusIcon /></button>
                    </div>
                  </div>
                  <div className="text-right">
                      <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
                       <button onClick={() => onRemoveItem(item.id)} className="text-gray-400 hover:text-red-500 mt-2"><TrashIcon /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cartItems.length > 0 && (
            <div className="p-6 border-t bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total</span>
                <span className="text-2xl font-bold text-brand-pink-dark">{formatPrice(totalPrice)}</span>
              </div>
              <button 
                onClick={handleWhatsAppRedirect}
                className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 transition-colors duration-300 flex items-center justify-center space-x-2"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.447-4.435-9.884-9.888-9.884-5.448 0-9.886 4.434-9.889 9.885.002 2.024.603 3.965 1.707 5.728l.229.341-1.631 5.977 6.03-1.579.342.215z"/></svg>
                  <span>Registrar Pedido e Finalizar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
