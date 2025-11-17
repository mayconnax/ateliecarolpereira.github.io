import React, { useState, useMemo } from 'react';
import type { SaleRecord } from '../types';

const formatPrice = (price: number) => price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const formatDate = (dateString: string) => {
    if (!dateString) return '';
    // Corrigido para interpretar a data como local, evitando problemas de fuso horário na exibição.
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit'});
};

interface FinancialReportProps {
    sales: SaleRecord[];
}

export const FinancialReport: React.FC<FinancialReportProps> = ({ sales }) => {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0-11

    const yearsWithSales = useMemo(() => {
        if (sales.length === 0) return [new Date().getFullYear()];
        // Corrigido para interpretar a data como local, evitando problemas de fuso horário.
        const years = new Set(sales.map(s => new Date(s.orderDate + 'T00:00:00').getFullYear()));
        // FIX: Explicitly typing `a` and `b` as `number` to resolve arithmetic operation error.
        return Array.from(years).sort((a: number, b: number) => b - a);
    }, [sales]);

    const yearlySales = useMemo(() => {
        return sales.filter(s => new Date(s.orderDate + 'T00:00:00').getFullYear() === selectedYear);
    }, [sales, selectedYear]);

    const monthlySales = useMemo(() => {
        return yearlySales.filter(s => new Date(s.orderDate + 'T00:00:00').getMonth() === selectedMonth);
    }, [yearlySales, selectedMonth]);

    const totalYearly = useMemo(() => {
        return yearlySales.reduce((sum, sale) => sum + sale.total, 0);
    }, [yearlySales]);

    const totalMonthly = useMemo(() => {
        return monthlySales.reduce((sum, sale) => sum + sale.total, 0);
    }, [monthlySales]);

    const chartData = useMemo(() => {
        const monthlyTotals = Array(12).fill(0);
        yearlySales.forEach(sale => {
            const month = new Date(sale.orderDate + 'T00:00:00').getMonth();
            monthlyTotals[month] += sale.total;
        });
        const maxSale = Math.max(...monthlyTotals);
        return monthlyTotals.map(total => ({
            total,
            height: maxSale > 0 ? (total / maxSale) * 100 : 0
        }));
    }, [yearlySales]);

    const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const monthNamesShort = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

    return (
        <div className="bg-gray-50 p-4 sm:p-6 lg:p-8 rounded-lg">
            <div className="mb-8">
                <h2 className="font-heading text-4xl text-brand-teal-medium mb-4">Relatórios Financeiros</h2>
                <div className="flex flex-wrap gap-4 bg-white p-4 rounded-lg shadow-sm">
                    <div>
                        <label htmlFor="year-select" className="block text-sm font-medium text-gray-700">Ano</label>
                        <select id="year-select" value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-pink-dark focus:border-brand-pink-dark sm:text-sm rounded-md">
                            {yearsWithSales.map(year => <option key={year} value={year}>{year}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="month-select" className="block text-sm font-medium text-gray-700">Mês</label>
                        <select id="month-select" value={selectedMonth} onChange={e => setSelectedMonth(Number(e.target.value))} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-pink-dark focus:border-brand-pink-dark sm:text-sm rounded-md">
                            {monthNames.map((name, index) => <option key={index} value={index}>{name}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold text-gray-600">Total de Vendas em {selectedYear}</h3>
                    <p className="text-3xl font-bold text-brand-pink-dark mt-2">{formatPrice(totalYearly)}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold text-gray-600">Vendas em {monthNames[selectedMonth]} de {selectedYear}</h3>
                    <p className="text-3xl font-bold text-brand-pink-dark mt-2">{formatPrice(totalMonthly)}</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow mb-8">
                <h3 className="font-heading text-2xl text-brand-teal-medium mb-4">Vendas Mensais em {selectedYear}</h3>
                <div className="flex justify-around items-end h-64 border-l border-b border-gray-200 pt-4 px-2">
                    {chartData.map((data, index) => (
                        <div key={index} className="flex flex-col items-center w-full h-full justify-end">
                            <div className="group relative w-1/2 flex items-end" style={{ height: '100%'}}>
                                <div className="absolute bottom-full mb-2 w-max px-2 py-1 bg-gray-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap -translate-x-1/2 left-1/2">
                                    {formatPrice(data.total)}
                                </div>
                                <div className="bg-brand-teal-light hover:bg-brand-teal-medium transition-colors w-full rounded-t" style={{ height: `${data.height}%` }}></div>
                            </div>
                            <span className="text-xs font-semibold mt-2">{monthNamesShort[index]}</span>
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-heading text-2xl text-brand-teal-medium mb-4">Detalhes de {monthNames[selectedMonth]} / {selectedYear}</h3>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left table-auto">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="p-3 font-semibold text-sm text-gray-600">Datas</th>
                                <th className="p-3 font-semibold text-sm text-gray-600">Cliente</th>
                                <th className="p-3 font-semibold text-sm text-gray-600">Descrição</th>
                                <th className="p-3 font-semibold text-sm text-gray-600 text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {monthlySales.length > 0 ? (
                                monthlySales.map(sale => (
                                    <tr key={sale.id} className="border-b hover:bg-gray-50">
                                        <td className="p-3 text-sm whitespace-nowrap">
                                            <p><span className="font-semibold">Pedido:</span> {formatDate(sale.orderDate)}</p>
                                            <p><span className="font-semibold">Entrega:</span> {formatDate(sale.deliveryDate)}</p>
                                        </td>
                                        <td className="p-3 text-sm">
                                            <p className="font-semibold">{sale.customerName || 'N/A'}</p>
                                        </td>
                                        <td className="p-3 text-sm max-w-xs whitespace-pre-wrap">{sale.description}</td>
                                        <td className="p-3 text-sm font-semibold text-right whitespace-nowrap">{formatPrice(sale.total)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="text-center text-gray-500 py-8">Nenhuma venda registrada para este período.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
             </div>
        </div>
    );
};