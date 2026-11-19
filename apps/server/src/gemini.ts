// Thin wrapper over @google/genai (Agent Platform / Vertex AI, global endpoint): streamed JSON generation with
// first-token callbacks, image generation, speech synthesis, and token/cost accounting per call.
import { GoogleGenAI, Modality, type Part } from '@google/genai';
import { OAuth2Client } from 'google-auth-library';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { config, type ModelKey, type Thinking } from './config.js';
import { pcmToWav } from './wav.js';
import { recordSpend } from './spend.js';

const execFileP = promisify(execFile);

let cached: Promise<{ ai: GoogleGenAI; liveAi: GoogleGenAI; keyAi: GoogleGenAI | null }> | null = null;
let gcloudToken: { token: string; at: number } | null = null;

export async function gcloudAuthClient() {
  // Local development only: Workspace ADC can require re-auth; the gcloud CLI token always works.
  const client = new OAuth2Client();
  // gcloud hands back its cached token until shortly before it expires, so asking every few minutes is cheap and
  // means a token is never used past its hour
  const refresh = async () => {
    if (!gcloudToken || Date.now() - gcloudToken.at > 4 * 60 * 1000) {
      const { stdout } = await execFileP('gcloud', ['auth', 'print-access-token']);
      gcloudToken = { token: stdout.trim(), at: Date.now() };
    }
    client.setCredentials({ access_token: gcloudToken.token });
  };
  await refresh();
  setInterval(() => refresh().catch(() => {}), 4 * 60 * 1000).unref();
  return client;
}

export function clients(): Promise<{ ai: GoogleGenAI; liveAi: GoogleGenAI; keyAi: GoogleGenAI | null }> {
  // the promise is kept, not the result, so calls that arrive together share one set of clients
  cached ??= (async () => {
    const googleAuthOptions = config.useGcloudToken ? ({ authClient: await gcloudAuthClient() } as any) : undefined;
    return {
      ai: new GoogleGenAI({ vertexai: true, project: config.project, location: config.location, googleAuthOptions }),
      liveAi: new GoogleGenAI({ vertexai: true, project: config.project, location: config.liveLocation, googleAuthOptions }),
      // the Gemini Developer API, for the few models that our Vertex project cannot call (see config.apiKeyModels)
      keyAi: config.apiKey ? new GoogleGenAI({ apiKey: config.apiKey }) : null,
    };
  })();
  return cached;
}

/** The client that can call this model: Vertex for almost everything, the API key for the models listed in config. */
export async function clientFor(modelId: string): Promise<GoogleGenAI> {
  const c = await clients();
  if (config.apiKeyModels.includes(modelId)) {
    if (!c.keyAi) throw new Error(`${modelId} needs GEMINI_API_KEY (it is not on Vertex for this project): not found`);
    return c.keyAi;
  }
  return c.ai;
}

export type { Thinking };
const isGemini4 = (modelId: string) => modelId.startsWith('gemini-4-');
/** Each family accepts different thinking levels (a wrong one is a 400): the Gemini 4 models and 3.8 Flash have no
 *  MINIMAL, and only Hydrogen has XHIGH. Ask for what you want; this gives the nearest level the model accepts. */
export function thinkingFor(modelId: string, level: Thinking): string {
  let l = level;
  if (l === 'minimal' && (isGemini4(modelId) || modelId === 'gemini-3.8-flash' || modelId.includes('-pro'))) l = 'low';
  if (l === 'xhigh' && modelId !== 'gemini-4-hydrogen') l = 'high';
  return l.toUpperCase();
}

/** Thinking is paid for out of the same limit as the answer (maxOutputTokens): a model that runs out while it thinks
 *  answers with half a JSON, or nothing. A caller's `maxTokens` says how long the ANSWER may be; this is the room added
 *  on top for the thinking of a Gemini 4 model at each level (the older models keep the limit they were tuned with). */
