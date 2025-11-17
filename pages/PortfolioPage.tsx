import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { InstagramFeed } from '../components/InstagramFeed';
import type { PortfolioItem } from '../types';

interface PortfolioPageProps {
    navigate: (path: string) => void;
}

const PortfolioItemCard: React.FC<{ item: PortfolioItem }> = ({ item }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextSlide = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCurrentIndex((prevIndex) => (prevIndex + 1) % item.images.length);
    };

    const prevSlide = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCurrentIndex((prevIndex) => (prevIndex - 1 + item.images.length) % item.images.length);
    };

    return (
        <div className="bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col group transition-transform duration-300 hover:scale-105">
            <div className="relative h-80 overflow-hidden">
                {/* Images */}
                {item.images.map((src, index) => (
                    <img
                        key={index}
                        src={src}
                        alt={`${item.title} - imagem ${index + 1}`}
                        className={`w-full h-full object-cover absolute top-0 left-0 transition-opacity duration-700 ease-in-out ${index === currentIndex ? 'opacity-100' : 'opacity-0'}`}
                    />
                ))}
                
                {/* Controls */}
                {item.images.length > 1 && (
                    <>
                        <button 
                            onClick={prevSlide} 
                            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Imagem anterior"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <button 
                            onClick={nextSlide} 
                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 text-white p-2 rounded-full hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Próxima imagem"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                        </button>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-2 py-1 rounded-full z-10">
                            {currentIndex + 1} / {item.images.length}
                        </div>
                    </>
                )}
            </div>
            <div className="p-6 flex-grow">
                <h3 className="text-3xl font-heading text-brand-pink-dark uppercase">{item.title}</h3>
                <p className="text-gray-600 mt-2">{item.description}</p>
            </div>
        </div>
    );
};


export const PortfolioPage: React.FC<PortfolioPageProps> = ({ navigate }) => {
    const { portfolioItems, siteContent } = useData();

    return (
        <main className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <h1 className="font-heading text-6xl md:text-8xl text-brand-pink-dark uppercase tracking-wider">Portfólio</h1>
                <p className="text-lg text-gray-600 mt-2 max-w-3xl mx-auto">
                    {siteContent?.portfolioIntro || 'Carregando...'}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {portfolioItems.map(item => (
                    <PortfolioItemCard key={item.id} item={item} />
                ))}
            </div>

            <InstagramFeed />
        </main>
    );
};