import { LeadRecord, QualityLevel } from '../types';

/**
 * Standardizes company names by cleaning corporate entity suffixes,
 * normalizing punctuation, and stripping repetitive trailing identifiers.
 */
export function standardizeCompany(name: string): string {
  if (!name) return '';
  return name
    .replace(/\s*(,?\s*(Inc\.?|LLC\.?|Ltd\.?|Corp\.?|Corporation|Co\.?|L\.?P\.?|Services|Worldwide|Group|Holdings|Logistics LLC|Logistics Inc))+\s*$/gi, '')
    .replace(/[,\.]$/, '')
    .trim();
}

/**
 * Enforces Title Case capitalization, properly keeping acronyms like VP, 3PL, etc.
 */
export function titleCase(str: string): string {
  if (!str) return '';
  const preservedAcronyms = ['VP', 'SVP', 'EVP', 'CEO', 'COO', '3PL', 'TMS', 'WMS', 'LTL', 'FTL'];
  return str
    .toLowerCase()
    .split(' ')
    .map(word => {
      const upper = word.toUpperCase();
      if (preservedAcronyms.includes(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

/**
 * Levenshtein Distance calculation for fuzzy matching.
 */
export function levenshteinDistance(a: string, b: string): number {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();
  const costs: number[] = [];

  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
}

/**
 * RapidFuzz Token Sort Ratio approximation (0 to 100).
 * Sorts tokens and computes similarity ratio.
 */
export function rapidFuzzSimilarity(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;
  if (str1.toLowerCase() === str2.toLowerCase()) return 100;

  const t1 = str1.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean).sort().join(' ');
  const t2 = str2.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean).sort().join(' ');

  const maxLen = Math.max(t1.length, t2.length);
  if (maxLen === 0) return 100;
  const dist = levenshteinDistance(t1, t2);
  const sim = ((maxLen - dist) / maxLen) * 100;
  return Math.round(Math.max(0, Math.min(100, sim)));
}

/**
 * Evaluates lead hygiene against strict Pydantic-like schemas.
 */
export function evaluateQuality(lead: {
  firstName?: string;
  lastName?: string;
  company?: string;
  jobTitle?: string;
  city?: string;
  industry?: string;
  linkedinUrl?: string;
}): { quality: QualityLevel; score: number; issues: string[] } {
  const issues: string[] = [];
  let score = 0;

  if (lead.firstName && lead.firstName.trim().length >= 2) {
    score += 15;
  } else {
    issues.push('Missing or invalid first name');
  }

  if (lead.lastName && lead.lastName.trim().length >= 2) {
    score += 15;
  } else {
    issues.push('Missing or invalid last name');
  }

  if (lead.company && lead.company.trim().length >= 2) {
    score += 20;
  } else {
    issues.push('Missing corporate entity');
  }

  if (lead.jobTitle && lead.jobTitle.trim().length >= 3) {
    score += 15;
  } else {
    issues.push('Ambiguous or missing job title');
  }

  if (lead.city && lead.city.trim().length >= 3) {
    score += 15;
  } else {
    issues.push('Geographic location unverified');
  }

  if (lead.industry && lead.industry.trim().length >= 2) {
    score += 10;
  } else {
    issues.push('Industry taxonomy undefined');
  }

  if (lead.linkedinUrl && lead.linkedinUrl.includes('linkedin.com/')) {
    score += 10;
  } else {
    issues.push('Unverified LinkedIn canonical URL');
  }

  let quality: QualityLevel = 'low';
  if (score >= 80) quality = 'high';
  else if (score >= 50) quality = 'medium';

  return { quality, score, issues };
}
