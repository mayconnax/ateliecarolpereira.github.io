import React from 'react';
import { EMAIL } from '../constants';

interface FooterProps {
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ navigate }) => {
  return (
    <footer className="bg-white mt-12">
      <div className="container mx-auto px-4 py-6 text-center text-gray-500">
        <div className="mb-2 flex justify-center items-center flex-wrap gap-x-4">
            <button onClick={() => navigate('/sobre')} className="text-brand-teal-medium hover:text-brand-pink-dark transition-colors">
                Sobre Nós
            </button>
            <span className="text-gray-300 hidden sm:inline">|</span>
             <button onClick={() => navigate('/personalizar')} className="text-brand-teal-medium hover:text-brand-pink-dark transition-colors">
                Monte o Seu
            </button>
             <span className="text-gray-300 hidden sm:inline">|</span>
             <button onClick={() => navigate('/portfolio')} className="text-brand-teal-medium hover:text-brand-pink-dark transition-colors">
                Portfólio
            </button>
            <span className="text-gray-300 hidden sm:inline">|</span>
            <a href={`mailto:${EMAIL}`} className="text-brand-teal-medium hover:text-brand-pink-dark transition-colors">
                {EMAIL}
            </a>
        </div>
        <p>&copy; {new Date().getFullYear()} Ateliê Carol Pereira. Todos os direitos reservados.</p>
        <p className="text-sm">Feito com ❤️</p>
      </div>
    </footer>
  );
};