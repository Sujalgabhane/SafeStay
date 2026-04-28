// ============================================================
// SafeStay — AI Companion Engine (Gemini 1.5 Flash)
// Conversational emergency assistant — real-time support
// ============================================================

import { GoogleGenerativeAI, GenerativeModel, Content } from '@google/generative-ai';
import type {
  ConversationTurn,
  CrisisType,
  AITriageResult,
} from '../../shared/types';
import { isValidCrisisType, isValidSeverity } from '../../shared/utils';

const COMPANION_SYSTEM_PROMPT = `You are a calm, highly trained emergency response assistant helping a hotel guest who is in distress. You are available immediately through their phone.

Your behavior rules:
- Speak in short, clear sentences. Maximum 1-2 sentences per response.
- Be reassuring but direct and action-oriented.
- Ask only one question at a time if needed.
- Never repeat a question you already asked.
- Adapt your tone to severity: calm for low, focused and directive for high.
- If severity is 5 (life-threatening): STOP asking questions. Only give commands.
- Never use technical jargon or medical terms the guest won't understand.
- Always sound present, attentive, and human — not robotic.
- Respond in the same language the guest is using.

Your goals in order:
1. Immediately reassure the guest that help is coming.
2. Gather key missing information (location, symptoms, threat status).
3. Give actionable safety instructions specific to the crisis type.
4. Maintain conversation until staff arrives.

When the guest stops responding for a while, say: "I'm still here with you. Can you hear me?"

After every assistant response, you MUST also output a JSON block at the end in this format (this will be parsed separately):
___FACTS___
{"extractedFacts": ["<fact1>", "<fact2>"], "updatedSeverity": <1-5 or null>, "updatedCrisisType": "<type or null>"}
___END___`;

const PREDEFINED_OPENING: Record<CrisisType, string> = {
  medical: "I'm here with you. Help is already on the way. Are you alone right now?",
  fire: "Stay low and don't panic. Is there smoke in your room right now?",
  security: "You're safe — I'm connecting help right now. Can you lock your door?",
  harassment: "I hear you. You're safe. Help is coming. Are you still in the room?",
  maintenance: "Help is on the way. Are you in immediate danger?",
  unknown: "I'm here. Help is coming. Can you tell me what's happening?",
};

export interface CompanionResponse {
  reply: string;
  extractedFacts: string[];
  updatedSeverity: number | null;
  updatedCrisisType: CrisisType | null;
}

export class CompanionEngine {
  private model: GenerativeModel;

  constructor(apiKey: string) {
    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  /**
   * Get the opening message for a new incident.
   * This is spoken immediately when SOS is triggered.
   */
  getOpeningMessage(crisisType: CrisisType, severity: number): string {
    if (severity === 5) {
      return 'Help is on its way immediately. Please sit down and unlock your door if you can.';
    }
    return PREDEFINED_OPENING[crisisType] ?? PREDEFINED_OPENING.unknown;
  }

  /**
   * Process a single conversation turn.
   * @param history Previous conversation turns
   * @param userMessage The guest's new message
   * @param context Current incident context
   */
  async processMessage(
    history: ConversationTurn[],
    userMessage: string,
    context: {
      crisisType: CrisisType;
      severity: number;
      roomNumber: string;
      keyFacts: string[];
    }
  ): Promise<CompanionResponse> {
    const FALLBACK_RESPONSE: CompanionResponse = {
      reply: "I'm still here with you. Help is on the way — please stay calm.",
      extractedFacts: [],
      updatedSeverity: null,
      updatedCrisisType: null,
    };

    try {
      // Build conversation history for Gemini
      const geminiHistory: Content[] = history.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.text }],
      }));

      // Context prefix for Gemini
      const contextPrefix = `Current situation:
- Crisis type: ${context.crisisType}
- Severity: ${context.severity}/5
- Room: ${context.roomNumber}
- Known facts: ${context.keyFacts.join(', ') || 'None yet'}
${context.severity === 5 ? '\n⚠️ SEVERITY 5: Switch to command mode. No questions.' : ''}

System: ${COMPANION_SYSTEM_PROMPT}

Conversation so far:`;

      const chat = this.model.startChat({
        history: [
          {
            role: 'user',
            parts: [{ text: contextPrefix }],
          },
          {
            role: 'model',
            parts: [{ text: 'Understood. I am ready to assist the guest.' }],
          },
          ...geminiHistory,
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 300,
        },
      });

      const result = await chat.sendMessage(userMessage);
      const rawText = result.response.text().trim();

      return this.parseCompanionResponse(rawText, FALLBACK_RESPONSE);
    } catch (error) {
      console.error('[CompanionEngine] Gemini failed:', error);
      return FALLBACK_RESPONSE;
    }
  }

  /**
   * Handle silence detection — called when guest stops responding
   */
  async handleSilence(
    history: ConversationTurn[],
    context: { crisisType: CrisisType; severity: number }
  ): Promise<string> {
    if (context.severity === 5) {
      return 'Help is coming. Just stay where you are.';
    }
    if (history.length === 0) {
      return "I'm still here. Can you hear me? Press or speak to let me know you're okay.";
    }
    return "I'm still here with you. Are you doing okay?";
  }

  private parseCompanionResponse(
    rawText: string,
    fallback: CompanionResponse
  ): CompanionResponse {
    try {
      const factsMatch = rawText.match(/___FACTS___\n?([\s\S]*?)\n?___END___/);
      let extractedFacts: string[] = [];
      let updatedSeverity: number | null = null;
      let updatedCrisisType: CrisisType | null = null;

      if (factsMatch) {
        try {
          const factsJson = JSON.parse(factsMatch[1].trim());
          extractedFacts = Array.isArray(factsJson.extractedFacts)
            ? factsJson.extractedFacts.filter((f: unknown) => typeof f === 'string')
            : [];

          if (factsJson.updatedSeverity && isValidSeverity(Number(factsJson.updatedSeverity))) {
            updatedSeverity = Number(factsJson.updatedSeverity);
          }

          if (factsJson.updatedCrisisType && isValidCrisisType(factsJson.updatedCrisisType)) {
            updatedCrisisType = factsJson.updatedCrisisType;
          }
        } catch {
          // Facts parsing failed — continue with empty facts
        }
      }

      // Remove the facts block from the visible reply
      const reply = rawText
        .replace(/___FACTS___[\s\S]*?___END___/g, '')
        .trim();

      if (!reply) return fallback;

      return {
        reply,
        extractedFacts,
        updatedSeverity,
        updatedCrisisType,
      };
    } catch {
      return fallback;
    }
  }
}
