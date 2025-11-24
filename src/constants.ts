import type { Region } from './types';

export const TARIFF_RATE = 8; // ₹8 per Unit (kWh)

export const SUN_HOURS: Record<Region, number> = {
    'North': 5.5,
    'South': 5.0,
    'East': 4.5,
    'West': 6.0,
    'Central': 5.8,
    'NorthEast': 4.0,
};

export const SOLAR_PANEL_CONFIG = {
    wattage: 400, // W
    areaSqM: 2, // sq meters
    costPerKW: 50000, // ₹
};

export const SUBSIDY_RULES = {
    upto2KW: 30000, // ₹ per kW
    additionalUpto3KW: 18000, // ₹ per kW
    maxSubsidy: 78000, // ₹
};

export const calculateSubsidy = (systemSizeKW: number): number => {
    if (systemSizeKW <= 0) return 0;

    let subsidy = 0;

    if (systemSizeKW <= 2) {
        subsidy = systemSizeKW * SUBSIDY_RULES.upto2KW;
    } else if (systemSizeKW <= 3) {
        subsidy = (2 * SUBSIDY_RULES.upto2KW) + ((systemSizeKW - 2) * SUBSIDY_RULES.additionalUpto3KW);
    } else {
        subsidy = SUBSIDY_RULES.maxSubsidy;
    }

    return subsidy;
};