export function thinkingRoom(modelId: string, level: Thinking): number {
  if (!isGemini4(modelId)) return 0;
  const l = thinkingFor(modelId, level);
  return l === 'LOW' ? 2000 : l === 'MEDIUM' ? 6000 : l === 'HIGH' ? 16000 : 32000;
}

/** `label` names the call (the stage that asked); `ttfbMs` is the time to the first streamed piece of the answer. */
export type Usage = { label?: string; model: string; inTokens: number; outTokens: number; thoughtTokens: number; images?: number; costUsd: number; ms: number; ttfbMs?: number };

export function costOf(model: string, inTokens: number, outTokens: number): number {
  const p = config.prices[model];
  if (!p) return 0;
  return (inTokens * p.in + outTokens * p.out) / 1e6;
}

export function imagePart(bytes: Buffer, mime = 'image/jpeg'): Part {
  return { inlineData: { data: bytes.toString('base64'), mimeType: mime } };
}
/** A whole PDF as one part (Gemini reads the pages as images and text). */
export function pdfPart(bytes: Buffer): Part {
  return { inlineData: { data: bytes.toString('base64'), mimeType: 'application/pdf' } };
}

/** Extract the first JSON object from model text (tolerates code fences and trailing prose). */
export function extractJson(text: string): any {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('no JSON object in model output');
  const raw = cleaned.slice(start, end + 1);
  try { return JSON.parse(raw); }
  catch (e) {
    // repair the usual slips before giving up: raw line breaks inside strings, trailing commas, smart quotes as delimiters
    let fixed = '';
    let inStr = false, esc = false;
    for (const ch of raw) {
      if (inStr) { if (esc) { fixed += ch; esc = false; } else if (ch === '\\') { fixed += ch; esc = true; } else if (ch === '"') { fixed += ch; inStr = false; } else if (ch === '\n') fixed += '\\n'; else if (ch === '\r') continue; else if (ch === '\t') fixed += '\\t'; else fixed += ch; }
      else if (ch === '"') { fixed += ch; inStr = true; } else fixed += ch;
    }
    fixed = fixed.replace(/,\s*([}\]])/g, '$1');
    try { return JSON.parse(fixed); } catch { throw e; }
  }
}

export type GenJsonOptions = {
  model: ModelKey;
  system: string;
  parts: Part[];
  schema?: object;
  maxTokens?: number;
  thinking?: Thinking;
  mediaResolution?: 'low' | 'medium' | 'high';
  temperature?: number;
  onText?: (soFar: string) => void;
  label?: string;
};

export type GenJsonResult<T = any> = { json: T; text: string; usage: Usage };

/** Streamed structured generation. Falls back to the model's fallback id on a model-not-found / quota error.
 *  The thinking level is the call's, else the step's in config, else 'minimal'. */
/** How long to wait before asking a busy model again (it answered 429 or 503). The site asks once more at once, so a
 *  reader is not kept waiting; a patient run (LB_PATIENCE over 1) asks four more times over about 45 seconds. */
const BUSY_WAITS_MS = (Number(process.env.LB_PATIENCE) || 1) > 1 ? [1500, 5000, 12000, 25000] : [325];

