
import React from 'react';
import { WHATSAPP_NUMBER, EMAIL } from '../constants';

const WhatsAppIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.447-4.435-9.884-9.888-9.884-5.448 0-9.886 4.434-9.889 9.885.002 2.024.603 3.965 1.707 5.728l.229.341-1.631 5.977 6.03-1.579.342.215z"/></svg>
);

const EmailIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

export const ContactForEvents: React.FC = () => {

    const eventMessage = "Olá! Gostaria de um orçamento para um evento completo. Podemos conversar?";
    const encodedEventMessage = encodeURIComponent(eventMessage);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedEventMessage}`;
    const mailtoUrl = `mailto:${EMAIL}?subject=${encodeURIComponent("Orçamento para Evento")}&body=${encodedEventMessage}`;


    return (
        <section className="bg-white rounded-lg shadow-lg my-16 p-8 md:p-12 text-center">
            <h2 className="font-heading text-5xl md:text-6xl text-brand-pink-dark uppercase tracking-wide">Eventos Completos?</h2>
            <p className="text-lg text-gray-600 mt-4 max-w-2xl mx-auto">
                Deixe o Ateliê Carol Pereira cuidar de todos os detalhes doces e salgados da sua festa. Entre em contato para um orçamento personalizado!
            </p>
            <div className="mt-8 flex flex-col md:flex-row justify-center items-center gap-4">
                <a 
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full md:w-auto bg-green-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-600 transition-colors duration-300 flex items-center justify-center space-x-2 text-lg shadow-sm"
                >
                    <WhatsAppIcon />
                    <span>Orçamento via WhatsApp</span>
                </a>
                <a 
                    href={mailtoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full md:w-auto bg-brand-teal-medium text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-teal-light hover:text-gray-800 transition-colors duration-300 flex items-center justify-center space-x-2 text-lg shadow-sm"
                >
                    <EmailIcon />
                    <span>Orçamento via E-mail</span>
                </a>
            </div>
        </section>
    );
};