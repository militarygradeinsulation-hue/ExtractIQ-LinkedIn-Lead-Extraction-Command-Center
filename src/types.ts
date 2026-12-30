export type QualityLevel = 'high' | 'medium' | 'low';
export type UserRole = 'admin' | 'analyst' | 'viewer';

export interface LeadRecord {
  id: string;
  firstName: string;
  lastName: string;
  rawName?: string;
  jobTitle: string;
  company: string;
  rawCompany?: string;
  industry: string;
  city: string;
  linkedinUrl: string;
  quality: QualityLevel;
  qualityScore: number; // 0 - 100
  qualityIssues: string[];
  rapidFuzzMatchScore?: number; // Similarity to closest duplicate (0-100)
  verified: boolean;
  extractedAt: number;
  // ICP & Web Intelligence
  icpFitRationale?: string;  // Why this prospect fits ICP (pain points, triggers)
  targetPersona?: string;    // Who to contact (exact persona & buying role)
  nextStepAction?: string;   // Recommended next outreach move
  sourceUrl?: string;        // Real web grounding URL
  companyDomain?: string;    // Company website domain
  phone?: string;            // Direct or corporate phone number
  // Enrichment Intelligence
  linkedinSummary?: string;  // Professional bio / background
  techStack?: string[];      // Verified logistics & supply chain tech stack
  emailPattern?: string;     // Corporate email syntax pattern
  fleetScope?: string;       // Fleet/freight operational footprint
  enrichedAt?: number;       // Timestamp when enrichment occurred
}

export interface Preset {
  id: string;
  name: string;
  jobTitles: string;
  industries: string;
  geo: string;
  batchSize: number;
  alertThreshold: number;
  icpFocus?: string;
}

export interface LineageEntry {
  id: string;
  timestamp: number;
  action: 'batch_start' | 'lead_extracted' | 'lead_deduplicated' | 'hygiene_cleansed' | 'export_generated' | 'alert_dispatched' | 'data_purged' | 'preset_saved' | 'webscrape_icp';
  params: Record<string, any>;
  leadId?: string;
  leadName?: string;
  operator: string;
  status: 'success' | 'warning' | 'info' | 'error';
  message: string;
}

export interface ExtractionParams {
  jobTitles: string;
  industries: string;
  geo: string;
  batchSize: number;
  alertThreshold: number;
  apiEndpoint: string;
  rateLimitDelayMs: number;
  fuzzyThreshold: number;
  standardizeEntities: boolean;
  enforceTitleCase: boolean;
  icpDescription?: string; // Target ICP criteria for webscraping discovery
}

export interface SystemHealth {
  celery: 'ok' | 'warn' | 'err';
  redis: 'ok' | 'warn' | 'err';
  sqlite: 'ok' | 'warn' | 'err';
  smtp: 'ok' | 'warn' | 'err';
  workerThreads: number;
  queueDepth: number;
  memoryUsageMb: number;
}
