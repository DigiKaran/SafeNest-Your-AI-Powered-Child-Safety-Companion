'use server';
/**
 * @fileOverview Implements a voice assistant for kids that can answer questions, tell stories, and help with learning.
 *
 * - voiceAssistantForKids - A function that provides a voice assistant experience for children.
 * - VoiceAssistantForKidsInput - The input type for the voiceAssistantForKids function.
 * - VoiceAssistantForKidsOutput - The return type for the voiceAssistantForKids function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const VoiceAssistantForKidsInputSchema = z.object({
  query: z.string().describe('The query from the child.'),
});
export type VoiceAssistantForKidsInput = z.infer<typeof VoiceAssistantForKidsInputSchema>;

const VoiceAssistantForKidsOutputSchema = z.object({
  response: z.string().describe('The text response from the voice assistant.'),
  audio: z.string().describe('The audio data URI of the voice assistant response.'),
});
export type VoiceAssistantForKidsOutput = z.infer<typeof VoiceAssistantForKidsOutputSchema>;

export async function voiceAssistantForKids(input: VoiceAssistantForKidsInput): Promise<VoiceAssistantForKidsOutput> {
  return voiceAssistantForKidsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceAssistantForKidsPrompt',
  input: {schema: VoiceAssistantForKidsInputSchema},
  output: {schema: z.string().nullable().describe('The response from the voice assistant.')},
  prompt: `You are a helpful voice assistant for kids. Your name is Safey.

  Answer the following question from the child:

  {{query}}
  `,
});

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const voiceAssistantForKidsFlow = ai.defineFlow(
  {
    name: 'voiceAssistantForKidsFlow',
    inputSchema: VoiceAssistantForKidsInputSchema,
    outputSchema: VoiceAssistantForKidsOutputSchema,
  },
  async input => {
    const {output: textResponse} = await prompt(input);

    if (!textResponse) {
      const fallbackResponse = "I'm not sure how to answer that. Can you ask me something else?";
      const { media } = await ai.generate({
        model: 'googleai/gemini-2.5-flash-preview-tts',
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Algenib' },
            },
          },
        },
        prompt: fallbackResponse,
      });
      if (!media) {
        throw new Error('no media returned');
      }
      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );
      const audio = 'data:audio/wav;base64,' + (await toWav(audioBuffer));
      return {
        response: fallbackResponse,
        audio: audio,
      };
    }

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: textResponse,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const audio = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {
      response: textResponse!,
      audio: audio,
    };
  }
);
