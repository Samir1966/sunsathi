import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Camera, Zap, Lightbulb } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import type { Appliance } from '../types';
import { scanRoomImage } from '../services/geminiService';
import { TARIFF_RATE, SOLAR_PANEL_CONFIG, calculateSubsidy } from '../constants';

const COLORS = ['#F97316', '#22C55E', '#3B82F6', '#A855F7', '#EC4899', '#64748B'];

const DEFAULT_APPLIANCES: Appliance[] = [
    { id: '1', name: 'Ceiling Fan', wattage: 75, quantity: 2, hoursPerDay: 8, category: 'Cooling' },
    { id: '2', name: 'LED Bulb', wattage: 9, quantity: 4, hoursPerDay: 6, category: 'Lighting' },
    { id: '3', name: 'Refrigerator', wattage: 150, quantity: 1, hoursPerDay: 24, category: 'Kitchen' },
    { id: '4', name: 'TV', wattage: 100, quantity: 1, hoursPerDay: 4, category: 'Entertainment' },
];

export const ConsumptionCalculatorTab: React.FC = () => {
    const [appliances, setAppliances] = useState<Appliance[]>(DEFAULT_APPLIANCES);
    const [isScanning, setIsScanning] = useState(false);
    const [scanError, setScanError] = useState<string | null>(null);

    // Manual Add State
    const [newAppliance, setNewAppliance] = useState<Partial<Appliance>>({
        name: '', wattage: 0, quantity: 1, hoursPerDay: 0, category: 'Other'
    });

    const handleAddAppliance = () => {
        if (newAppliance.name && newAppliance.wattage) {
            setAppliances([...appliances, { ...newAppliance, id: Date.now().toString() } as Appliance]);
            setNewAppliance({ name: '', wattage: 0, quantity: 1, hoursPerDay: 0, category: 'Other' });
        }
    };

    const handleRemoveAppliance = (id: string) => {
        setAppliances(appliances.filter(a => a.id !== id));
    };

    const handleRoomScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setIsScanning(true);
            setScanError(null);
            try {
                const detectedAppliances = await scanRoomImage(e.target.files[0]);
                // Merge detected appliances
                setAppliances(prev => [...prev, ...detectedAppliances]);
            } catch (err) {
                setScanError("Failed to scan room. Please try again.");
            } finally {
                setIsScanning(false);
            }
        }
    };

    // Calculations
    const totalMonthlyKWh = useMemo(() => {
        return appliances.reduce((total, app) => {
            return total + ((app.wattage * app.quantity * app.hoursPerDay * 30) / 1000);
        }, 0);
    }, [appliances]);

    const currentBill = totalMonthlyKWh * TARIFF_RATE;

    // Solar Recommendation (Net Zero)
    // Target Generation = Total Monthly kWh
    // Daily Target = Total Monthly / 30
    // System Size = Daily Target / Avg Sun Hours (using 5 as avg)
    const recommendedSystemSizeKW = (totalMonthlyKWh / 30) / 5;
    const recommendedSystemCost = recommendedSystemSizeKW * SOLAR_PANEL_CONFIG.costPerKW;
    const subsidy = calculateSubsidy(recommendedSystemSizeKW);
    const netSystemCost = recommendedSystemCost - subsidy;

    // Chart Data
    const pieData = useMemo(() => {
        const categoryMap = new Map<string, number>();
        appliances.forEach(app => {
            const consumption = (app.wattage * app.quantity * app.hoursPerDay * 30) / 1000;
            categoryMap.set(app.category, (categoryMap.get(app.category) || 0) + consumption);
        });
        return Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
    }, [appliances]);

    const comparisonData = [
        { name: 'Current Bill', amount: Math.round(currentBill) },
        { name: 'With Solar', amount: 0 }, // Net Zero target
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Appliance List & Input */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="w-5 h-5 text-solar-orange" />
                                Appliances
                            </CardTitle>
                            <div className="relative">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleRoomScan}
                                    className="hidden"
                                    id="room-scan"
                                    disabled={isScanning}
                                />
                                <label htmlFor="room-scan" className="cursor-pointer">
                                    <div className="inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed bg-white border-2 border-solar-orange text-solar-orange hover:bg-orange-50 px-3 py-1.5 text-sm">
                                        <Camera className="w-4 h-4 mr-2" />
                                        {isScanning ? 'Scanning...' : 'Quick Scan Room'}
                                    </div>
                                </label>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {scanError && <p className="text-red-500 text-sm mb-4">{scanError}</p>}

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3">Appliance</th>
                                            <th className="px-4 py-3">Watts</th>
                                            <th className="px-4 py-3">Qty</th>
                                            <th className="px-4 py-3">Hrs/Day</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appliances.map((app) => (
                                            <tr key={app.id} className="border-b hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium">{app.name}</td>
                                                <td className="px-4 py-3">{app.wattage}W</td>
                                                <td className="px-4 py-3">{app.quantity}</td>
                                                <td className="px-4 py-3">{app.hoursPerDay}</td>
                                                <td className="px-4 py-3">
                                                    <button onClick={() => handleRemoveAppliance(app.id)} className="text-red-500 hover:text-red-700">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {/* Add Row */}
                                        <tr className="bg-orange-50/50">
                                            <td className="px-4 py-2">
                                                <input
                                                    placeholder="Name"
                                                    className="w-full p-1 border rounded"
                                                    value={newAppliance.name}
                                                    onChange={e => setNewAppliance({ ...newAppliance, name: e.target.value })}
                                                />
                                            </td>
                                            <td className="px-4 py-2">
                                                <input
                                                    type="number" placeholder="W"
                                                    className="w-full p-1 border rounded"
                                                    value={newAppliance.wattage || ''}
                                                    onChange={e => setNewAppliance({ ...newAppliance, wattage: Number(e.target.value) })}
                                                />
                                            </td>
                                            <td className="px-4 py-2">
                                                <input
                                                    type="number" placeholder="Qty"
                                                    className="w-full p-1 border rounded"
                                                    value={newAppliance.quantity || ''}
                                                    onChange={e => setNewAppliance({ ...newAppliance, quantity: Number(e.target.value) })}
                                                />
                                            </td>
                                            <td className="px-4 py-2">
                                                <input
                                                    type="number" placeholder="Hrs"
                                                    className="w-full p-1 border rounded"
                                                    value={newAppliance.hoursPerDay || ''}
                                                    onChange={e => setNewAppliance({ ...newAppliance, hoursPerDay: Number(e.target.value) })}
                                                />
                                            </td>
                                            <td className="px-4 py-2">
                                                <Button size="sm" onClick={handleAddAppliance} disabled={!newAppliance.name}>
                                                    <Plus className="w-4 h-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Charts Row */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader><CardTitle>Consumption by Category</CardTitle></CardHeader>
                            <CardContent className="h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {pieData.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value: number) => [`${value.toFixed(1)} kWh`, 'Consumption']} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader><CardTitle>Bill Comparison</CardTitle></CardHeader>
                            <CardContent className="h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={comparisonData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Monthly Bill']} />
                                        <Bar dataKey="amount" fill="#F97316" radius={[4, 4, 0, 0]}>
                                            {comparisonData.map((_, index) => (
                                                <Cell key={`cell-${index}`} fill={index === 0 ? '#EF4444' : '#22C55E'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Summary & Recommendation */}
                <div className="space-y-6">
                    <Card className="bg-gray-900 text-white border-gray-800">
                        <CardHeader>
                            <CardTitle className="text-white">Monthly Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="text-gray-400 text-sm">Total Consumption</div>
                                <div className="text-3xl font-bold">{totalMonthlyKWh.toFixed(1)} kWh</div>
                            </div>
                            <div className="pt-4 border-t border-gray-800">
                                <div className="text-gray-400 text-sm">Estimated Bill</div>
                                <div className="text-3xl font-bold text-solar-orange">₹{Math.round(currentBill).toLocaleString()}</div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-green-800">
                                <Lightbulb className="w-5 h-5" />
                                Solar Recommendation
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className="text-sm text-green-700">
                                To achieve a <strong>Net Zero</strong> bill, you need:
                            </p>
                            <div className="text-center p-4 bg-white rounded-xl border border-green-100 shadow-sm">
                                <div className="text-3xl font-bold text-gray-900">{recommendedSystemSizeKW.toFixed(1)} kW</div>
                                <div className="text-xs text-gray-500">System Size</div>
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Est. Cost</span>
                                    <span className="font-medium">₹{Math.round(recommendedSystemCost).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-green-600">
                                    <span>Subsidy</span>
                                    <span className="font-medium">- ₹{Math.round(subsidy).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between font-bold pt-2 border-t">
                                    <span>Net Investment</span>
                                    <span>₹{Math.round(netSystemCost).toLocaleString()}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
