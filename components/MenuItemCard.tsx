import React from 'react';
import type { Product } from '../types';

interface MenuItemCardProps {
  item: Product;
  onAddToCart: (item: Product) => void;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onAddToCart }) => {
  const formatPrice = (price: number) => {
    return price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <img src={item.image} alt={item.name} className="w-full h-56 object-cover" />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-3xl font-heading text-brand-pink-dark uppercase">{item.name}</h3>
        <p className="text-gray-600 mt-2 flex-grow">{item.description}</p>
        <div className="mt-4 flex justify-between items-center">
          <span className="text-2xl font-semibold text-brand-teal-medium">{formatPrice(item.price)}</span>
          <button
            onClick={() => onAddToCart(item)}
            className="bg-brand-pink-medium text-white font-bold py-2 px-4 rounded-full hover:bg-brand-pink-dark transition-colors duration-300 shadow-sm"
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
};
