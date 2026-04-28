// ============================================================
// SafeStay — AI Triage Engine (Gemini 1.5 Flash)
// Classifies crisis, extracts facts, generates calm message
// ============================================================

import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import type { AITriageResult, CrisisType, StaffRole } from '../../shared/types';
import { isValidCrisisType, isValidStaffRole, isValidSeverity } from '../../shared/utils';

// Safe fallback when Gemini fails or returns invalid JSON
const FALLBACK_TRIAGE: AITriageResult = {
  crisisType: 'unknown',
  severity: 3,
  keyFacts: ['Guest triggered emergency via SOS button'],
  suggestedStaffRole: 'manager',
  calmMessage: 'Help is on the way. Please stay where you are and keep this app open.',
  staffBrief: 'Guest triggered SOS. Classification failed — please assess on arrival.',
  language: 'en',
};

const TRIAGE_SYSTEM_PROMPT = `You are an emergency crisis classifier for a hotel safety system.

Analyze the guest's emergency input and return ONLY valid JSON with this exact structure:
{
  "crisisType": "medical | fire | security | harassment | maintenance | unknown",
  "severity": <integer 1-5>,
  "keyFacts": ["<fact1>", "<fact2>", ...],
  "suggestedStaffRole": "nurse | security | manager | maintenance | supervisor",
  "calmMessage": "<reassuring message in guest's language, max 2 sentences>",
  "staffBrief": "<operational summary in English, max 3 sentences>",
  "language": "<ISO 639-1 language code>"
}

Severity scale:
1 = Minor inconvenience
2 = Moderate issue requiring attention
3 = Serious situation requiring prompt response
4 = Critical emergency
5 = Life-threatening — immediate response

Role mapping:
- medical/health → nurse
- fire/smoke/explosion → security + manager (use security)
- theft/assault/threat → security
- harassment → manager
- plumbing/electrical/broken → maintenance
- unknown/unclear → manager

Rules:
- Output ONLY the JSON object. No markdown, no explanation.
- calmMessage must be reassuring, action-oriented, and in the guest's language
- staffBrief must be in English, direct and factual
- keyFacts should be short bullet-style strings
- If severity is 5, staffBrief must begin with "LIFE-THREATENING:"`;

export class TriageEngine {
  private model: GenerativeModel;

  constructor(apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async classifyIncident(
    guestInput: string,
    roomNumber: string,
    floorNumber: string,
    detectedLanguage?: string
  ): Promise<AITriageResult> {
    const userPrompt = `Guest emergency report:
"${guestInput}"

Context:
- Room: ${roomNumber}
- Floor: ${floorNumber}
${detectedLanguage ? `- Detected language: ${detectedLanguage}` : ''}

Classify this emergency now.`;

    try {
      const result = await this.model.generateContent({
        contents: [
          {
            role: 'user',
            parts: [
              { text: TRIAGE_SYSTEM_PROMPT },
              { text: userPrompt },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 512,
        },
      });

      const rawText = result.response.text().trim();
      return this.parseAndValidate(rawText);
    } catch (error) {
      console.error('[TriageEngine] Gemini call failed:', error);
      return FALLBACK_TRIAGE;
    }
  }

  private parseAndValidate(rawText: string): AITriageResult {
    try {
      // Strip any markdown code blocks if present
      const cleaned = rawText
        .replace(/```json\n?/gi, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsed = JSON.parse(cleaned);

      // Validate required fields
      const crisisType: CrisisType = isValidCrisisType(parsed.crisisType)
        ? parsed.crisisType
        : 'unknown';

      const severity = isValidSeverity(Number(parsed.severity))
        ? (Number(parsed.severity) as AITriageResult['severity'])
        : 3;

      const suggestedStaffRole: StaffRole = isValidStaffRole(parsed.suggestedStaffRole)
        ? parsed.suggestedStaffRole
        : 'manager';

      const keyFacts = Array.isArray(parsed.keyFacts)
        ? parsed.keyFacts.filter((f: unknown) => typeof f === 'string').slice(0, 8)
        : ['Emergency triggered by guest'];

      const calmMessage =
        typeof parsed.calmMessage === 'string' && parsed.calmMessage.length > 0
          ? parsed.calmMessage
          : FALLBACK_TRIAGE.calmMessage;

      const staffBrief =
        typeof parsed.staffBrief === 'string' && parsed.staffBrief.length > 0
          ? parsed.staffBrief
          : FALLBACK_TRIAGE.staffBrief;

      const language =
        typeof parsed.language === 'string' && parsed.language.length === 2
          ? parsed.language
          : 'en';

      return {
        crisisType,
        severity,
        keyFacts,
        suggestedStaffRole,
        calmMessage: severity === 5
          ? `${calmMessage} Help is arriving immediately.`
          : calmMessage,
        staffBrief: severity === 5 && !staffBrief.startsWith('LIFE-THREATENING')
          ? `LIFE-THREATENING: ${staffBrief}`
          : staffBrief,
        language,
      };
    } catch (err) {
      console.error('[TriageEngine] JSON parse failed:', err);
      return FALLBACK_TRIAGE;
    }
  }
}
