#!/usr/bin/env node
// @ts-check

import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { GoogleGenAI } from '@google/genai';

import { compileBook } from '../packages/book-schema/src/content.ts';
import { loadBookDefinition } from '../packages/book-schema/src/compiler.ts';
import {
  GlossaryValidationError,
  glossaryWordKey,
  joinStoryText,
  parseGlossary,
  selectGlossaryEntries,
} from '../packages/book-schema/src/glossary.ts';
import {
  modelOutputJsonSchema,
  modelOutputSchema,
  systemInstructions,
} from '../packages/book-schema/src/glossary-request.ts';
import { listStories } from './catalog.mjs';

/**
 * @typedef {import('../packages/book-schema/src/glossary.ts').Glossary} Glossary
 * @typedef {import('../packages/book-schema/src/glossary.ts').GlossaryEntry} GlossaryEntry
 * @typedef {import('../packages/book-schema/src/glossary-request.ts').ModelOutput} ModelOutput
 */

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const dictionaryPath = path.join(repoRoot, 'glossary', 'dictionary.json');
const MODEL = 'gemini-3.8-flash';

/** @returns {Glossary} */
function emptyGlossary() {
  return { stories: [], entries: [] };
}

/**
 * @param {string} message
 * @returns {1}
 */
function fail(message) {
  process.stderr.write(`${message}\n`);
  return 1;
}

/**
 * @param {readonly string[]} argv
 * @returns {{ force: boolean, storyIds: string[] }}
 */
function parseArgs(argv) {
  const force = argv.includes('--force');
  const storyIds = argv.filter((arg) => arg !== '--force');
  return { force, storyIds };
}

/** @returns {Promise<Glossary>} */
async function readGlossary() {
  if (!existsSync(dictionaryPath)) {
    return emptyGlossary();
  }
  const parsed = JSON.parse(await readFile(dictionaryPath, 'utf8'));
  const glossary = parseGlossary(parsed);
  return {
    stories: [...glossary.stories],
    entries: [...glossary.entries],
  };
}

/**
 * @param {Glossary} glossary
 * @returns {string}
 */
function serializeGlossary(glossary) {
  const entries = [...glossary.entries]
    .map((entry) => ({
      word: entry.word,
      definition: entry.definition,
      example: entry.example,
      confidence: entry.confidence,
      confidenceNote: entry.confidenceNote,
      firstSeenIn: entry.firstSeenIn,
    }))
    .sort((left, right) =>
      glossaryWordKey(left.word).localeCompare(glossaryWordKey(right.word)),
    );
  return `${JSON.stringify(
    { stories: [...glossary.stories].sort(), entries },
    null,
    2,
  )}\n`;
}

/**
 * @param {readonly GlossaryEntry[]} existing
 * @param {readonly GlossaryEntry[]} incoming
 * @returns {{ entries: GlossaryEntry[], added: string[], kept: string[] }}
 */
function mergeEntries(existing, incoming) {
  const entriesByKey = new Map(
    existing.map((entry) => [glossaryWordKey(entry.word), entry]),
  );
  const added = [];
  const kept = [];
  for (const entry of incoming) {
    const key = glossaryWordKey(entry.word);
    const existingEntry = entriesByKey.get(key);
    if (existingEntry) {
      kept.push(existingEntry.word);
      continue;
    }
    entriesByKey.set(key, entry);
    added.push(entry.word);
  }

  return { entries: [...entriesByKey.values()], added, kept };
}

/**
 * @param {{
 *   ai: GoogleGenAI,
 *   title: string,
 *   storyText: string,
 * }} options
 * @returns {Promise<ModelOutput>}
 */
async function askModel({ ai, title, storyText }) {
  const interaction = await ai.interactions.create({
    model: MODEL,
    system_instruction: systemInstructions,
    input: `Title: ${title}\n\nText:\n${storyText}`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: modelOutputJsonSchema(),
    },
    generation_config: {
      thinking_level: 'high',
    },
  });
  if (!interaction.output_text) {
    throw new Error('The model returned no text.');
  }
  return modelOutputSchema.parse(JSON.parse(interaction.output_text));
}

/** @returns {Promise<number>} */
async function main() {
  const { force, storyIds } = parseArgs(process.argv.slice(2));
  const available = listStories();
  if (storyIds.length > 1) {
    return fail('Pass at most one story id.');
  }
  const unknown = storyIds.find((storyId) => !available.includes(storyId));
  if (unknown) {
    return fail(
      `Unknown story "${unknown}". Stories:\n${available.map((id) => `  ${id}`).join('\n')}`,
    );
  }

  const selected = storyIds.length === 1 ? storyIds : available;
  /** @type {Glossary} */
  let glossary;
  try {
    glossary = await readGlossary();
  } catch (error) {
    const message =
      error instanceof GlossaryValidationError
        ? error.message
        : error instanceof Error
          ? error.message
          : String(error);

    return fail(
      `Could not read ${path.relative(repoRoot, dictionaryPath)}:\n${message}`,
    );
  }

  const pending = selected.filter(
    (storyId) => force || !glossary.stories.includes(storyId),
  );
  for (const storyId of selected) {
    if (!pending.includes(storyId)) {
      process.stdout.write(`${storyId}: already saved\n`);
    }
  }
  if (pending.length === 0) {
    return 0;
  }
  if (!process.env.GEMINI_API_KEY) {
    return fail(
      'GEMINI_API_KEY is missing. Add it to .env before running glossary.',
    );
  }

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  for (const storyId of pending) {
    try {
      const definition = await loadBookDefinition(
        path.join(repoRoot, 'apps', storyId, 'src', 'book.ts'),
      );
      const book = compileBook(definition);
      const storyText = joinStoryText(book.pages);
      const modelOutput = await askModel({
        ai,
        title: book.title,
        storyText,
      });
      const { entries, rejected } = selectGlossaryEntries({
        storyText,
        modelOutput,
        storyId,
      });
      const merged = mergeEntries(glossary.entries, entries);
      glossary.entries = merged.entries;
      if (!glossary.stories.includes(storyId)) {
        glossary.stories = [...glossary.stories, storyId];
      }
      await writeFile(dictionaryPath, serializeGlossary(glossary), 'utf8');

      for (const word of merged.added) {
        process.stdout.write(`${storyId}: added ${word}\n`);
      }
      for (const word of merged.kept) {
        process.stdout.write(`${storyId}: kept ${word}\n`);
      }
      for (const reason of rejected) {
        process.stdout.write(`${storyId}: rejected ${reason}\n`);
      }
      process.stdout.write(
        `${storyId}: ${merged.added.length} added, ${merged.kept.length} kept, ${rejected.length} rejected\n`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return fail(`${storyId}: ${message}`);
    }
  }

  return 0;
}

process.exitCode = await main();
