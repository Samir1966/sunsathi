import React, { useState } from 'react';
import { Upload, Sun, IndianRupee, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import type { Region, SolarAnalysisResult } from '../types';
import { SUN_HOURS, TARIFF_RATE, SOLAR_PANEL_CONFIG, calculateSubsidy } from '../constants';
import { analyzeRoofImage } from '../services/geminiService';

const Regions: Region[] = ['North', 'South', 'East', 'West', 'Central', 'NorthEast'];

export const SolarPotentialTab: React.FC = () => {
    const [selectedRegion, setSelectedRegion] = useState<Region>('North');
    const [image, setImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<SolarAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const handleAnalyze = async () => {
        if (!image) return;
        setIsAnalyzing(true);
        setError(null);
        try {
            const data = await analyzeRoofImage(image);
            setResult(data);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Failed to analyze image. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Calculations
    const usableArea = result?.usableRoofAreaSqM || 0;
    const maxPanels = Math.floor(usableArea / SOLAR_PANEL_CONFIG.areaSqM);
    const systemSizeKW = maxPanels * (SOLAR_PANEL_CONFIG.wattage / 1000);
    const dailyGeneration = systemSizeKW * SUN_HOURS[selectedRegion];
    const yearlyGeneration = dailyGeneration * 365;

    const yearlySavings = yearlyGeneration * TARIFF_RATE;

    const grossCost = systemSizeKW * SOLAR_PANEL_CONFIG.costPerKW;
    const subsidy = calculateSubsidy(systemSizeKW);
    const netCost = grossCost - subsidy;
    const roiYears = yearlySavings > 0 ? netCost / yearlySavings : 0;

    // Chart Data
    const chartData = Array.from({ length: 25 }, (_, i) => ({
        year: `Year ${i + 1}`,
        savings: Math.round(yearlySavings * (i + 1)),
        cost: Math.round(netCost),
    }));

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid md:grid-cols-2 gap-8">
                {/* Input Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sun className="w-5 h-5 text-solar-orange" />
                            Input Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Select Region</label>
                            <select
                                value={selectedRegion}
                                onChange={(e) => setSelectedRegion(e.target.value as Region)}
                                className="w-full rounded-xl border-gray-300 shadow-sm focus:border-solar-orange focus:ring-solar-orange p-3 border"
                            >
                                {Regions.map(r => <option key={r} value={r}>{r} India</option>)}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                                Avg Sun Hours: {SUN_HOURS[selectedRegion]} hrs/day
                            </p>
                        </div>

                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-solar-orange transition-colors">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                                id="roof-upload"
                            />
                            <label htmlFor="roof-upload" className="cursor-pointer flex flex-col items-center gap-2">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="Roof" className="h-48 w-full object-cover rounded-lg" />
                                ) : (
                                    <>
                                        <div className="bg-orange-50 p-4 rounded-full">
                                            <Upload className="w-8 h-8 text-solar-orange" />
                                        </div>
                                        <span className="text-gray-600 font-medium">Upload Roof Photo</span>
                                        <span className="text-xs text-gray-400">Supports JPG, PNG</span>
                                    </>
                                )}
                            </label>
                        </div>

                        <Button
                            onClick={handleAnalyze}
                            disabled={!image}
                            isLoading={isAnalyzing}
                            className="w-full"
                        >
                            {isAnalyzing ? 'Analyzing Roof...' : 'Analyze Solar Potential'}
                        </Button>

                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    </CardContent>
                </Card>

                {/* Results Section */}
                {result && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-100">
                                <CardContent className="p-4">
                                    <div className="text-sm text-gray-500 mb-1">System Size</div>
                                    <div className="text-2xl font-bold text-gray-900">{systemSizeKW.toFixed(1)} kW</div>
                                    <div className="text-xs text-orange-600 mt-1">{maxPanels} Panels</div>
                                </CardContent>
                            </Card>
                            <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
                                <CardContent className="p-4">
                                    <div className="text-sm text-gray-500 mb-1">Yearly Savings</div>
                                    <div className="text-2xl font-bold text-eco-green">₹{yearlySavings.toLocaleString()}</div>
                                    <div className="text-xs text-green-600 mt-1">ROI in {roiYears.toFixed(1)} Years</div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Financial Breakdown</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-gray-600">Gross Cost</span>
                                    <span className="font-medium">₹{grossCost.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-50 text-green-600">
                                    <span className="flex items-center gap-1"><IndianRupee className="w-4 h-4" /> Subsidy (PM Surya Ghar)</span>
                                    <span className="font-bold">- ₹{subsidy.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 text-lg font-bold">
                                    <span>Net Cost</span>
                                    <span>₹{netCost.toLocaleString()}</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardContent className="p-4 bg-blue-50 text-blue-800 rounded-xl text-sm flex gap-3">
                                <Info className="w-5 h-5 flex-shrink-0" />
                                <p>{result.reasoning}</p>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>

            {result && (
                <Card>
                    <CardHeader>
                        <CardTitle>Cumulative Savings (25 Years)</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="year" hide />
                                <YAxis />
                                <Tooltip
                                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Savings']}
                                    labelFormatter={(label) => label}
                                />
                                <Legend />
                                <Bar dataKey="savings" fill="#22C55E" name="Cumulative Savings" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
