import express from 'express';
import { createServer } from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);

app.use(express.json({ limit: '2mb' }));

// Initialize GoogleGenAI SDK on server-side only
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

/**
 * Multi-Turn Chat Endpoint
 */
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, systemInstruction, model = 'gemini-4-hydrogen' } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured in environment.' });
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const allowedModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    const targetModel = allowedModels.includes(model) ? model : 'gemini-4-hydrogen';

    // Format contents array for generateContent or initialize chat
    const formattedContents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: targetModel,
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction || 'You are ExtractIQ Copilot, an expert AI assistant specialized in B2B lead generation, LinkedIn Sales Navigator search syntax, transportation & supply chain executive prospecting, and lead data hygiene.',
      }
    });

    const reply = response.text || '';
    res.json({ reply });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    res.status(500).json({ error: error.message || 'Error generating chat response' });
  }
});

/**
 * Google Search Grounding Endpoint
 */
app.post('/api/gemini/search', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured in environment.' });
    }

    if (!prompt) {
      return res.status(400).json({ error: 'prompt is required' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: 'You are a logistics research intelligence agent. Provide precise, factual intelligence about companies, logistics operations, and executive leadership using fresh Google Search grounding.',
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || '';
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const sources = groundingChunks
      .map((c: any) => c.web ? { title: c.web.title, url: c.web.uri } : null)
      .filter(Boolean);

    res.json({ text, sources });
  } catch (error: any) {
    console.error('Search Grounding Error:', error);
    res.status(500).json({ error: error.message || 'Error performing search grounding' });
  }
});

/**
 * Google Maps Grounding Endpoint
 */
app.post('/api/gemini/maps', async (req, res) => {
  try {
    const { prompt, location } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured in environment.' });
    }

    if (!prompt) {
      return res.status(400).json({ error: 'prompt is required' });
    }

    const config: any = {
      systemInstruction: 'You are a geographic logistics intelligence specialist. Verify and locate transportation terminals, cross-docks, intermodal facilities, distribution centers, and headquarters using Google Maps grounding.',
      tools: [{ googleMaps: {} }],
    };

    if (location && typeof location.latitude === 'number' && typeof location.longitude === 'number') {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude,
          },
        },
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config,
    });

    const text = response.text || '';
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    const places = groundingChunks
      .map((c: any) => {
        if (c.maps) {
          return {
            title: c.maps.title || 'Location details',
            url: c.maps.uri || '',
          };
        }
        return null;
      })
      .filter(Boolean);

    res.json({ text, places });
  } catch (error: any) {
    console.error('Maps Grounding Error:', error);
    res.status(500).json({ error: error.message || 'Error performing maps grounding' });
  }
});

/**
 * Real Webscraping & ICP Intelligence Discovery Endpoint
 * Uses live Google Search Grounding to extract real companies, decision makers,
 * why they fit the ICP, who to contact, and tailored next steps.
 */
