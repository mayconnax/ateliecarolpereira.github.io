
import React from 'react';

interface CategoryFilterProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ categories, activeCategory, onSelectCategory }) => {
  const allCategories = ['Todos', ...categories];

  return (
    <nav className="flex justify-center flex-wrap gap-2 md:gap-4 mb-10">
      {allCategories.map(category => (
        <button
          key={category}
          onClick={() => onSelectCategory(category)}
          className={`px-4 py-2 text-sm md:text-base font-semibold rounded-full transition-all duration-300 transform hover:scale-105 ${
            activeCategory === category
              ? 'bg-brand-pink-dark text-white shadow-md'
              : 'bg-white text-brand-pink-dark hover:bg-brand-pink-light shadow-sm border border-brand-pink-light'
          }`}
          aria-pressed={activeCategory === category}
        >
          {category}
        </button>
      ))}
    </nav>
  );
};
