import React, { useState, useEffect } from 'react';
import type { CustomizationConfig, CustomizationOption } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { TrashIcon } from './icons/TrashIcon';

interface CustomizationManagerProps {
    config: CustomizationConfig;
    onSave: (newConfig: CustomizationConfig) => void;
}

export const CustomizationManager: React.FC<CustomizationManagerProps> = ({ config, onSave }) => {
    const [localConfig, setLocalConfig] = useState<CustomizationConfig>(config);
    const [isDirty, setIsDirty] = useState(false);

    useEffect(() => {
        setLocalConfig(config);
        setIsDirty(false);
    }, [config]);

    const handleSave = () => {
        onSave(localConfig);
        setIsDirty(false);
    };

    const handleOptionChange = (
        category: keyof CustomizationConfig,
        index: number,
        field: keyof Omit<CustomizationOption, 'id'>,
        value: string
    ) => {
        const newConfig = { ...localConfig };
        // @ts-ignore
        newConfig[category][index][field] = value;
        setLocalConfig(newConfig);
        setIsDirty(true);
    };
    
    const handleAddOption = (category: keyof CustomizationConfig) => {
        const newConfig = { ...localConfig };
        newConfig[category].push({ id: uuidv4(), label: 'Nova Opção', value: 'Nova Opção' });
        setLocalConfig(newConfig);
        setIsDirty(true);
    };

    const handleDeleteOption = (category: keyof CustomizationConfig, id: string) => {
        if (window.confirm('Tem certeza que deseja remover esta opção?')) {
            const newConfig = { ...localConfig };
            // @ts-ignore
            newConfig[category] = newConfig[category].filter(option => option.id !== id);
            setLocalConfig(newConfig);
            setIsDirty(true);
        }
    };


    const renderOptionSection = (categoryKey: keyof CustomizationConfig, title: string) => (
        <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h3 className="font-heading text-3xl text-brand-teal-medium mb-4 border-b pb-2">{title}</h3>
            <div className="space-y-3">
                {localConfig[categoryKey].map((option, index) => (
                    <div key={option.id} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-center">
                        <input
                            type="text"
                            value={option.label}
                            onChange={(e) => handleOptionChange(categoryKey, index, 'label', e.target.value)}
                            placeholder="Texto de Exibição (Label)"
                            className="w-full p-2 border rounded shadow-sm"
                        />
                        <input
                            type="text"
                            value={option.value}
                            onChange={(e) => handleOptionChange(categoryKey, index, 'value', e.target.value)}
                            placeholder="Valor (para o pedido)"
                            className="w-full p-2 border rounded shadow-sm"
                        />
                        <button 
                            onClick={() => handleDeleteOption(categoryKey, option.id)}
                            className="text-red-500 hover:text-red-700 p-2 rounded-full justify-self-start"
                            aria-label="Excluir opção"
                        >
                            <TrashIcon />
                        </button>
                    </div>
                ))}
            </div>
            <button
                onClick={() => handleAddOption(categoryKey)}
                className="mt-4 py-1 px-3 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm font-semibold"
            >
                Adicionar Opção
            </button>
        </div>
    );
    
    return (
        <div>
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6" role="alert">
                <p className="font-bold">Instruções</p>
                <p>
                    <b>Label:</b> O texto que o cliente verá na página. Ex: "Ninho c/ Nutella".<br/>
                    <b>Valor:</b> O texto que será enviado na mensagem do pedido. Ex: "Ninho com Nutella".
                </p>
            </div>
            
            <h2 className="font-heading text-4xl text-brand-pink-dark mb-4">Bolos</h2>
            {renderOptionSection('cakeSizes', 'Tamanhos de Bolo')}
            {renderOptionSection('cakeBatters', 'Massas de Bolo')}
            {renderOptionSection('cakeFillings', 'Recheios de Bolo')}

            <h2 className="font-heading text-4xl text-brand-pink-dark mt-12 mb-4">Doces & Salgados</h2>
            {renderOptionSection('sweetTypes', 'Tipos de Doces')}
            {renderOptionSection('savoryTypes', 'Tipos de Salgados')}

            <div className="mt-8 text-right">
                <button
                    onClick={handleSave}
                    disabled={!isDirty}
                    className="py-3 px-8 bg-brand-pink-medium text-white font-bold rounded-lg hover:bg-brand-pink-dark disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    Salvar Todas as Alterações
                </button>
            </div>
        </div>
    );
};
