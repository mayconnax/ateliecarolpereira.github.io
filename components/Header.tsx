import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { CartIcon } from './icons/CartIcon';
import { UserIcon } from './icons/UserIcon';

interface HeaderProps {
    cartItemCount: number;
    onCartClick: () => void;
    navigate: (path: string) => void;
}

const Logo = ({ navigate }: { navigate: (path: string) => void }) => (
    <button onClick={() => navigate('/')} className="flex items-center space-x-2 group text-left">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-pink-dark transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.363 11.373C21.763 12.013 22 12.753 22 13.5C22 16.538 19.538 19 16.5 19H7.5C4.462 19 2 16.538 2 13.5C2 10.462 4.462 8 7.5 8H8.387C9.332 5.005 12.11 3 15.5 3C18.428 3 20.945 4.853 21.849 7.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.5C12 11.12 13.12 10 14.5 10C15.88 10 17 11.12 17 12.5C17 15.5 12 17.5 12 17.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 17.5C12 17.5 7 15.5 7 12.5C7 11.12 8.12 10 9.5 10C10.88 10 12 11.12 12 12.5" />
            <path d="M15.5 3.5C16.328 3.5 17 4.172 17 5C17 5.828 16.328 6.5 15.5 6.5C14.672 6.5 14 5.828 14 5C14 4.172 14.672 3.5 15.5 3.5Z" fill="#E55979" />
        </svg>
        <div>
            <span className="text-xs text-brand-teal-medium tracking-widest">ATELIÊ</span>
            <h1 className="font-heading text-3xl text-brand-teal-medium -mt-2 tracking-wide uppercase">Carol Pereira</h1>
        </div>
    </button>
);

// Destructured `navigate` from props for direct access within the component.
const UserMenu: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
    const { user, logout } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setIsOpen(false);
        navigate('/');
    };
    
    if (!user) {
        return (
            <div className="flex items-center gap-2">
                 <button onClick={() => navigate('/login')} className="text-brand-teal-medium font-semibold hover:text-brand-pink-dark transition-colors text-sm">
                    Entrar
                </button>
                <span className="text-gray-300">|</span>
                 <button onClick={() => navigate('/register')} className="text-brand-teal-medium font-semibold hover:text-brand-pink-dark transition-colors text-sm">
                    Cadastre-se
                </button>
            </div>
        );
    }
    
    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2 p-2 rounded-full hover:bg-brand-pink-light">
                <UserIcon />
                <span className="hidden sm:inline font-semibold text-brand-teal-medium">{user.name.split(' ')[0]}</span>
            </button>
            {isOpen && (
                <div 
                    className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50"
                    onMouseLeave={() => setIsOpen(false)}
                >
                    <button 
                        onClick={() => { navigate('/minha-conta'); setIsOpen(false); }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-pink-light w-full text-left"
                    >
                        Minha Conta
                    </button>
                    {user.role === 'ADMIN' && (
                         <button 
                            onClick={() => { navigate('/admin'); setIsOpen(false); }}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-pink-light w-full text-left"
                        >
                            Painel Admin
                        </button>
                    )}
                    <button 
                        onClick={handleLogout}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-pink-light w-full text-left"
                    >
                        Sair
                    </button>
                </div>
            )}
        </div>
    );
};


export const Header: React.FC<HeaderProps> = ({ cartItemCount, onCartClick, navigate }) => {
    return (
        <header className="bg-white/80 backdrop-blur-md shadow-md sticky top-0 z-40">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <Logo navigate={navigate} />
                <nav className="hidden sm:flex items-center gap-4 text-brand-teal-medium font-semibold">
                    <button onClick={() => navigate('/#menu')} className="hover:text-brand-pink-dark transition-colors">Cardápio</button>
                    <button onClick={() => navigate('/personalizar')} className="hover:text-brand-pink-dark transition-colors">Monte o Seu</button>
                    <button onClick={() => navigate('/portfolio')} className="hover:text-brand-pink-dark transition-colors">Portfólio</button>
                    <button onClick={() => navigate('/sobre')} className="hover:text-brand-pink-dark transition-colors">Sobre Nós</button>
                </nav>
                <div className="flex items-center gap-4">
                     <UserMenu navigate={navigate} />
                    <button 
                        onClick={onCartClick} 
                        className="relative p-2 rounded-full hover:bg-brand-pink-light transition-colors"
                        aria-label="Abrir carrinho"
                    >
                        <CartIcon />
                        {cartItemCount > 0 && (
                            <span className="absolute top-0 right-0 block h-6 w-6 rounded-full bg-brand-pink-dark text-white text-xs flex items-center justify-center transform translate-x-1/2 -translate-y-1/2">
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
};