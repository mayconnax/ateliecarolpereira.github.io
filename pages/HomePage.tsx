import React, { useState, useMemo } from 'react';
import { Menu } from '../components/Menu';
import { CategoryFilter } from '../components/CategoryFilter';
import { ContactForEvents } from '../components/ContactForEvents';
import type { Product } from '../types';

interface HomePageProps {
    products: Product[];
    onAddToCart: (item: Product) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ products, onAddToCart }) => {
    const [activeCategory, setActiveCategory] = useState('Todos');
    
    const categories = useMemo(() => {
        const uniqueCategories = [...new Set(products.map(item => item.category))];
        const preferredOrder = ['Bolos', 'Doces', 'Doces Gourmet', 'Salgados'];
        // Explicitly type `a` and `b` as strings in the sort callback to avoid potential 'unknown' type errors.
        return uniqueCategories.sort((a: string, b: string) => {
            const indexA = preferredOrder.indexOf(a);
            const indexB = preferredOrder.indexOf(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });
    }, [products]);

    const filteredProducts = useMemo(() => {
        if (activeCategory === 'Todos') {
            return products;
        }
        return products.filter(item => item.category === activeCategory);
    }, [activeCategory, products]);

    return (
        <main className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <h1 className="font-heading text-6xl md:text-8xl text-brand-pink-dark uppercase tracking-wider">Nosso Cardápio</h1>
                <p className="text-lg text-gray-600 mt-2">Delícias feitas com amor, especialmente para você!</p>
            </div>
            
            <CategoryFilter 
              categories={categories}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />

            <Menu products={filteredProducts} onAddToCart={onAddToCart} activeCategory={activeCategory} />
            
            <ContactForEvents />
        </main>
    );
};