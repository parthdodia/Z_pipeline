# Wardrobe library

Items anyone of a mythology could wear or hold, shared by every video (owner, 2026-12-17). Rules: `art/README.md`
"Wardrobe library".

- `<mythology>/catalog.json`: the index (id -> folder, files, description, basis, outfit, from). Code reads only this.
- `<mythology>/<folder>/<id>.png` (a pair: `<id>-1.png`, `<id>-2.png`), and `contact.jpg` per folder.
- Folders: clothing, armour, weapons, jewellery, headwear, footwear, props, tack.
- In a plan: `"wear": { "Ra": ["egyptian/kilt-white-linen", "egyptian/collar-gold-broad"] }`.
- Tool: `node ui/tools/wardrobe_library.mjs find | files | add | contacts` (never overwrites).
- First filled from the character wardrobes on 2026-12-17 (`docs/wardrobe-library-sort.md`): 258 items. Signature
  items (one character's own) stay in `art/characters/<name>/wardrobe/`.
