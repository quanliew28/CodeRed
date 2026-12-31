# Editor core

**Buffer** (`core/src/buffer`). A piece table in a balanced tree. The file's bytes never change; typed text is appended to a second block, and the tree lists which piece comes when. Every node knows the bytes, lines and UTF-16 units below it, so finding a line or a protocol position takes a walk down the tree. Both blocks are also counted up to every kilobyte, so no scan inside a piece is longer than that. Offsets are UTF-8 bytes.

**Doc** (`core/src/doc`). A buffer with selections and history. `Doc.apply` takes changes and the selections that follow them, and records how to go back. Typing a word undoes as one step, as upstream groups it. Cursors never stand inside a character or a CR LF pair.

**Search**. Plain text with matching case is compared directly. Everything else is a regular expression.

## Where it differs from VS Code

- Mixed line endings stay as they are; VS Code makes them uniform.
- A lone CR isn't a line break.
- In a regular expression the longest alternative wins, where JavaScript takes the first. No lookaround or backreferences.
- Indentation is guessed more simply.

## How it's tested

128,000 random edits are compared with a plain byte vector, and 48,000 random editor commands are undone to the start and redone to the end. Two versions broken on purpose were caught.
