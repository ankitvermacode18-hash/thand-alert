import { config } from '../config/index.js';

let clientPromise = null;
async function getClient() {
  if (!clientPromise) {
    clientPromise = (async () => {
      const { PollyClient } = await import('@aws-sdk/client-polly');
      return new PollyClient({ region: config.aws.region });
    })();
  }
  return clientPromise;
}

/**
 * Synthesize speech using Amazon Polly. If Polly is disabled, unconfigured or
 * errors, returns { available: false } so the frontend can fall back to the
 * browser's speech synthesis and label it honestly.
 */
export async function synthesizeSpeech(text, language = 'hi') {
  const clean = String(text || '').trim().slice(0, 2900);
  if (!clean) {
    return { available: false, engine: 'browser', reason: 'No text was provided for speech synthesis.' };
  }
  if (config.aws.mode === 'demo') {
    return {
      available: false,
      engine: 'browser',
      reason: 'AWS_MODE=demo — Amazon Polly is disabled, so the browser voice is used as a fallback.',
    };
  }
  try {
    const { SynthesizeSpeechCommand } = await import('@aws-sdk/client-polly');
    const client = await getClient();
    const isHi = language === 'hi';
    const voiceId = isHi ? config.aws.pollyHindiVoice : config.aws.pollyEnglishVoice;
    const command = new SynthesizeSpeechCommand({
      Engine: 'standard',
      LanguageCode: isHi ? 'hi-IN' : 'en-IN',
      VoiceId: voiceId,
      OutputFormat: 'mp3',
      Text: clean,
    });
    const response = await client.send(command, { abortSignal: AbortSignal.timeout(15000) });
    const bytes = await response.AudioStream.transformToByteArray();
    return {
      available: true,
      engine: 'Amazon Polly',
      voice: voiceId,
      language: isHi ? 'hi-IN' : 'en-IN',
      contentType: 'audio/mpeg',
      audioBase64: Buffer.from(bytes).toString('base64'),
    };
  } catch (err) {
    console.warn(`[polly] Speech synthesis failed, browser fallback will be used: ${err.name === 'TimeoutError' ? 'request timed out' : err.message}`);
    return {
      available: false,
      engine: 'browser',
      reason: 'Amazon Polly is unavailable right now — the browser voice will be used as a fallback.',
    };
  }
}
