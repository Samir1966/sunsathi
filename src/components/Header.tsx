import React from 'react';
import { Sun, Zap, Video, Menu } from 'lucide-react';
import { Button } from './ui/Button';

interface HeaderProps {
    activeTab: 'solar' | 'calculator' | 'audit';
    onTabChange: (tab: 'solar' | 'calculator' | 'audit') => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
    return (
        <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="bg-gradient-to-br from-solar-orange to-orange-600 p-2 rounded-lg shadow-sm">
                            <Sun className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Sun-Sathi</h1>
                            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Solar & Energy AI</p>
                        </div>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex space-x-1">
                        <Button
                            variant={activeTab === 'solar' ? 'primary' : 'ghost'}
                            onClick={() => onTabChange('solar')}
                            className="gap-2"
                        >
                            <Sun className="w-4 h-4" />
                            Solar Potential
                        </Button>
                        <Button
                            variant={activeTab === 'calculator' ? 'primary' : 'ghost'}
                            onClick={() => onTabChange('calculator')}
                            className="gap-2"
                        >
                            <Zap className="w-4 h-4" />
                            Money Saver
                        </Button>
                        <Button
                            variant={activeTab === 'audit' ? 'primary' : 'ghost'}
                            onClick={() => onTabChange('audit')}
                            className="gap-2"
                        >
                            <Video className="w-4 h-4" />
                            Video Audit
                        </Button>
                    </nav>

                    {/* Mobile Menu Button (Placeholder for now) */}
                    <div className="md:hidden">
                        <Button variant="ghost" size="sm">
                            <Menu className="w-6 h-6" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Mobile Tab Bar (Bottom) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2 flex justify-around z-50 pb-safe">
                <button
                    onClick={() => onTabChange('solar')}
                    className={`flex flex-col items-center p-2 rounded-lg ${activeTab === 'solar' ? 'text-solar-orange' : 'text-gray-500'}`}
                >
                    <Sun className="w-6 h-6" />
                    <span className="text-[10px] mt-1">Solar</span>
                </button>
                <button
                    onClick={() => onTabChange('calculator')}
                    className={`flex flex-col items-center p-2 rounded-lg ${activeTab === 'calculator' ? 'text-solar-orange' : 'text-gray-500'}`}
                >
                    <Zap className="w-6 h-6" />
                    <span className="text-[10px] mt-1">Saver</span>
                </button>
                <button
                    onClick={() => onTabChange('audit')}
                    className={`flex flex-col items-center p-2 rounded-lg ${activeTab === 'audit' ? 'text-solar-orange' : 'text-gray-500'}`}
                >
                    <Video className="w-6 h-6" />
                    <span className="text-[10px] mt-1">Audit</span>
                </button>
            </div>
        </header>
    );
};
