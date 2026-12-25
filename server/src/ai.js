import { GoogleGenAI } from '@google/genai';
import { config } from './config.js';
import { HttpError } from './http.js';
import { promptFor } from './scenes.js';

const client = config.gemini && new GoogleGenAI({ apiKey: config.gemini.key });
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ai = {
  enabled: Boolean(client),

  // Takes a JPEG and gives back { data, type } for the finished illustration.
  async restyle(photo, month) {
    let result;
    try {
      result = await client.interactions.create({
        model: config.gemini.model,
        store: false, // ask Google not to keep the request
        input: [
          { type: 'text', text: promptFor(month) },
          { type: 'image', mime_type: 'image/jpeg', data: photo.toString('base64') },
        ],
        response_format: { type: 'image', aspect_ratio: '4:3', image_size: '1K', mime_type: 'image/jpeg' },
      });
    } catch (err) {
      console.error(`AI picture failed (${err.status ?? 'no status'}): ${err.message}`);
      if (err.status === 401 || err.status === 403 || /api.?key/i.test(err.message)) {
        throw new HttpError(503, 'The AI key is not working. The site owner needs to check it.');
      }
      if (err.status === 429) throw new HttpError(503, 'The AI is busy or out of credit. Try again in a few minutes.');
      if (err.status === 400) throw new HttpError(422, 'The AI could not use this photo. Try a different one for this month.');
      throw new HttpError(502, 'The AI did not answer. Try this month again.');
    }
    const image = result.output_image;
    if (!image?.data || !IMAGE_TYPES.includes(image.mime_type || 'image/jpeg')) {
      throw new HttpError(422, 'The AI did not make a picture from this photo. Try a different one for this month.');
    }
    return { data: Buffer.from(image.data, 'base64'), type: image.mime_type || 'image/jpeg' };
  },
};
