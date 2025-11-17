import React from 'react';
import { useData } from '../contexts/DataContext';

const InstagramIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.85s-.012 3.584-.07 4.85c-.148 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.069-4.85.069s-3.584-.012-4.85-.07c-3.252-.148-4.771-1.691-4.919-4.919-.058-1.265-.069-1.645-.069-4.85s.012-3.584.07-4.85c.148-3.225 1.664-4.771 4.919-4.919 1.266-.058 1.644-.069 4.85-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-7.01 2.858-7.21 7.21-.058 1.28-.072 1.688-.072 4.947s.014 3.667.072 4.947c.2 4.358 2.858 7.01 7.21 7.21 1.28.058 1.688.072 4.947.072s3.667-.014 4.947-.072c4.358-.2 7.01-2.858 7.21-7.21.058-1.28.072-1.688.072-4.947s-.014-3.667-.072-4.947c-.2-4.358-2.858-7.01-7.21-7.21-1.28-.058-1.688-.072-4.947-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4s1.791-4 4-4 4 1.79 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.441 1.441 1.441 1.441-.645 1.441-1.441-.645-1.44-1.441-1.44z"/>
    </svg>
);

export const InstagramFeed: React.FC = () => {
    const { siteContent } = useData();
    const instagramProfileUrl = "https://www.instagram.com/ateliecarolpereira/";
    
    const images = siteContent?.instagramFeedImages || Array(6).fill('https://picsum.photos/400/400');

    return (
        <section className="bg-white rounded-lg shadow-lg my-16 p-8 md:p-12 text-center">
            <h2 className="font-heading text-5xl md:text-6xl text-brand-pink-dark uppercase tracking-wide">Siga-nos no Instagram</h2>
            <a 
                href={instagramProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-2xl text-brand-teal-medium hover:text-brand-pink-dark transition-colors duration-300 font-semibold block mt-2"
            >
                @ateliecarolpereira
            </a>
            
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 md:gap-4 max-w-4xl mx-auto">
                {images.map((src, index) => (
                    <a 
                        key={index} 
                        href={instagramProfileUrl} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="aspect-square block overflow-hidden rounded-md group"
                    >
                        <img 
                            src={src} 
                            alt={`Post do Instagram ${index + 1}`} 
                            className="w-full h-full object-cover transform transition-all duration-300 group-hover:scale-110 group-hover:opacity-80"
                        />
                    </a>
                ))}
            </div>

            <div className="mt-10">
                <a
                    href={instagramProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-bold py-3 px-8 rounded-lg hover:opacity-90 transition-opacity duration-300 text-lg shadow-lg"
                >
                    <InstagramIcon />
                    <span>Ver Perfil Completo</span>
                </a>
            </div>
        </section>
    );
};