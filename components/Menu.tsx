import React from 'react';
import type { Product } from '../types';
import { MenuItemCard } from './MenuItemCard';

interface MenuProps {
  products: Product[];
  onAddToCart: (item: Product) => void;
  activeCategory: string;
}

export const Menu: React.FC<MenuProps> = ({ products, onAddToCart, activeCategory }) => {
  // If 'Todos' is selected, group items by category
  if (activeCategory === 'Todos') {
    const categories = [...new Set(products.map(item => item.category))];
    const preferredOrder = ['Bolos', 'Doces', 'Doces Gourmet', 'Salgados'];
    // Explicitly type `a` and `b` as strings in the sort callback to avoid potential 'unknown' type errors.
    const sortedCategories = categories.sort((a: string, b: string) => {
        const indexA = preferredOrder.indexOf(a);
        const indexB = preferredOrder.indexOf(b);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    return (
        <div className="space-y-12">
            {/* Explicitly type `category` as a string in the map callback to ensure type safety. */}
            {sortedCategories.map((category: string) => (
                <section key={category} id={category.toLowerCase().replace(' ', '-')}>
                    <h2 className="text-4xl font-heading text-brand-teal-medium mb-6 border-b-2 border-brand-teal-light pb-2 uppercase tracking-wide">{category}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {products.filter(item => item.category === category).map((item) => (
                          <MenuItemCard key={item.id} item={item} onAddToCart={onAddToCart} />
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
  }

  // If a specific category is selected, just show the items
  return (
    <section>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((item) => (
                <MenuItemCard key={item.id} item={item} onAddToCart={onAddToCart} />
            ))}
        </div>
    </section>
  );
};