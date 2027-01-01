# Third-party software and references

CodeRed is MIT licensed (`LICENSE`). The notice texts to distribute are in `THIRD_PARTY_NOTICES.md`.

## Shipped in a binary
| Component | Version | Licence | Notes |
|---|---|---|---|
| Blood compiler runtime and `std` | 0.0.28 | MIT, (c) 2026 Anomaly | compiled into every program |
| Third-party data and algorithms inside `std` | same | Unicode-3.0; FDLIBM; MIT; BSD; Apache-2.0 (which apply depends on the modules linked) | listed in Blood's `THIRD-PARTY-NOTICES.md` |
| Blood `pkg/ui` and its deps (`abi`, `color`, `gpu`, `motion`, `ui.*`), and `ui.desktop` and `pty` | same | MIT | `ui.tokens` includes a Ghostty-derived table (MIT) |
| Blood `pkg/diff` | same | MIT | compares lines for the change marks |
| Blood `pkg/vt` | same | MIT | the terminal's screen |
| Wayland client stubs in `pkg/ui/linux` (Linux only) | same | MIT; wlr-layer-shell is HPND-sell-variant | |
| `wgpu-native` (Linux, only if bundled) | v29 per `pkg/ui/README.md` | MIT or Apache-2.0 upstream | not audited here; add its notices and those of its Rust dependencies if shipped |

The dependency set is not final: `core/package.blood` has no dependencies today, and `probes/` (not shipped) uses `ui`, `ui.desktop` and `pty`. Re-check `package.lock` before each release.

## System libraries used, not shipped
macOS frameworks (AppKit, Metal, QuartzCore, CoreText, CoreGraphics, ImageIO, UniformTypeIdentifiers, Carbon, CoreVideo, IOSurface). Windows system DLLs (D3D12, DXGI, DirectWrite and others). Linux shared libraries (Wayland, XCB, xkbcommon, HarfBuzz, FreeType, Fontconfig, D-Bus): if an AppImage or similar bundles any of them, their licences apply and must be added.

## Fonts and icons
- **None bundled.** `pkg/ui` uses system fonts (on macOS the system monospaced font, with Menlo as fallback). No font file was found under `pkg/` or `std/`; the `.woff2` files in the Blood repository belong to its website.
- **SF Symbols** (`pkg/ui` icons on macOS) are provided by the OS under Apple's terms, for Apple platforms only. Do not export the glyphs as assets or imitate them on other platforms.
- **JetBrains Mono** is not bundled. If added: SIL OFL 1.1, "Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)"; ship the OFL text with it and do not sell the font by itself.
- **VS Code Codicons** are not used (they are licensed separately from the source code; not reviewed here).

## Used as reference
| Project | Commit | Licence | Use |
|---|---|---|---|
| microsoft/vscode | `2b340e8` | MIT, (c) 2015 - present Microsoft Corporation | behaviour and tests to be ported; notice required |
| microsoft/vscode-textmate | `v9.4.1` | MIT, (c) Microsoft Corporation | translated into `app/src/textmate.blood`, `scopes.blood` (`matcher.ts`) and `token_theme.blood` (`theme.ts`); notice required |
| karamage/vein | `60e1f56` | MIT, (c) 2026 karamage | design lessons; no code copied by this audit |
| anomalyco/switchblade | `9bd4c51` | MIT, (c) 2026 Anomaly | packaging and structure reference |
| anomalyco/bloodshot | `c524d08` | MIT; bundled fonts OFL, some data Apache-2.0 | structure reference |
| zed-industries/zed | public docs only | GPL-3.0-or-later, Apache-2.0 where marked | architecture ideas only; **copy no code** |

If code from any of these is copied or translated, record the file in this document and add the notice.

## What a binary distribution must carry
1. CodeRed's `LICENSE`.
2. `THIRD_PARTY_NOTICES.md` (it contains the VS Code, Blood, Unicode and other Blood third-party texts).
3. Notices for anything bundled beyond that (fonts, `wgpu-native`, Linux libraries).

Put them inside the app bundle or archive (for macOS, `CodeRed.app/Contents/Resources/`) and show them from an About command.

## Licence risks
- Translating VS Code code or tests into Blood is still copying: keep the notice.
- "Visual Studio Code", "VS Code" and the logo are Microsoft trademarks: do not brand CodeRed with them.
- The Microsoft Marketplace terms restrict it to Microsoft products; use Open VSX. Individual extensions have their own licences, some proprietary.
- Zed is mostly GPL: contributors who read its source should not translate it.
- Blood's notices are included whole, which over-states what is linked; this is safe but should be revisited if a module with stricter terms enters.

## Website

`docs/fonts/` has Anton and IBM Plex Mono, both under the SIL Open Font License 1.1, with their licences beside them. Only the website uses them. Its look follows blood-lang.org; no code, art or fonts of that site were copied.