export async function generateJson<T = any>(opts: GenJsonOptions): Promise<GenJsonResult<T>> {
  const m = config.models[opts.model];
  const level: Thinking = opts.thinking ?? m.thinking ?? 'minimal';
  const run = async (modelId: string) => {
    const ai = await clientFor(modelId);
    const t0 = Date.now();
    let ttfb: number | undefined;
    let text = '';
    let usage: any = null;
    let finish = '';
    const stream = await ai.models.generateContentStream({
      model: modelId,
      contents: [{ role: 'user', parts: opts.parts }],
      config: {
        systemInstruction: opts.system,
        responseMimeType: 'application/json',
        ...(opts.schema ? { responseSchema: opts.schema } : {}),
        maxOutputTokens: (opts.maxTokens ?? 2000) + thinkingRoom(modelId, level),
        // the Gemini 4 models ignore sampling settings (their guide says to leave them out)
        ...(isGemini4(modelId) ? {} : { temperature: opts.temperature ?? 0.4 }),
        thinkingConfig: { thinkingLevel: thinkingFor(modelId, level) } as any,
        ...(opts.mediaResolution ? { mediaResolution: `MEDIA_RESOLUTION_${opts.mediaResolution.toUpperCase()}` as any } : {}),
      },
    });
    for await (const chunk of stream) {
      const piece = chunk.text ?? '';
      if (piece) { if (ttfb === undefined) ttfb = Date.now() - t0; text += piece; opts.onText?.(text); }
      if (chunk.usageMetadata) usage = chunk.usageMetadata;
      const fr = chunk.candidates?.[0]?.finishReason; if (fr) finish = String(fr);
    }
    const inTokens = usage?.promptTokenCount ?? 0, outTokens = usage?.candidatesTokenCount ?? 0, thoughtTokens = usage?.thoughtsTokenCount ?? 0;
    const u: Usage = { label: opts.label ?? opts.model, model: modelId, inTokens, outTokens, thoughtTokens, costUsd: costOf(modelId, inTokens, outTokens + thoughtTokens), ms: Date.now() - t0, ttfbMs: ttfb };
    recordSpend({ purpose: opts.label ?? opts.model, model: modelId, inTokens, outTokens: outTokens + thoughtTokens, usd: u.costUsd });
    let json: T;
    try { json = extractJson(text) as T; }
    catch (e: any) {
      // say why the JSON is broken when the model simply ran out of room (callers retry on "JSON" in the message)
      if (finish === 'MAX_TOKENS') throw new Error(`no complete JSON in model output: the answer was cut at the token limit (${outTokens} answer + ${thoughtTokens} thinking tokens)`);
      // RECITATION: the Developer API (the API key: Carbon) stops an answer that copies long printed text, such as a
      // book's sentences (measured 2026-11-19 on the story planner); SAFETY and the like also leave half an answer
      if (finish && finish !== 'STOP') throw new Error(`no complete JSON in model output: the model stopped with ${finish}`);
      throw e;
    }
    return { json, text, usage: u };
  };
  // Dynamic shared quota can answer 429 under platform load: retry once quickly with jitter, then switch model.
  // A run that makes lessons ahead of time (LB_PATIENCE set: nobody is waiting) waits and asks the same model again,
  // several times, before it switches: a lesson that is kept for every reader should come from the model we chose.
  for (let attempt = 0; ; attempt++) {
    try { return await run(m.id); }
    catch (e: any) {
      const msg = String(e?.message || e);
      const transient = /429|RESOURCE_EXHAUSTED|503|UNAVAILABLE/i.test(msg);
      if (transient && attempt < BUSY_WAITS_MS.length) {
        const wait = BUSY_WAITS_MS[attempt]! * (0.75 + Math.random() * 0.5);
        console.warn(`[gemini] ${opts.label ?? opts.model}: ${m.id} 429; retrying ${BUSY_WAITS_MS.length === 1 ? 'once' : `in ${Math.round(wait / 1000)} s (${attempt + 1} of ${BUSY_WAITS_MS.length})`}`);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      if ((transient || /not found|unsupported|404/i.test(msg)) && m.fallback !== m.id) {
        console.warn(`[gemini] ${opts.label ?? opts.model}: ${m.id} failed (${msg.slice(0, 120)}); switching to ${m.fallback}`);
        return run(m.fallback);
      }
      throw e;
    }
  }
}

export type ImageResult = { bytes: Buffer; mime: string; usage: Usage };

/** Generate one image. `refs` are reference images for character consistency (only honoured by imageRef models). */
export async function generateImage(opts: { prompt: string; model?: ModelKey; aspect?: string; refs?: Buffer[]; noFallback?: boolean }): Promise<ImageResult> {
  const { ai } = await clients();
  const key = opts.model ?? (opts.refs?.length ? 'imageRef' : 'image');
  const m = config.models[key];
  const run = async (modelId: string) => {
    const t0 = Date.now();
    const parts: Part[] = [...(opts.refs ?? []).map((b) => imagePart(b, 'image/png')), { text: opts.prompt }];
    const res = await ai.models.generateContent({
      model: modelId,
      contents: [{ role: 'user', parts }],
      config: { responseModalities: [Modality.IMAGE], imageConfig: { aspectRatio: opts.aspect ?? '1:1' } } as any,
    });
    const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part?.inlineData?.data) { const c = res.candidates?.[0]; const said = c?.content?.parts?.map((p) => p.text).filter(Boolean).join(' ').slice(0, 160); throw new Error(`no image in response (${c?.finishReason ?? (res as any).promptFeedback?.blockReason ?? 'unknown'}${said ? `: ${said}` : ''})`); }
    const u = res.usageMetadata;
    const inTokens = u?.promptTokenCount ?? 0, outTokens = u?.candidatesTokenCount ?? 0;
    recordSpend({ purpose: 'image', model: modelId, inTokens, outTokens, usd: costOf(modelId, inTokens, outTokens) });
    return { bytes: Buffer.from(part.inlineData.data, 'base64'), mime: part.inlineData.mimeType ?? 'image/png',
      usage: { label: 'image', model: modelId, inTokens, outTokens, thoughtTokens: 0, images: 1, costUsd: costOf(modelId, inTokens, outTokens), ms: Date.now() - t0 } };
  };
  try { return await run(m.id); } catch (e: any) { if (m.fallback !== m.id && !opts.noFallback) { console.warn(`[gemini] image: ${m.id} failed (${String(e?.message).slice(0, 120)}); retrying with ${m.fallback}`); return run(m.fallback); } throw e; }
}

