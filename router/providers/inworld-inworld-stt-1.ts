import { gateway } from "@ai-sdk/gateway";
import { transcribe } from "ai";
import type { SttAdapter, TranscribeInput, TranscribeResult } from "../types.ts";

/**
 * Inworld STT-1, reached through Vercel AI Gateway.
 * Billing: per audio second ($0.0000416666/sec = $0.0025/min).
 */
const PRICE_PER_SECOND = 0.0000416666;

/** Duration from a FLAC STREAMINFO header (sample rate + total samples), or 0 if not FLAC. */
function flacDurationSeconds(audio: Uint8Array): number {
  if (audio.length < 26 || String.fromCharCode(...audio.subarray(0, 4)) !== "fLaC") return 0;
  // STREAMINFO data starts at byte 8; sample rate is 20 bits at offset 18, total samples 36 bits at offset 21.
  const sampleRate = (audio[18] << 12) | (audio[19] << 4) | (audio[20] >> 4);
  const totalSamples =
    (audio[21] & 0x0f) * 2 ** 32 + ((audio[22] << 24) >>> 0) + (audio[23] << 16) + (audio[24] << 8) + audio[25];
  return sampleRate > 0 ? totalSamples / sampleRate : 0;
}

export const inworldInworldStt1: SttAdapter = {
  id: "inworld/inworld-stt-1",
  async transcribe({ audio }: TranscribeInput): Promise<TranscribeResult> {
    const t0 = performance.now();
    const r = await transcribe({ model: gateway.transcriptionModel("inworld/inworld-stt-1"), audio });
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