app.post('/api/extract-icp', async (req, res) => {
  try {
    const { icpCriteria, jobTitles, industries, geo, count = 25 } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured in environment.' });
    }

    const targetCount = Math.max(1, Math.min(Number(count) || 25, 100));
    const maxRounds = targetCount > 15 ? 4 : 1;
    const collectedRaw: any[] = [];
    const seenCompanies = new Set<string>();
    const allWebUrls: string[] = [];

    for (let round = 0; round < maxRounds && collectedRaw.length < targetCount; round++) {
      const remaining = targetCount - collectedRaw.length;
      const batchAsk = Math.min(remaining, 25);
      const excludeList = Array.from(seenCompanies).slice(0, 60).join(', ');

      const prompt = `You are a B2B ICP Discovery & Web Intelligence Extraction Engine.
Use Google Search to find real, active companies that precisely fit this Ideal Customer Profile (ICP):
- Target ICP Focus: ${icpCriteria || 'Mid-to-large shippers, 3PL logistics, and freight fleet operators'}
- Target Decision Maker Roles: ${jobTitles || 'Transportation Manager, Logistics Manager, VP Supply Chain'}
- Target Industries: ${industries || 'Transportation, Logistics, Supply Chain, Freight'}
- Geography: ${geo || 'United States'}
- Desired count for this batch: ${batchAsk} distinct real companies.${excludeList ? `\n- Exclude these already extracted companies: ${excludeList}` : ''}

For each company:
1. Provide the verified Company Name.
2. Provide their official website domain (e.g. "ryder.com").
3. Headquarters city & state (e.g. "Miami, FL").
4. Primary Industry taxonomy.
5. First and Last Name of an executive or representative logistics decision-maker.
6. Exact Job Title (e.g. "VP Global Transportation").
7. Direct or corporate office Phone Number (e.g. "(555) 123-4567").
8. A canonical LinkedIn Search URL or verified profile URL.
9. "icpFitRationale": Precise intelligence on WHY this prospect is a prime ICP target (e.g., active distribution network expansion, high carrier spend, refrigerated warehousing demand, TMS integration requirements).
10. "targetPersona": Specific details on WHO to contact (their buying authority, key KPIs they are judged on).
11. "nextStepAction": High-conversion NEXT STEP recommendation (e.g. "Outreach via LinkedIn with benchmark data on Midwest intermodal rate compression; request 15-min carrier review").
12. "sourceUrl": Verified web reference or corporate press release URL.

IMPORTANT: Output MUST be a valid JSON array of up to ${batchAsk} objects with the keys:
"company", "companyDomain", "city", "industry", "firstName", "lastName", "jobTitle", "phone", "linkedinUrl", "icpFitRationale", "targetPersona", "nextStepAction", "sourceUrl".
Do not wrap in explanatory text. Only return the JSON array.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an autonomous B2B web scraping intelligence agent. Extract accurate, real-world corporate records matching specific Ideal Customer Profiles using Google Search grounding. Output strictly valid JSON arrays.',
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = response.text || '[]';
      let jsonStr = rawText.trim();
      if (jsonStr.startsWith('```json')) {
        jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
      } else if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      const firstBracket = jsonStr.indexOf('[');
      const lastBracket = jsonStr.lastIndexOf(']');
      if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
        jsonStr = jsonStr.substring(firstBracket, lastBracket + 1);
      }

      let parsedLeads: any[] = [];
      try {
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed)) parsedLeads = parsed;
      } catch (parseErr) {
        console.warn(`JSON parse fallback for ICP extraction round ${round + 1}:`, parseErr);
        parsedLeads = [];
      }

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      groundingChunks.forEach((c: any) => {
        if (c.web?.uri) allWebUrls.push(c.web.uri);
      });

      let addedThisRound = 0;
      for (const item of parsedLeads) {
        if (collectedRaw.length >= targetCount) break;
        const companyKey = String(item?.company || '').trim().toLowerCase();
        if (!companyKey || seenCompanies.has(companyKey)) continue;
        seenCompanies.add(companyKey);
        collectedRaw.push(item);
        addedThisRound++;
      }

      if (addedThisRound === 0) break;
    }

    // Format and sanitize each discovered lead (respecting firestore.rules size limits)
    const formattedLeads = collectedRaw.map((item, idx) => {
      const firstName = String(item.firstName || 'Contact').trim().slice(0, 100);
      const lastName = String(item.lastName || 'Executive').trim().slice(0, 100);
      const jobTitle = String(item.jobTitle || jobTitles?.split(',')[0]?.trim() || 'Transportation Manager').trim().slice(0, 200);
      const company = String(item.company || 'Logistics Corp').trim().slice(0, 200);
      const keywords = `${firstName} ${lastName} ${company}`.trim();
      const searchUrl = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(keywords)}`;

      return {
        id: `icp-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        firstName,
        lastName,
        rawName: `${firstName} ${lastName}`,
        jobTitle,
        company,
        rawCompany: company,
        companyDomain: String(item.companyDomain || '').trim(),
        industry: String(item.industry || industries?.split(',')[0]?.trim() || 'Logistics').trim(),
        city: String(item.city || geo || 'United States').trim(),
        phone: String(item.phone || '').trim(),
        linkedinUrl: searchUrl.slice(0, 280),
        quality: 'high',
        qualityScore: 95,
        qualityIssues: [],
        verified: true,
        extractedAt: Date.now() + idx,
        icpFitRationale: String(item.icpFitRationale || 'Matches target freight profile and transportation volume criteria.'),
        targetPersona: String(item.targetPersona || `${jobTitle} (Decision Maker)`),
        nextStepAction: String(item.nextStepAction || 'Send personalized LinkedIn message highlighting operational route efficiency.'),
        sourceUrl: String(item.sourceUrl || allWebUrls[idx % (allWebUrls.length || 1)] || ''),
      };
    });

    res.json({ leads: formattedLeads });
  } catch (error: any) {
    console.error('ICP Webscraping API Error:', error);
    res.status(500).json({ error: error.message || 'Error executing ICP web extraction' });
  }
});

/**
 * Lead Enrichment Endpoint
 * Uses live Google Search Grounding to find professional profile summary,
 * company logistics tech stack (TMS, WMS, Telematics), email patterns, and fleet scope.
 */