export type TtsResult = { wav: Buffer; durationMs: number; usage: Usage };

/** Synthesize speech (streamed PCM 24 kHz mono → WAV). `style` is a natural-language delivery instruction. */
export async function synthesize(opts: { text: string; voice?: string; style?: string; lang?: string; model?: ModelKey }): Promise<TtsResult> {
  const { ai } = await clients();
  const m = config.models[opts.model ?? 'tts'];
  const run = async (modelId: string) => {
    const t0 = Date.now();
    let ttfb: number | undefined;
    const chunks: Buffer[] = [];
    let usage: any = null;
    // Measured 2026-10-10: both 3.8 TTS models read a leading style directive aloud, so the text is sent verbatim.
    const prompt = opts.text.trim();
    const stream = await ai.models.generateContentStream({
      model: modelId,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: { responseModalities: [Modality.AUDIO], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: opts.voice ?? 'Kore' } } } } as any,
    });
    for await (const chunk of stream) {
      for (const p of chunk.candidates?.[0]?.content?.parts ?? []) {
        if (p.inlineData?.data) { if (ttfb === undefined) ttfb = Date.now() - t0; chunks.push(Buffer.from(p.inlineData.data, 'base64')); }
      }
      if (chunk.usageMetadata) usage = chunk.usageMetadata;
    }
    const pcm = Buffer.concat(chunks);
    if (!pcm.length) throw new Error('no audio in response');
    const inTokens = usage?.promptTokenCount ?? 0, outTokens = usage?.candidatesTokenCount ?? 0;
    recordSpend({ purpose: 'tts', model: modelId, inTokens, outTokens, usd: costOf(modelId, inTokens, outTokens) });
    return { wav: pcmToWav(pcm, 24000, 1), durationMs: Math.round((pcm.length / 2 / 24000) * 1000),
      usage: { label: 'tts', model: modelId, inTokens, outTokens, thoughtTokens: 0, costUsd: costOf(modelId, inTokens, outTokens), ms: Date.now() - t0, ttfbMs: ttfb } };
  };
  try { return await run(m.id); } catch (e: any) { if (m.fallback !== m.id) { console.warn(`[gemini] tts: ${m.id} failed (${String(e?.message).slice(0, 120)}); retrying with ${m.fallback}`); return run(m.fallback); } throw e; }
}
