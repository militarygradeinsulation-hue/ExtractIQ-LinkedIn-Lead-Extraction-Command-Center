import { LeadRecord, Preset } from '../types';

export const DEFAULT_INDUSTRIES = [
  'Transportation',
  'Logistics',
  'Supply Chain',
  'Freight',
  'Warehousing',
  '3PL',
  'Distribution',
  'Intermodal',
  'Cold Chain'
];

export const INITIAL_PRESETS: Preset[] = [
  {
    id: 'preset-1',
    name: 'US Freight & Logistics Managers',
    jobTitles: 'Transportation Manager, Logistics Manager, VP Transportation',
    industries: 'Transportation, Logistics, Freight, Supply Chain, 3PL',
    geo: 'United States',
    batchSize: 25,
    alertThreshold: 75,
    icpFocus: 'Mid-sized freight shippers, 3PL logistics, and dedicated carriage fleets expanding regional operations'
  },
  {
    id: 'preset-2',
    name: 'Cold Chain & Refrigerated Hubs',
    jobTitles: 'Cold Chain Logistics Manager, Reefer Fleet Director, Perishables Logistics Manager',
    industries: 'Cold Chain, Warehousing, Distribution, Logistics',
    geo: 'Midwest & Southeast USA',
    batchSize: 20,
    alertThreshold: 50,
    icpFocus: 'Refrigerated logistics carriers, cold storage warehousing operators, and temperature-controlled freight fleets'
  },
  {
    id: 'preset-3',
    name: '3PL Intermodal Leaders',
    jobTitles: 'Director of Intermodal, 3PL Operations Manager, Drayage Transportation Head',
    industries: '3PL, Intermodal, Freight, Logistics',
    geo: 'North America',
    batchSize: 30,
    alertThreshold: 100,
    icpFocus: 'Rail intermodal terminals, port drayage logistics providers, and cross-dock distribution hubs'
  },
  {
    id: 'preset-4',
    name: 'Atlanta & Dallas Freight Corridors',
    jobTitles: 'Regional Transportation Manager, Logistics Hub Director',
    industries: 'Transportation, Logistics, Supply Chain',
    geo: 'Atlanta GA, Dallas TX',
    batchSize: 25,
    alertThreshold: 60,
    icpFocus: 'High-density Southeast and South-Central freight logistics corridors and terminal hubs'
  }
];

// Completely clean empty initial leads - no fake demo data
export const INITIAL_LEADS: LeadRecord[] = [];
