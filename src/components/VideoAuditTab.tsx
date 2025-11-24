import React, { useState } from 'react';
import { Video, AlertTriangle, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import type { VideoAuditResult } from '../types';
import { analyzeApplianceVideo } from '../services/geminiService';

export const VideoAuditTab: React.FC = () => {
    const [video, setVideo] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<VideoAuditResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setVideo(e.target.files[0]);
            setResult(null);
            setError(null);
        }
    };

    const handleAnalyze = async () => {
        if (!video) return;
        setIsAnalyzing(true);
        setError(null);
        try {
            const data = await analyzeApplianceVideo(video);
            setResult(data);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "Failed to analyze video. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Chart Data for "Negawatts"
    const chartData = result ? [
        { name: 'Current Wattage', watts: result.appliances.reduce((acc, app) => acc + (app.condition === 'Old/Inefficient' ? 100 : 0), 0) + 100 },
        { name: 'Efficient Wattage', watts: result.appliances.reduce((acc, app) => acc + (app.condition === 'Old/Inefficient' ? 30 : 0), 0) + 50 },
    ] : [];

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid md:grid-cols-2 gap-8">
                {/* Upload Section */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Video className="w-5 h-5 text-solar-orange" />
                            Video Audit
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-solar-orange transition-colors">
                            <input
                                type="file"
                                accept="video/*"
                                onChange={handleVideoUpload}
                                className="hidden"
                                id="video-upload"
                            />
                            <label htmlFor="video-upload" className="cursor-pointer flex flex-col items-center gap-3">
                                <div className="bg-orange-50 p-4 rounded-full">
                                    <Video className="w-8 h-8 text-solar-orange" />
                                </div>
                                <span className="text-gray-600 font-medium">
                                    {video ? video.name : "Upload Room Video"}
                                </span>
                                <span className="text-xs text-gray-400">MP4, WebM (Max 10MB recommended)</span>
                            </label>
                        </div>

                        <Button
                            onClick={handleAnalyze}
                            disabled={!video}
                            isLoading={isAnalyzing}
                            className="w-full"
                        >
                            {isAnalyzing ? 'Analyzing Appliances...' : 'Start "Negawatts" Audit'}
                        </Button>

                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    </CardContent>
                </Card>

                {/* Results Section */}
                {result && (
                    <div className="space-y-6">
                        {/* Efficiency Score */}
                        <Card className="overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
                                <div
                                    className="h-full bg-gradient-to-r from-red-500 to-green-500 transition-all duration-1000"
                                    style={{ width: `${result.efficiencyScore}%` }}
                                />
                            </div>
                            <CardContent className="pt-8 text-center">
                                <div className="text-sm text-gray-500 uppercase tracking-wide">Efficiency Score</div>
                                <div className="text-5xl font-black text-gray-900 mt-2">{result.efficiencyScore}</div>
                                <div className="text-sm text-gray-400 mt-1">out of 100</div>
                            </CardContent>
                        </Card>

                        {/* Energy Leaks List */}
                        <Card>
                            <CardHeader><CardTitle>Detected Appliances</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                {result.appliances.map((app, idx) => (
                                    <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                                        {app.condition === 'Old/Inefficient' ? (
                                            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                                        ) : (
                                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                        )}
                                        <div className="flex-1">
                                            <div className="flex justify-between">
                                                <span className="font-medium text-gray-900">{app.name}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${app.condition === 'Old/Inefficient' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {app.condition}
                                                </span>
                                            </div>
                                            {app.condition === 'Old/Inefficient' && (
                                                <div className="mt-1 text-sm text-gray-600">
                                                    <p className="text-red-600 text-xs font-medium mb-1">
                                                        Losing approx. ₹{app.estimatedMoneyLost}/month
                                                    </p>
                                                    <p className="text-xs">{app.recommendation}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Comparison Chart */}
                        <Card>
                            <CardHeader><CardTitle>Wattage Comparison</CardTitle></CardHeader>
                            <CardContent className="h-[250px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip formatter={(value: number) => [`${value}W`, 'Power']} />
                                        <Bar dataKey="watts" fill="#F97316" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
};
