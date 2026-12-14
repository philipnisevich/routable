import type { SttAdapter } from "./types.ts";
import { groqWhisper } from "./providers/groq-whisper.ts";
import { microsoftMaiTranscribe25 } from "./providers/microsoft-mai-transcribe-2-5.ts";
import { assemblyaiUniversal2 } from "./providers/assemblyai-universal-2.ts";
import { inworldInworldStt1 } from "./providers/inworld-inworld-stt-1.ts";
import { elevenlabsScribeV2 } from "./providers/elevenlabs-scribe-v2.ts";

/**
 * Every adapter the router can call, by catalog id.
 * A new provider is routable only when it is here AND in catalog.json.
 */
export const adapters: Record<string, SttAdapter> = {
  "groq/whisper-large-v3-turbo": groqWhisper("whisper-large-v3-turbo"),
  "assemblyai/universal-2": assemblyaiUniversal2,
  "microsoft/mai-transcribe-2.5": microsoftMaiTranscribe25,
  "inworld/inworld-stt-1": inworldInworldStt1,
  "elevenlabs/scribe-v2": elevenlabsScribeV2,
};
