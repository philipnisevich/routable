import { gateway } from "@ai-sdk/gateway";
import { transcribe } from "ai";
import type { SttAdapter, TranscribeInput, TranscribeResult } from "../types.ts";

/**
 * Microsoft MAI-Transcribe-2.5, reached through Vercel AI Gateway.
 * Billing: $0.00002778 per audio second ($0.0016668 / minute).
 */
const PRICE_PER_SECOND = 0.00002778;

/** Duration from the FLAC STREAMINFO block (20-bit sample rate, 36-bit total samples), or 0. */
function flacDurationSeconds(a: Uint8Array): number {
  if (a.length < 26 || a[0] !== 0x66 || a[1] !== 0x4c || a[2] !== 0x61 || a[3] !== 0x43) return 0;
  const sampleRate = (a[18] << 12) | (a[19] << 4) | (a[20] >> 4);
  const totalSamples = (a[21] & 0x0f) * 2 ** 32 + ((a[22] << 24) >>> 0) + (a[23] << 16) + (a[24] << 8) + a[25];
  return sampleRate > 0 ? totalSamples / sampleRate : 0;
}

export const microsoftMaiTranscribe25: SttAdapter = {
  id: "microsoft/mai-transcribe-2.5",
  async transcribe({ audio }: TranscribeInput): Promise<TranscribeResult> {
    const t0 = performance.now();
    const r = await transcribe({ model: gateway.transcriptionModel("microsoft/mai-transcribe-2.5"), audio });
    const latencyMs = Math.round(performance.now() - t0);
    const durationSeconds = r.durationInSeconds || flacDurationSeconds(audio);
    return {
      text: r.text.trim(),
      durationSeconds,
      costUsd: durationSeconds * PRICE_PER_SECOND,
      latencyMs,
    };
  },
};