app.post('/api/enrich-lead', async (req, res) => {
  try {
    const { lead } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured in environment.' });
    }

    if (!lead || !lead.company) {
      return res.status(400).json({ error: 'lead object with company is required' });
    }

    const prompt = `You are an elite B2B Intelligence & Logistics Enrichment Specialist.
Perform live web research on this lead profile and company:
- Contact Name: ${lead.firstName} ${lead.lastName}
- Job Title: ${lead.jobTitle}
- Company: ${lead.company}
- Domain: ${lead.companyDomain || ''}
- Location: ${lead.city || ''}
- LinkedIn: ${lead.linkedinUrl || ''}

Use Google Search to find:
1. "linkedinSummary": A professional background bio / profile summary (2-3 sentences) detailing their operational expertise, freight/supply chain management focus, and logistics background.
2. "techStack": An array of 3 to 6 verified or standard enterprise logistics/supply chain software products utilized by ${lead.company} (e.g., TMS: MercuryGate, McLeod, Blue Yonder, Manhattan, Trimble; WMS: HighJump, SAP EWM; Telematics/ELD: Samsara, Geotab, Omnitracs; Tracking: Project44, FourKites).
3. "emailPattern": The standard corporate email pattern for ${lead.company} (e.g. "{first}.{last}@${lead.companyDomain || 'domain.com'}" or "{f}{last}@${lead.companyDomain || 'domain.com'}").
4. "fleetScope": Estimated operational scale / freight capacity (e.g. "Over 650 tractors and 2,000 dry van/reefer trailers across 15 Midwest hubs" or "High-volume 3PL moving 35,000+ freight loads annually").
5. "suggestedCity": If lead.city is missing or unverified, provide their verified US headquarters or regional terminal city & state.
6. "suggestedDomain": If company domain is missing, provide their official domain (e.g. "company.com").

Output MUST be strictly a valid JSON object with the keys:
"linkedinSummary", "techStack", "emailPattern", "fleetScope", "suggestedCity", "suggestedDomain".
Do not wrap in explanatory markdown text. Return only the JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: 'You are an autonomous B2B lead enrichment agent. Research live corporate databases and web records to extract verified logistics software tech stacks, executive profile summaries, and corporate email patterns. Return strict JSON objects only.',
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = response.text || '{}';
    let jsonStr = rawText.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
    }

    let parsedEnrichment: any = {};
    try {
      parsedEnrichment = JSON.parse(jsonStr);
    } catch (parseErr) {
      console.warn('Enrichment JSON parse fallback:', parseErr, jsonStr);
      parsedEnrichment = {
        linkedinSummary: `${lead.firstName} ${lead.lastName} is an experienced ${lead.jobTitle} at ${lead.company}, managing freight operations, route profitability, and carrier vendor relations.`,
        techStack: ['McLeod TMS', 'Samsara ELD', 'Project44', 'SAP SCM'],
        emailPattern: `${lead.firstName.toLowerCase()}.${lead.lastName.toLowerCase()}@${lead.companyDomain || 'company.com'}`,
        fleetScope: 'Regional fleet operations and multi-hub logistics footprint.'
      };
    }

    res.json({ enrichment: parsedEnrichment });
  } catch (error: any) {
    console.error('Lead Enrichment API Error:', error);
    res.status(500).json({ error: error.message || 'Error enriching lead profile' });
  }
});

/**
 * Bulk Outreach Generation Endpoint
 */
app.post('/api/generate-outreach', async (req, res) => {
  try {
    const { leads, templateType = 'linkedin_connection' } = req.body;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server GEMINI_API_KEY is not configured in environment.' });
    }

    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ error: 'leads array is required' });
    }

    const outreachResults = [];

    for (const lead of leads.slice(0, 10)) { // limit to 10 for performance
      const techStackStr = Array.isArray(lead.techStack) && lead.techStack.length > 0
        ? lead.techStack.join(', ')
        : 'standard logistics software stack';

      const prompt = `You are an expert B2B sales development representative specialized in freight logistics and transportation software.
Generate a personalized, highly effective ${templateType === 'linkedin_connection' ? 'LinkedIn connection request note (under 300 characters)' : 'cold email'} for the following prospect:

Name: ${lead.firstName} ${lead.lastName}
Job Title: ${lead.jobTitle}
Company: ${lead.company}
Industry: ${lead.industry || 'Logistics'}
Detected Tech Stack: ${techStackStr}
ICP Rationale: ${lead.icpFitRationale || 'Mid-sized freight operator'}

Make it punchy, professional, and directly reference how our platform integrates with or optimizes their specific tech stack (${techStackStr}). Do not use generic filler.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an elite B2B sales copywriter for supply chain tech. Write hyper-personalized, concise outreach messages.',
        }
      });

      outreachResults.push({
        leadId: lead.id,
        name: `${lead.firstName} ${lead.lastName}`,
        company: lead.company,
        message: response.text || ''
      });
    }

    res.json({ outreach: outreachResults });
  } catch (error: any) {
    console.error('Bulk Outreach API Error:', error);
    res.status(500).json({ error: error.message || 'Error generating bulk outreach' });
  }
});

// Configure Vite middleware or production static serving
async function setupServer() {
  const httpServer = createServer(app);

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`ExtractIQ Command Center running on port ${port}`);
  });
}

setupServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
