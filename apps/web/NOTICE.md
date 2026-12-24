# Third-party word lists

`scripts/loadDictionary.ts` builds the dictionary that checks and suggests words
for tags from these sources. The app shows the same credits at `/credits`.

- **[FrequencyWords](https://github.com/hermitdave/FrequencyWords)**, by Hermit
  Dave, based on subtitles from OpenSubtitles.org.
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Changes: only
  words in the dictionaries below are kept, offensive ones are left out, and the
  counts are only used to order the words. The resulting list, in the
  `dictionarySuggestions` table, is also under CC BY-SA 4.0.
- **[VERO](https://github.com/wooorm/dictionaries/tree/main/dictionaries/pt)**
  (npm `dictionary-pt`), by Raimundo Santos Moura and contributors. LGPL 3.0 or
  MPL 2.0.
- **[SCOWL](https://github.com/wooorm/dictionaries/tree/main/dictionaries/en)**
  (npm `dictionary-en` and `dictionary-en-gb`), by Kevin Atkinson and contributors. MIT and BSD.
- **[List of Dirty, Naughty, Obscene, and Otherwise Bad
  Words](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words)**,
  by LDNOOBW. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes:
  words added and removed, in `scripts/blockedWords.ts`.
