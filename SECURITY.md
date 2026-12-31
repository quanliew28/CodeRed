# Security

Please report problems privately through "Report a vulnerability" on the repository's Security tab, not in a public issue.

What CodeRed promises:

- **No network.** The app's package has no network permission, so such code doesn't compile. Language servers you configure are separate programs and may do as they like.
- **Opening a folder runs nothing.** Programs start only from your own settings, directly and never through a shell. A folder's settings can change how text is edited and saved, but can't name a program.
- **No extensions** are loaded.
- **Files are replaced whole or not at all**, and never over somebody else's change without asking.

A language server's messages are limited to 64 MB, and malformed ones end the conversation.
