---
name: Glossary popovers
overview: While a child reads a story, uncommon words and short phrases are underlined. Tapping one shows a short definition. A command sends each new story once to Gemini 4 Hydrogen, checks the model's list against the text, and saves it in a glossary shared by every story.
todos:
  - id: prompt-files
    content: Add the system instructions and the response schema that the glossary command sends to Gemini.
    status: completed
  - id: matcher
    content: Add glossary types, phrase span matching, and validation of a model response in book-schema.
    status: completed
  - id: script
    content: Add the glossary command. Call gemini-4-hydrogen, validate the list, and merge it into glossary/dictionary.json.
    status: completed
  - id: reader
    content: Underline matched words and phrases, and show the stored definition in a popover.
    status: completed
  - id: wire-stories
    content: Pass the shared dictionary from each story main.ts.
    status: completed
  - id: tests-docs
    content: Cover validation, phrase spans, and popover behavior with tests. Run the command on the current stories and document it.
    status: completed
isProject: false
---

# Glossary popovers

## The feature

Beatrix Potter wrote for children without simplifying her vocabulary. A tale uses words such as fortnight, camomile, and sieve, and sometimes words she invented, such as lippity. This feature lets a reader tap one of those words and see a short definition beside it.

On the page, an uncommon word or a short phrase has a dotted underline. Tapping it opens a small popover with one sentence. Tapping elsewhere, or turning the page, closes it. The narration keeps playing, and the word still lights up in time with the recording. Page turns stay on the toolbar and the arrow keys.

The collection of stories will grow, so the words are not chosen by hand and not looked up in a fixed word list. A command sends the story text to Gemini once. The model returns the difficult words, a child-friendly sentence for each, and a short excerpt copied from the story. The command checks that list against the text and saves it. The next story that uses the same word reuses that sentence.

A test on the whole of *The Tale of Peter Rabbit*, with Gemini 4 Hydrogen at thinking level high, produced definitions a child can use, kept the story's spelling (`camomile`, `lippity—lippity`, `scare-crow`), and caught older meanings such as `Presently` for "soon." That run is the quality bar. Every entry it accepted is kept, including ones marked `medium`. Hiding `medium` would have dropped `fortnight`, whose sentence was right.

## The parts, and what each one is for

Five pieces do this work.

- **Prompt files.** The system instructions and the output schema, saved in the repo so the command sends the same request that was tested.
- **Glossary command.** Run when a story is added. It sends that story's text to Gemini, checks the reply, and merges new entries into the shared glossary.
- **Shared glossary.** One file for the whole collection. Each word is asked once and then reused. This is the file the reader loads.
- **Matcher.** Finds those words and phrases inside a page, using the same rules the command used to accept them.
- **Reader.** Draws the dotted underline and the popover.

```mermaid
flowchart LR
  storyText[Story text]
  prompt[Prompt files]
  script[Glossary command]
  gemini[Gemini 4 Hydrogen]
  dictionary[Shared glossary]
  reader[Story reader]
  storyText --> script
  prompt --> script
  script --> gemini
  gemini --> script
  script --> dictionary
  dictionary --> reader
  storyText --> reader
```

The story text is the page text the reader already uses. The command does not change that text, the pictures, or the narration timings, so adding the glossary does not mean aligning the audio again.

## The request

The command calls model `gemini-4-hydrogen` through `@google/genai`, a root dev dependency, with thinking level `high`. That level is the model's default, and it is the level used in the test. The API key comes from `GEMINI_API_KEY` in the environment. The command sends the story text to Google. The reader never does.

[glossary/system-instructions.txt](glossary/system-instructions.txt) is the system instruction:

```text
You are a friendly reading helper for children. Read the provided Beatrix Potter story and extract words that a young modern reader is likely to find difficult, unfamiliar, or old-fashioned, including archaic British terms and words the author invented.

Rules:
- Skip proper nouns (character names, places) and common everyday words.
- Copy each word or phrase exactly as it is spelled in the story, including hyphens, apostrophes, and dashes.
- Write each definition in one short, plain sentence that a child can easily understand, matching how the word is used in the story.
- Set confidence from how sure you are of that meaning in this passage. Use high when the passage makes the meaning clear, even when the word is old-fashioned, dialect, or invented. Use medium or low only when the passage could support more than one meaning.
```

[glossary/response-schema.json](glossary/response-schema.json) is the structured-output schema. `story_title` is optional. Every vocabulary item requires all five fields. `confidence_note` is an empty string when `confidence` is `high`.

```json
{
  "type": "object",
  "properties": {
    "story_title": {
      "type": "string",
      "description": "The title of the Beatrix Potter story if mentioned."
    },
    "vocabulary": {
      "type": "array",
      "description": "List of difficult words and their child-friendly definitions.",
      "items": {
        "type": "object",
        "properties": {
          "word": {
            "type": "string",
            "description": "The word or phrase copied exactly as spelled in the story, including hyphens and apostrophes."
          },
          "definition": {
            "type": "string",
            "description": "One short, plain sentence for a child, matching how the word is used in the story. The sentence stands alone, without the example."
          },
          "example_from_story": {
            "type": "string",
            "description": "A short excerpt copied unchanged from the story, containing the word. Do not paraphrase."
          },
          "confidence": {
            "type": "string",
            "description": "How sure the meaning is in this passage. high: the passage makes the meaning clear, including old-fashioned, dialect, and invented words. medium or low: the passage could support more than one meaning.",
            "enum": ["low", "medium", "high"]
          },
          "confidence_note": {
            "type": "string",
            "description": "When confidence is medium or low, one short clause naming the other meaning the passage could support. An empty string when confidence is high."
          }
        },
        "required": ["word", "definition", "example_from_story", "confidence", "confidence_note"]
      }
    }
  },
  "required": ["vocabulary"]
}
```

