import { useState } from 'react';
import { Header } from './components/Header';
import { SolarPotentialTab } from './components/SolarPotentialTab';
import { ConsumptionCalculatorTab } from './components/ConsumptionCalculatorTab';
import { VideoAuditTab } from './components/VideoAuditTab';

function App() {
  const [activeTab, setActiveTab] = useState<'solar' | 'calculator' | 'audit'>('solar');

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'solar' && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Unlock Your Roof's Potential</h2>
              <p className="text-gray-600 mt-2">
                Upload a photo of your roof to instantly calculate solar potential, subsidy eligibility, and savings.
              </p>
            </div>
            <SolarPotentialTab />
          </div>
        )}

        {activeTab === 'calculator' && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Smart Consumption Calculator</h2>
              <p className="text-gray-600 mt-2">
                Track your energy usage and see how much you can save. Use AI to scan your room for appliances.
              </p>
            </div>
            <ConsumptionCalculatorTab />
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Video Efficiency Audit</h2>
              <p className="text-gray-600 mt-2">
                Upload a video tour of your home. Our AI will identify inefficient appliances and suggest upgrades ("Negawatts").
              </p>
            </div>
            <VideoAuditTab />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
