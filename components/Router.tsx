import React, { useState, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../hooks/useRouter';
import { useData } from '../contexts/DataContext';
import { Header } from './Header';
import { Footer } from './Footer';
import { Cart } from './Cart';
import { HomePage } from '../pages/HomePage';
import { Personalizar } from './Personalizar';
import { Sobre } from './Sobre';
import { PortfolioPage } from '../pages/PortfolioPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AccountPage } from '../pages/AccountPage';
import { AdminPage } from '../pages/AdminPage';
import type { Product, CartItem } from '../types';

export const Router: React.FC = () => {
    const { path, navigate } = useRouter();
    const { user, loading: authLoading } = useAuth();
    const { products, loading: dataLoading } = useData();

    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    
    const handleAddToCart = (item: Product) => {
        setCart((prevCart) => {
        const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);
        if (existingItem) {
            return prevCart.map((cartItem) =>
            cartItem.id === item.id
                ? { ...cartItem, quantity: cartItem.quantity + 1 }
                : cartItem
            );
        }
        return [...prevCart, { ...item, quantity: 1 }];
        });
        setIsCartOpen(true);
    };

    const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            handleRemoveFromCart(itemId);
        } else {
            setCart((prevCart) =>
                prevCart.map((item) =>
                item.id === itemId ? { ...item, quantity: newQuantity } : item
                )
            );
        }
    };

    const handleRemoveFromCart = (itemId: string) => {
        setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    };
    
    const handleClearCart = () => {
        setCart([]);
    }

    const toggleCart = () => {
        setIsCartOpen(!isCartOpen);
    };

    const cartItemCount = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }, [cart]);

    const renderPage = () => {
        if (path === '/login') return <LoginPage navigate={navigate} />;
        if (path === '/register') return <RegisterPage navigate={navigate} />;
        if (path === '/personalizar') return <Personalizar navigate={navigate} />;
        if (path === '/portfolio') return <PortfolioPage navigate={navigate} />;
        if (path === '/sobre') return <Sobre navigate={navigate} />;
        
        if (user) {
            if (path === '/minha-conta') return <AccountPage navigate={navigate} />;
            if (path === '/admin' && user.role === 'ADMIN') return <AdminPage navigate={navigate} />;
        }
        
        return <HomePage products={products} onAddToCart={handleAddToCart} />;
    };
    
    if (authLoading || dataLoading) {
        return (
            <div className="min-h-screen bg-brand-pink-light flex flex-col">
                <Header cartItemCount={0} onCartClick={() => {}} navigate={() => {}} />
                <div className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-2xl font-semibold text-brand-pink-dark">Carregando delícias...</p>
                        <p className="text-gray-500 mt-2">Só um momentinho, estamos preparando tudo para você!</p>
                    </div>
                </div>
                <Footer navigate={() => {}} />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-brand-pink-light text-gray-800 flex flex-col">
            <Header cartItemCount={cartItemCount} onCartClick={toggleCart} navigate={navigate} />
            <div className="flex-grow">
                {renderPage()}
            </div>
            <Cart 
                isOpen={isCartOpen} 
                onClose={toggleCart} 
                cartItems={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveFromCart}
                onClearCart={handleClearCart}
                navigate={navigate}
            />
            <Footer navigate={navigate} />
        </div>
    );
};
