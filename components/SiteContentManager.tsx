import React, { useState, useEffect } from 'react';
import type { SiteContent, PortfolioItem } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface SiteContentManagerProps {
    siteContent: SiteContent;
    portfolioItems: PortfolioItem[];
    onUpdateSiteContent: (content: SiteContent) => Promise<void>;
    onAddPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => Promise<void>;
    onUpdatePortfolioItem: (item: PortfolioItem) => Promise<void>;
    onDeletePortfolioItem: (itemId: string) => Promise<void>;
    fetchSiteContent: () => Promise<void>;
    fetchPortfolioItems: () => Promise<void>;
}

const PortfolioModal: React.FC<{
    item: Partial<PortfolioItem> | null;
    onClose: () => void;
    onSave: (item: Omit<PortfolioItem, 'id'> | PortfolioItem) => Promise<void>;
}> = ({ item, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<PortfolioItem>>({ title: '', description: '', images: [] });
    
    useEffect(() => {
        if (item) {
            setFormData({ title: '', description: '', images: [], ...item });
        }
    }, [item]);

    if (!item) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            // FIX: Explicitly typing `file` as `File` to resolve an issue where it was being inferred as `unknown`.
            Array.from(files).forEach((file: File) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setFormData(prev => ({ ...prev, images: [...(prev.images || []), reader.result as string] }));
                };
                reader.readAsDataURL(file);
            });
        }
    };

     const handleRemoveImage = (indexToRemove: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images?.filter((_, index) => index !== indexToRemove)
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.images || formData.images.length === 0 || !formData.title || !formData.description) {
            alert('Por favor, preencha todos os campos e adicione pelo menos uma imagem.');
            return;
        }
        await onSave(formData as PortfolioItem);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">{item.id ? 'Editar' : 'Adicionar'} Item ao Portfólio</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" name="title" value={formData.title} onChange={handleChange} placeholder="Título do Evento" className="w-full p-2 border rounded" required />
                    <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Descrição do Evento" className="w-full p-2 border rounded" required rows={3} />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Imagens</label>
                         <input 
                            type="file" 
                            name="images" 
                            accept="image/*" 
                            multiple 
                            onChange={handleAddImages} 
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-pink-light file:text-brand-pink-dark hover:file:bg-brand-pink-medium hover:file:text-white" 
                        />
                        {formData.images && formData.images.length > 0 && (
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                {formData.images.map((imgSrc, index) => (
                                    <div key={index} className="relative group">
                                        <img src={imgSrc} alt={`Preview ${index + 1}`} className="w-full h-32 object-cover rounded-lg shadow-sm" />
                                        <button 
                                            type="button"
                                            onClick={() => handleRemoveImage(index)}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            aria-label="Remover imagem"
                                        >
                                           <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-300 rounded hover:bg-gray-400">Cancelar</button>
                        <button type="submit" className="py-2 px-4 bg-brand-pink-medium text-white rounded hover:bg-brand-pink-dark">Salvar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


export const SiteContentManager: React.FC<SiteContentManagerProps> = ({ 
    siteContent, portfolioItems, onUpdateSiteContent, onAddPortfolioItem, 
    onUpdatePortfolioItem, onDeletePortfolioItem, fetchSiteContent, fetchPortfolioItems 
}) => {
    const [localContent, setLocalContent] = useState(siteContent);
    const [editingItem, setEditingItem] = useState<Partial<PortfolioItem> | null>(null);

    useEffect(() => {
        setLocalContent(siteContent);
    }, [siteContent]);

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setLocalContent(prev => ({ ...prev, [name]: value }));
    };

    const handleInstagramImageChange = (index: number, file: File) => {
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const newImages = [...localContent.instagramFeedImages];
                newImages[index] = reader.result as string;
                setLocalContent(prev => ({ ...prev, instagramFeedImages: newImages }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveContent = async () => {
        try {
            await onUpdateSiteContent(localContent);
            await fetchSiteContent();
            alert('Conteúdo salvo com sucesso!');
        } catch (error) {
            console.error("Falha ao salvar conteúdo:", error);
            alert("Falha ao salvar conteúdo. Verifique as regras de segurança do Firebase (Firestore e Storage).");
        }
    };

    const handleSavePortfolioItem = async (itemData: Omit<PortfolioItem, 'id'> | PortfolioItem) => {
        try {
            if ('id' in itemData && itemData.id) {
                await onUpdatePortfolioItem(itemData as PortfolioItem);
            } else {
                await onAddPortfolioItem(itemData as Omit<PortfolioItem, 'id'>);
            }
            setEditingItem(null);
            await fetchPortfolioItems();
        } catch (error) {
            console.error("Falha ao salvar item do portfólio:", error);
            alert("Falha ao salvar item do portfólio. Verifique as regras de segurança do Firebase (Firestore e Storage).");
        }
    };

    const handleDeletePortfolioItem = async (itemId: string) => {
        if (window.confirm('Tem certeza que deseja excluir este item do portfólio?')) {
            try {
                await onDeletePortfolioItem(itemId);
                await fetchPortfolioItems();
            } catch (error) {
                console.error("Falha ao excluir item do portfólio:", error);
                alert("Falha ao excluir item do portfólio. Verifique as regras de segurança do Firebase (Firestore).");
            }
        }
    };
    
    return (
        <div>
            {/* Page Texts */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h3 className="font-heading text-3xl text-brand-teal-medium mb-4 border-b pb-2">Textos do Site</h3>
                <div className="space-y-4">
                    <div>
                        <label className="font-bold text-lg text-gray-700 block mb-1">Página "Sobre Nós"</label>
                        <textarea name="aboutUs" value={localContent.aboutUs} onChange={handleContentChange} rows={8} className="w-full p-2 border rounded shadow-sm"/>
                    </div>
                    <div>
                         <label className="font-bold text-lg text-gray-700 block mb-1">Introdução do "Portfólio"</label>
                         <textarea name="portfolioIntro" value={localContent.portfolioIntro} onChange={handleContentChange} rows={3} className="w-full p-2 border rounded shadow-sm" />
                    </div>
                </div>
            </div>

             {/* Instagram Feed Images */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
                 <h3 className="font-heading text-3xl text-brand-teal-medium mb-4 border-b pb-2">Feed "Siga-nos no Instagram"</h3>
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {localContent.instagramFeedImages.map((image, index) => (
                        <div key={index} className="space-y-2">
                            <img src={image} alt={`Instagram ${index+1}`} className="w-full aspect-square object-cover rounded-md shadow-sm" />
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => e.target.files && handleInstagramImageChange(index, e.target.files[0])}
                                className="w-full text-xs text-gray-500 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-brand-pink-light file:text-brand-pink-dark hover:file:bg-brand-pink-medium hover:file:text-white"
                            />
                        </div>
                    ))}
                 </div>
            </div>

            <div className="mt-8 text-right mb-8">
                <button
                    onClick={handleSaveContent}
                    className="py-3 px-8 bg-brand-pink-medium text-white font-bold rounded-lg hover:bg-brand-pink-dark transition-colors"
                >
                    Salvar Conteúdo e Imagens do Instagram
                </button>
            </div>


            {/* Portfolio Items Management */}
            <div className="bg-white p-6 rounded-lg shadow">
                 <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="font-heading text-3xl text-brand-teal-medium">Itens do Portfólio</h3>
                    <button onClick={() => setEditingItem({})} className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600">Adicionar Novo Evento</button>
                </div>
                 <div className="space-y-4">
                    {portfolioItems.map(item => (
                        <div key={item.id} className="border p-4 rounded shadow-sm flex items-start gap-4">
                            <img src={item.images[0]} alt={item.title} className="w-24 h-24 object-cover rounded hidden sm:block"/>
                            <div className="flex-grow">
                                <h4 className="font-bold text-lg">{item.title}</h4>
                                <p className="text-sm text-gray-600">{item.description}</p>
                                <p className="text-xs text-gray-500 mt-1">{item.images.length} imagem(ns)</p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2">
                                <button onClick={() => setEditingItem(item)} className="text-sm py-1 px-3 bg-gray-500 text-white rounded">Editar</button>
                                <button onClick={() => handleDeletePortfolioItem(item.id)} className="text-sm py-1 px-3 bg-red-500 text-white rounded">Excluir</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {editingItem && <PortfolioModal item={editingItem} onClose={() => setEditingItem(null)} onSave={handleSavePortfolioItem} />}
        </div>
    );
};