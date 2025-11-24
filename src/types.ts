export interface SolarAnalysisResult {
    usableRoofAreaSqM: number;
    reasoning: string;
    confidenceScore: number;
}

export interface Appliance {
    id: string;
    name: string;
    wattage: number;
    quantity: number;
    hoursPerDay: number;
    category: 'Cooling' | 'Heating' | 'Lighting' | 'Entertainment' | 'Kitchen' | 'Other';
}

export interface VideoAuditResult {
    appliances: {
        name: string;
        condition: 'Old/Inefficient' | 'Modern/Efficient';
        estimatedMoneyLost: number;
        recommendation: string;
    }[];
    efficiencyScore: number;
}

export type Region = 'North' | 'South' | 'East' | 'West' | 'Central' | 'NorthEast';

export interface SubsidyCalculation {
    systemSizeKW: number;
    subsidyAmount: number;
    netCost: number;
}
