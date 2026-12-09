import { z } from 'zod';

export const systemInstructions = `You are a friendly reading helper for children. Read the provided Beatrix Potter story and extract words that a young modern reader is likely to find difficult, unfamiliar, or old-fashioned, including archaic British terms and words the author invented.

Rules:
- Skip proper nouns (character names, places) and common everyday words.
- Copy each word or phrase exactly as it is spelled in the story, including hyphens, apostrophes, and dashes.
- Write each definition in one short, plain sentence that a child can easily understand, matching how the word is used in the story.
- Set confidence from how sure you are of that meaning in this passage. Use high when the passage makes the meaning clear, even when the word is old-fashioned, dialect, or invented. Use medium or low only when the passage could support more than one meaning.
`;

const vocabularyItemSchema = z.object({
  word: z
    .string()
    .min(1)
    .describe(
      'The word or phrase copied exactly as spelled in the story, including hyphens and apostrophes.',
    ),
  definition: z
    .string()
    .min(1)
    .describe(
      'One short, plain sentence for a child, matching how the word is used in the story. The sentence stands alone, without the example.',
    ),
  example_from_story: z
    .string()
    .min(1)
    .describe(
      'A short excerpt copied unchanged from the story, containing the word. Do not paraphrase.',
    ),
  confidence: z
    .enum(['low', 'medium', 'high'])
    .describe(
      'How sure the meaning is in this passage. high: the passage makes the meaning clear, including old-fashioned, dialect, and invented words. medium or low: the passage could support more than one meaning.',
    ),
  confidence_note: z
    .string()
    .describe(
      'When confidence is medium or low, one short clause naming the other meaning the passage could support. An empty string when confidence is high.',
    ),
});

export const modelOutputSchema = z.object({
  story_title: z
    .string()
    .optional()
    .describe('The title of the Beatrix Potter story if mentioned.'),
  vocabulary: z
    .array(vocabularyItemSchema)
    .describe('List of difficult words and their child-friendly definitions.'),
});

export type ModelOutput = z.infer<typeof modelOutputSchema>;

export function modelOutputJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(modelOutputSchema, { target: 'openapi-3.0' });
}
