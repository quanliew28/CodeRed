# Contributing

Read [AGENTS.md](AGENTS.md); it's for people too. Then:

1. Run `scripts/dev test` before and after your change.
2. Add a test that fails without it. Bugs in editing belong in `core/src/doc/doc_tests.blood`, the rest in `app/src/app_tests.blood`.
3. If it changes what CodeRed can do, update `docs/compat/features.json` and regenerate the matrix.
4. If it may affect speed, run `scripts/dev bench` before and after, and say what you found.

Copy code only from projects whose licence allows it, and add them to `THIRD_PARTY_NOTICES.md`. Zed's editor is GPL and can't be used. Don't add Microsoft's icons, names or services.

New dependencies need a reason. So far there are none beyond Blood itself.