The user message is only the title and the text. Pages are joined in order with a blank line between them, using each page's `narrationText`, so the wording matches the reader. `THE END` stays in. The system instructions are not repeated in this message.

```text
Title: The Tale of Peter Rabbit

Text:
<narration text of every page>
```

## What gets saved

The command loads the book through the compiler in [packages/book-schema/src/compiler.ts](packages/book-schema/src/compiler.ts). A pure function in [packages/book-schema/src/glossary.ts](packages/book-schema/src/glossary.ts) accepts or rejects each item. An item is kept only when both checks pass:

- `word` occurs in the story text. Capital letters do not matter. A curly apostrophe and a straight apostrophe count as the same character.
- `example_from_story` is an excerpt of that text and contains the word.

`confidence` does not decide whether the item is kept. `medium` and `low` are saved along with `high`. The note is stored for a person reading the file. It is not shown to the child.

[glossary/dictionary.json](glossary/dictionary.json) holds one entry per word:

- `word` — the spelling from the model
- `definition` — the sentence the popover shows
- `example` — the excerpt
- `confidence` and `confidenceNote`
- `firstSeenIn` — the id of the story that added the word

The file also lists the story ids that have already been sent. `npm run glossary` calls Gemini only for a story that is not on that list. `npm run glossary -- peter-rabbit` limits the scan to one story and still skips it when it has already been sent. A word already in the glossary keeps its sentence. Comparison ignores capital letters, so `Presently` and `presently` are one entry. `--force` sends a story again. Entries are written in alphabetical order.

If `GEMINI_API_KEY` is missing, or a request fails, the command prints the error, writes nothing for that story, and exits with a failure. It leaves `book.ts` and `generated/book.json` untouched.

## Finding the same words on the page

`findGlossarySpans` takes a page's text and the glossary and returns each match as a start and an end. A match can cover more than one word, which is how `cucumber frame`, `gooseberry net`, and `lippity—lippity` are underlined. Where two entries could cover the same letters, the longer one wins, so `currant` does not light up inside `black-currant`. A match exists only when the entry has a definition.

The same acceptance checks live next to this function, so tests can run them on a fixture shaped like the Peter Rabbit reply without calling Gemini.

The glossary stays out of the book file. Page text and narration timings are unchanged, and [applyPresentation](packages/book-schema/src/presentation.ts) does not need a new field.

## What the reader does

Each story's [src/main.ts](apps/peter-rabbit/src/main.ts) imports `glossary/dictionary.json`, checks the shape with `parseGlossary`, and passes it to `createStoryEngine`. The three current stories are updated. A new story picks this up by copying that `main.ts`, which is already how stories are added. Vite can import the file: the story dev server may read the repo root, and Vite's client types allow JSON. Bundling the glossary into the story means a story built on its own still shows popovers, and the offline app does not need a separate download.

The underline is drawn in [packages/browser-engine/src/narrated-text.ts](packages/browser-engine/src/narrated-text.ts), in the same pass that already splits the page into spoken words for the highlight. The letters of a glossary word or phrase become a button. Punctuation that follows the word, such as the `!` in `fortnight!`, stays outside the button. When the recording is highlighting those letters, they still receive the highlight, so the gold background and the dotted underline appear together. The button's name, for a screen reader, is the word printed on the page. The narration is not paused. The popover shows `definition` and nothing else.

The button is the reason a tap can show a definition without turning the page. [isInteractiveTarget](packages/browser-engine/src/controller.ts) already treats a button as separate from the arrow keys, so pressing Space or Enter on a focused word opens the definition.

The popover is a single `popover="auto"` element created by the renderer in [packages/browser-engine/src/renderer.ts](packages/browser-engine/src/renderer.ts). The browser shows it in the top layer. That matters because the page scrolls inside `.story-main`, and a box placed inside the paragraph would be clipped. The popover sits above the word when there is room, and below it otherwise, inset from the screen edges. It follows the word if the page scrolls, and it closes if the word scrolls out of view or the reader turns the page. A second tap, or a tap outside it, also closes it.

The button is styled in [packages/browser-engine/src/styles.css](packages/browser-engine/src/styles.css) to look like the surrounding sentence: the same Literata face, size, and color, with a dotted underline and no button border or background. The underline uses `text-decoration`, which does not change the line height. The focus ring matches the toolbar buttons. A tap on a phone does not flash the default grey highlight.

## Checking the work

Tests in `packages/book-schema` use a small fixture in the shape of the Peter Rabbit reply. A word that is not in the text is rejected. An excerpt that does not contain its word is rejected. `cucumber frame` becomes one span, `currant` does not match inside `black-currant`, and `Presently` matches `presently`. `parseGlossary` rejects a file with the wrong shape. These tests do not call Gemini.

Tests in `packages/browser-engine` check that a glossary word renders as a button, that the page text is unchanged, and that the narration highlight still lands on that word. A controller test checks that activating the button leaves the reader on the same page. The popover text is the definition, not the confidence note.

The story tests do not assert how many words were marked. After the command has been run on the three current books, open a story in the browser, tap an underlined word, confirm the popover, turn the page, and confirm the highlight still moves while the narration plays.

Document `npm run glossary` beside the other story commands in [README.md](README.md). Say there that the command uses `gemini-4-hydrogen` at thinking level `high`, needs `GEMINI_API_KEY`, and sends the story text to Google.
