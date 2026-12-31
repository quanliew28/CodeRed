# Security

Please report problems privately through "Report a vulnerability" on the repository's Security tab, not in a public issue.

What CodeRed promises:

- **No network.** The app's package has no network permission, so such code doesn't compile. Language servers you configure are separate programs and may do as they like.
- **Workspace trust.** Git, language servers, tasks, debuggers and the terminal require folder trust. A trusted folder can supply commands, including shell tasks.
- **Declarative extensions only.** CodeRed reads profile-installed themes, snippets, grammars and keybindings. It does not run extension entry points. Review keymaps before installing them because shortcuts can invoke built-in commands. The installer omits them unless you pass `--keybindings`.
- **Optional downloads.** Running `scripts/install-extension.py` contacts Open VSX separately from the editor. It checks the archive digest from the same registry, which does not verify the publisher's identity. Review extensions before using them.
- **Files are replaced whole or not at all**, and never over somebody else's change without asking.

A language server's messages are limited to 64 MB, and malformed ones end the conversation.
