import React from 'react';
import { useData } from '../contexts/DataContext';

interface SobreProps {
    navigate: (path: string) => void;
}

export const Sobre: React.FC<SobreProps> = ({ navigate }) => {
    const { siteContent } = useData();

    const aboutContent = siteContent?.aboutUs || "Carregando...";

    return (
        <main className="container mx-auto px-4 py-12">
            <div className="bg-white p-8 md:p-12 rounded-lg shadow-lg max-w-4xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="font-heading text-6xl md:text-8xl text-brand-pink-dark uppercase tracking-wider">Sobre Nós</h1>
                    <p className="text-lg text-gray-600 mt-2">Transformando momentos simples em doces memórias.</p>
                </div>

                <div className="prose max-w-none text-gray-700 text-left">
                    {aboutContent.split('\n').map((paragraph, index) => (
                        <p key={index} className="mb-4 text-lg">
                            {paragraph}
                        </p>
                    ))}
                </div>

                <div className="text-center mt-12">
                    <button onClick={() => navigate('/#menu')} className="bg-brand-pink-medium text-white font-bold py-3 px-8 rounded-full hover:bg-brand-pink-dark transition-colors duration-300 shadow-sm text-lg">
                        Ver Cardápio
                    </button>
                </div>
            </div>
        </main>
    );
}