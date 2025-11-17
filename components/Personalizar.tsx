import React, { useState, useRef } from 'react';
import { WHATSAPP_NUMBER } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

interface PersonalizarProps {
    navigate: (path: string) => void;
}

export const Personalizar: React.FC<PersonalizarProps> = ({ navigate }) => {
    const { user } = useAuth();
    const { addOrder, customizationConfig } = useData();

    const [activeTab, setActiveTab] = useState('bolos');
    const [endereco, setEndereco] = useState('');
    const [data, setData] = useState('');
    const [hora, setHora] = useState('');
    
    // Bolo State
    const [boloTamanho, setBoloTamanho] = useState(customizationConfig?.cakeSizes[0]?.value || '');
    const [boloMassa, setBoloMassa] = useState(customizationConfig?.cakeBatters[0]?.value ||'');
    const [boloRecheios, setBoloRecheios] = useState<string[]>([]);
    const [boloDecoracao, setBoloDecoracao] = useState('');
    const [boloReferenciaLink, setBoloReferenciaLink] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleRecheioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        if (checked) {
            if (boloRecheios.length < 2) {
                setBoloRecheios([...boloRecheios, value]);
            } else {
                e.target.checked = false;
                alert('Você pode escolher no máximo 2 recheios.');
            }
        } else {
            setBoloRecheios(boloRecheios.filter(r => r !== value));
        }
    };
    
    const submitCustomOrder = (type: string, details: any, message: string) => {
        addOrder({
            customOrder: { type, ...details },
            total: 0, // Price to be defined by quote
            customerName: user?.name || 'Cliente Visitante',
            deliveryInfo: {
                address: endereco.trim() || 'Retirada no local',
                date: data,
                time: hora,
            }
        });
        
        let finalMessage = message;
        if(user) {
            finalMessage += `\nPedido feito por: *${user.name}*\n\n`;
        }
        finalMessage += `\nAguardo o retorno com o orçamento. Obrigada!`;

        const encodedMessage = encodeURIComponent(finalMessage);
        // The original URL had a typo "httpshttps://". It has been corrected to "https://".
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, '_blank');
        
        alert('Sua solicitação de orçamento foi registrada! Continue no WhatsApp para finalizar.');
        
        if (user) {
            navigate('/minha-conta');
        }
    };


    const handleBoloSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (boloRecheios.length === 0) {
            alert('Por favor, escolha pelo menos um recheio.');
            return;
        }
        if ((data && !hora) || (!data && hora)) {
            alert('Por favor, preencha a data e o horário juntos, ou deixe ambos em branco.');
            return;
        }

        let msg = `Olá! Gostaria de um orçamento para um *BOLO PERSONALIZADO*:\n\n`;
        msg += `*Tamanho:* ${boloTamanho}\n`;
        msg += `*Massa:* ${boloMassa}\n`;
        msg += `*Recheio(s):* ${boloRecheios.join(', ')}\n`;
        if (boloDecoracao) msg += `*Decoração:* ${boloDecoracao}\n`;
        if (fileInputRef.current?.files?.length) msg += `\n_Tenho uma foto de referência para enviar._\n`;
        if (boloReferenciaLink) msg += `*Link de Referência:* ${boloReferenciaLink}\n`;
        
        msg += `\n*Entrega/Retirada:*\n${endereco.trim() ? endereco.trim() : 'Retirada no local'}\n`;
        if (data && hora) {
            const [year, month, day] = data.split('-');
            const formattedDate = `${day}/${month}/${year}`;
            msg += `*Data e Horário:* ${formattedDate} às ${hora}h\n`;
        }
        
        submitCustomOrder('Bolo', {
            tamanho: boloTamanho,
            massa: boloMassa,
            recheios: boloRecheios,
            decoracao: boloDecoracao,
            referenciaLink: boloReferenciaLink
        }, msg);
    };
    
    // Doces State
    const [selectedDoces, setSelectedDoces] = useState<string[]>([]);
    const [quantidadeDoces, setQuantidadeDoces] = useState('');
    const [obsDoces, setObsDoces] = useState('');
    
    const handleDoceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        if (checked) {
            setSelectedDoces([...selectedDoces, value]);
        } else {
            setSelectedDoces(selectedDoces.filter(d => d !== value));
        }
    };

    const handleDocesSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedDoces.length === 0) {
            alert('Por favor, escolha pelo menos um tipo de doce.');
            return;
        }
        if (!quantidadeDoces || parseInt(quantidadeDoces) < 1) {
            alert('Por favor, informe a quantidade de centos.');
            return;
        }
        if ((data && !hora) || (!data && hora)) {
            alert('Por favor, preencha a data e o horário juntos, ou deixe ambos em branco.');
            return;
        }
        let msg = `Olá! Gostaria de um orçamento para *DOCES PERSONALIZADOS*:\n\n`;
        msg += `*Tipos:* ${selectedDoces.join(', ')}\n`;
        msg += `*Quantidade:* ${quantidadeDoces} cento(s)\n`;
        if (obsDoces) msg += `*Observações:* ${obsDoces}\n`;
        
        msg += `\n*Entrega/Retirada:*\n${endereco.trim() ? endereco.trim() : 'Retirada no local'}\n`;
        if (data && hora) {
            const [year, month, day] = data.split('-');
            const formattedDate = `${day}/${month}/${year}`;
            msg += `*Data e Horário:* ${formattedDate} às ${hora}h\n`;
        }

        submitCustomOrder('Doces', {
            tipos: selectedDoces,
            quantidade: quantidadeDoces,
            observacoes: obsDoces
        }, msg);
    };

    // Salgados State
    const [selectedSalgados, setSelectedSalgados] = useState<string[]>([]);
    const [quantidadeSalgados, setQuantidadeSalgados] = useState('');
    const [obsSalgados, setObsSalgados] = useState('');

    const handleSalgadoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        if (checked) {
            setSelectedSalgados([...selectedSalgados, value]);
        } else {
            setSelectedSalgados(selectedSalgados.filter(s => s !== value));
        }
    };
    
    const handleSalgadosSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedSalgados.length === 0) {
            alert('Por favor, escolha pelo menos um tipo de salgado.');
            return;
        }
        if (!quantidadeSalgados || parseInt(quantidadeSalgados) < 1) {
            alert('Por favor, informe a quantidade de centos.');
            return;
        }
        if ((data && !hora) || (!data && hora)) {
            alert('Por favor, preencha a data e o horário juntos, ou deixe ambos em branco.');
            return;
        }
        let msg = `Olá! Gostaria de um orçamento para *SALGADOS PERSONALIZADOS*:\n\n`;
        msg += `*Tipos:* ${selectedSalgados.join(', ')}\n`;
        msg += `*Quantidade:* ${quantidadeSalgados} cento(s)\n`;
        if (obsSalgados) msg += `*Observações:* ${obsSalgados}\n`;
        
        msg += `\n*Entrega/Retirada:*\n${endereco.trim() ? endereco.trim() : 'Retirada no local'}\n`;
        if (data && hora) {
            const [year, month, day] = data.split('-');
            const formattedDate = `${day}/${month}/${year}`;
            msg += `*Data e Horário:* ${formattedDate} às ${hora}h\n`;
        }

       submitCustomOrder('Salgados', {
            tipos: selectedSalgados,
            quantidade: quantidadeSalgados,
            observacoes: obsSalgados
        }, msg);
    };


    // Added `children` to TabButtonProps to correctly type the component and allow it to accept child elements.
    interface TabButtonProps {
        target: string;
        children: React.ReactNode;
    }
    // FIX: Changed component definition to use React.FC for better type inference, which may resolve the 'children' prop error.
    const TabButton: React.FC<TabButtonProps> = ({ target, children }) => (
        <button 
            onClick={() => setActiveTab(target)}
            className={`font-heading text-2xl uppercase tracking-wide py-3 px-6 -mb-0.5 border-b-4 ${activeTab === target ? 'border-brand-pink-dark text-brand-pink-dark' : 'text-gray-500 border-transparent hover:text-brand-pink-dark'}`}>
            {children}
        </button>
    );

    // Added `children` to WppButtonProps to correctly type the component and allow it to accept child elements.
    interface WppButtonProps {
        children: React.ReactNode;
        form?: string;
    }
    // FIX: Changed component definition to use React.FC for better type inference, which may resolve the 'children' prop error.
    const WppButton: React.FC<WppButtonProps> = ({ children, form }) => (
         <button type="submit" form={form} className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 transition-colors duration-300 flex items-center justify-center space-x-2 text-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.487 5.235 3.487 8.413.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.447-4.435-9.884-9.888-9.884-5.448 0-9.886 4.434-9.889 9.885.002 2.024.603 3.965 1.707 5.728l.229.341-1.631 5.977 6.03-1.579.342.215z"/></svg>
            <span>{children}</span>
        </button>
    );

    const DeliverySection = () => (
        <div className="pt-6 mt-6 border-t">
            <h3 className="text-xl font-bold text-brand-teal-medium mb-2 block">Entrega ou Retirada</h3>
            <div>
                <label htmlFor="endereco" className="text-gray-700 mb-1 block">Endereço para entrega</label>
                <input 
                    type="text" 
                    id="endereco" 
                    value={endereco} 
                    onChange={(e) => setEndereco(e.target.value)} 
                    className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" 
                    placeholder="Rua, Número, Bairro, Cidade" 
                />
                <p className="text-xs text-gray-500 mt-2">
                    A entrega é realizada por aplicativos (Uber, 99, etc.). Preencha seu endereço para a cotação e o valor final será confirmado via WhatsApp.
                    <br/>
                    <strong>Deixe em branco para retirada no local:</strong> R. Loanda, 77 - Alto Boqueirão, Curitiba - PR.
                </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                    <label htmlFor="data" className="text-gray-700 mb-1 block">Data</label>
                    <input 
                        type="date" 
                        id="data" 
                        value={data} 
                        onChange={(e) => setData(e.target.value)} 
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" 
                    />
                </div>
                <div>
                    <label htmlFor="hora" className="text-gray-700 mb-1 block">Horário</label>
                    <input 
                        type="time" 
                        id="hora" 
                        value={hora} 
                        onChange={(e) => setHora(e.target.value)} 
                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" 
                    />
                </div>
            </div>
        </div>
    );

    if (!customizationConfig) {
        return <div className="text-center p-12">Carregando opções de personalização...</div>;
    }

    return (
        <main className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <h1 className="font-heading text-6xl md:text-8xl text-brand-pink-dark uppercase tracking-wider">Monte o Seu</h1>
                <p className="text-lg text-gray-600 mt-2">Personalize seu pedido e solicite um orçamento exclusivo!</p>
            </div>
            <div className="max-w-4xl mx-auto">
                <div className="mb-8 flex justify-center border-b-2 border-brand-teal-light">
                    <TabButton target="bolos">Bolos</TabButton>
                    <TabButton target="doces">Doces</TabButton>
                    <TabButton target="salgados">Salgados</TabButton>
                </div>
                <div className="bg-white p-8 rounded-lg shadow-lg">
                    {activeTab === 'bolos' && (
                        <form id="boloForm" className="space-y-6" onSubmit={handleBoloSubmit}>
                            {/* Tamanho */}
                            <div>
                                <h3 className="text-xl font-bold text-brand-teal-medium mb-2">1. Escolha o Tamanho</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {customizationConfig.cakeSizes.map(t => (
                                        <label key={t.id} className="border p-4 rounded-md text-center cursor-pointer hover:border-brand-pink-dark has-[:checked]:bg-brand-pink-light has-[:checked]:border-brand-pink-dark">
                                            <input type="radio" name="tamanho" value={t.value} checked={boloTamanho === t.value} onChange={(e) => setBoloTamanho(e.target.value)} className="form-radio sr-only" />
                                            <span className="font-semibold block">{t.label.split(' (')[0]}</span>
                                            <span className="text-sm text-gray-500">{t.label.match(/\(([^)]+)\)/)?.[0]}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            {/* Massa */}
                             <div>
                                <h3 className="text-xl font-bold text-brand-teal-medium mb-2">2. Escolha a Massa</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {customizationConfig.cakeBatters.map(m => (
                                        <label key={m.id} className="border p-4 rounded-md text-center cursor-pointer hover:border-brand-pink-dark has-[:checked]:bg-brand-pink-light has-[:checked]:border-brand-pink-dark">
                                            <input type="radio" name="massa" value={m.value} checked={boloMassa === m.value} onChange={(e) => setBoloMassa(e.target.value)} className="form-radio sr-only" />
                                            <span className="font-semibold">{m.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            {/* Recheio */}
                            <div>
                                <h3 className="text-xl font-bold text-brand-teal-medium mb-2">3. Escolha até 2 Recheios</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {customizationConfig.cakeFillings.map(r => (
                                        <label key={r.id} className="border p-3 rounded-md cursor-pointer flex items-center space-x-2 hover:border-brand-pink-dark has-[:checked]:bg-brand-pink-light has-[:checked]:border-brand-pink-dark">
                                            <input type="checkbox" name="recheio" value={r.value} onChange={handleRecheioChange} className="form-checkbox h-5 w-5 rounded text-brand-pink-dark focus:ring-brand-pink-medium"/>
                                            <span className="font-semibold">{r.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                            {/* Decoracao */}
                             <div>
                                <label htmlFor="decoracao" className="text-xl font-bold text-brand-teal-medium mb-2 block">4. Descreva a Decoração</label>
                                <textarea id="decoracao" rows={4} value={boloDecoracao} onChange={(e) => setBoloDecoracao(e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" placeholder="Ex: Tema de unicórnio, com flores de açúcar, cores pastéis, nome 'Júlia' no topo..."></textarea>
                            </div>
                            {/* Foto e Link */}
                            <div className='space-y-4'>
                                <label className="text-xl font-bold text-brand-teal-medium mb-2 block">5. Envie uma Referência (opcional)</label>
                                <div>
                                    <input type="file" id="foto" ref={fileInputRef} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-pink-light file:text-brand-pink-dark hover:file:bg-brand-pink-medium hover:file:text-white"/>
                                    <p className="text-xs text-gray-500 mt-2">Após clicar, você será redirecionado ao WhatsApp. Por favor, envie a foto manualmente na conversa.</p>
                                </div>
                                <div>
                                    <label htmlFor="referenciaLink" className="text-gray-700 mb-1 block">Ou cole um link de referência (Pinterest, Instagram, etc.)</label>
                                    <input 
                                        type="url" 
                                        id="referenciaLink" 
                                        value={boloReferenciaLink} 
                                        onChange={(e) => setBoloReferenciaLink(e.target.value)} 
                                        className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" 
                                        placeholder="https://exemplo.com/imagem-do-bolo.jpg" 
                                    />
                                </div>
                            </div>
                            
                            <DeliverySection />

                            <WppButton form="boloForm">Registrar e Solicitar Orçamento</WppButton>
                        </form>
                    )}
                    {activeTab === 'doces' && (
                        <form id="docesForm" className="space-y-6" onSubmit={handleDocesSubmit}>
                             <div>
                                <h3 className="text-xl font-bold text-brand-teal-medium mb-2">1. Escolha os Tipos de Doces</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                     {customizationConfig.sweetTypes.map(d => (
                                        <label key={d.id} className="border p-3 rounded-md cursor-pointer flex items-center space-x-2 hover:border-brand-pink-dark has-[:checked]:bg-brand-pink-light has-[:checked]:border-brand-pink-dark">
                                            <input type="checkbox" name="doce" value={d.value} onChange={handleDoceChange} className="form-checkbox h-5 w-5 rounded text-brand-pink-dark focus:ring-brand-pink-medium"/>
                                            <span className="font-semibold">{d.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                             <div>
                                <label htmlFor="quantidade-doces" className="text-xl font-bold text-brand-teal-medium mb-2 block">2. Informe a Quantidade (em centos)</label>
                                <input type="number" id="quantidade-doces" min="1" value={quantidadeDoces} onChange={e => setQuantidadeDoces(e.target.value)} placeholder="Ex: 1 para 100, 2 para 200..." className="w-full md:w-1/2 border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" />
                            </div>
                            <div>
                                <label htmlFor="obs-doces" className="text-xl font-bold text-brand-teal-medium mb-2 block">3. Observações</label>
                                <textarea id="obs-doces" rows={3} value={obsDoces} onChange={e => setObsDoces(e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" placeholder="Alguma preferência ou pedido especial?"></textarea>
                            </div>
                            <DeliverySection />
                            <WppButton form="docesForm">Registrar e Solicitar Orçamento</WppButton>
                        </form>
                    )}
                    {activeTab === 'salgados' && (
                         <form id="salgadosForm" className="space-y-6" onSubmit={handleSalgadosSubmit}>
                            <div>
                                <h3 className="text-xl font-bold text-brand-teal-medium mb-2">1. Escolha os Tipos de Salgados</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                     {customizationConfig.savoryTypes.map(s => (
                                        <label key={s.id} className="border p-3 rounded-md cursor-pointer flex items-center space-x-2 hover:border-brand-pink-dark has-[:checked]:bg-brand-pink-light has-[:checked]:border-brand-pink-dark">
                                            <input type="checkbox" name="salgado" value={s.value} onChange={handleSalgadoChange} className="form-checkbox h-5 w-5 rounded text-brand-pink-dark focus:ring-brand-pink-medium" />
                                            <span className="font-semibold">{s.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                             <div>
                                <label htmlFor="quantidade-salgados" className="text-xl font-bold text-brand-teal-medium mb-2 block">2. Informe a Quantidade (em centos)</label>
                                <input type="number" id="quantidade-salgados" min="1" value={quantidadeSalgados} onChange={e => setQuantidadeSalgados(e.target.value)} placeholder="Ex: 1 para 100, 2 para 200..." className="w-full md:w-1/2 border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" />
                            </div>
                             <div>
                                <label htmlFor="obs-salgados" className="text-xl font-bold text-brand-teal-medium mb-2 block">3. Observações</label>
                                <textarea id="obs-salgados" rows={3} value={obsSalgados} onChange={e => setObsSalgados(e.target.value)} className="w-full border-gray-300 rounded-md shadow-sm focus:border-brand-pink-dark focus:ring focus:ring-brand-pink-light focus:ring-opacity-50" placeholder="Alguma preferência ou pedido especial?"></textarea>
                            </div>
                            <DeliverySection />
                            <WppButton form="salgadosForm">Registrar e Solicitar Orçamento</WppButton>
                        </form>
                    )}
                </div>
            </div>
        </main>
    )
};