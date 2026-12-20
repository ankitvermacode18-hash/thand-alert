import { ApiError, asyncHandler, ok } from '../utils/http.js';
import { cleanMultiline, validateAssistantPayload } from '../utils/validators.js';
import { generateSafetyAlert } from '../services/bedrock.js';
import { SAFETY_NOTICE } from '../services/safetyContent.js';
import { synthesizeSpeech } from '../services/polly.js';

export const generateAlert = asyncHandler(async (req, res) => {
  const { valid, errors, value } = validateAssistantPayload(req.body);
  if (!valid) throw new ApiError(400, 'Invalid assistant request.', errors);
  const alert = await generateSafetyAlert(value.language, value.topic);
  ok(res, { ...alert, safetyNotice: SAFETY_NOTICE[value.language] });
});

export const speakAlert = asyncHandler(async (req, res) => {
  const text = cleanMultiline(req.body?.text, 3000);
  const language = req.body?.language === 'en' ? 'en' : 'hi';
  if (text.length < 10) throw new ApiError(400, 'Alert text is required for speech synthesis.');
  const result = await synthesizeSpeech(text, language);
  ok(res, result);
});
