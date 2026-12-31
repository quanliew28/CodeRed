# Measurements

Apple M5, 24 GB, macOS 26.6.2, Blood 0.0.28, release build, 31 December 2026. Repeat with `scripts/dev bench`.

No other editor was measured, so nothing here says CodeRed is faster than one.

| | |
|---|---|
| Program | 2,476,324 bytes |
| Process start to exit (`--version`) | median 4 ms, 30 runs, slowest 179 ms (the first) |
| Start, 12 frames without a window, screenshot, exit | median 159 ms, 95th percentile 169 ms, 15 runs |
| Memory at most, one small file, no window | 84 MB |
| Memory at most, a 100 MB file, no window | 184 MB |
| Memory with a real window, one small file | 113 MB |
| CPU over 10 s with an idle real window | none that `ps` could see (under 0.01 s) |

## The editor's own work

"Repaint" is everything up to the finished display list. The GPU's share isn't included, and neither is the time from key to screen. Opening, finding and saving were measured 20 times (5 for 100 MB), so their last three columns are nearly the same number; the others 1,000 or 2,000 times.

| File | Work | Median ms | p95 ms | p99 ms | Worst ms |
|---|---|---|---|---|---|
| 10 KB | Open and first paint | 0.140 | 0.419 | 0.419 | 0.419 |
| 10 KB | Type a character and repaint, mid-file | 0.300 | 0.399 | 0.486 | 0.837 |
| 10 KB | Repaint after a jump to a random line | 0.243 | 0.434 | 0.471 | 0.525 |
| 10 KB | Edit at a random place | 0.000 | 0.001 | 0.002 | 0.008 |
| 10 KB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.016 |
| 10 KB | Find up to 19,999 matches | 0.012 | 0.038 | 0.038 | 0.038 |
| 10 KB | Save, flushed to disk | 8.009 | 12.594 | 12.594 | 12.594 |
| 1 MB | Open and first paint | 1.022 | 1.403 | 1.403 | 1.403 |
| 1 MB | Type a character and repaint, mid-file | 2.559 | 2.741 | 2.898 | 3.775 |
| 1 MB | Repaint after a jump to a random line | 3.142 | 6.139 | 6.837 | 8.979 |
| 1 MB | Edit at a random place | 0.001 | 0.004 | 0.017 | 0.093 |
| 1 MB | Undo one of those | 0.000 | 0.001 | 0.001 | 0.003 |
| 1 MB | Find up to 19,999 matches | 0.375 | 0.468 | 0.468 | 0.468 |
| 1 MB | Save, flushed to disk | 8.005 | 12.752 | 12.752 | 12.752 |
| 10 MB | Open and first paint | 5.634 | 7.840 | 7.840 | 7.840 |
| 10 MB | Type a character and repaint, mid-file | 0.945 | 0.975 | 1.001 | 1.029 |
| 10 MB | Repaint after a jump to a random line | 3.275 | 6.344 | 6.889 | 7.089 |
| 10 MB | Edit at a random place | 0.003 | 0.022 | 0.046 | 0.096 |
| 10 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.004 |
| 10 MB | Find up to 19,999 matches | 1.343 | 1.457 | 1.457 | 1.457 |
| 10 MB | Save, flushed to disk | 14.815 | 20.565 | 20.565 | 20.565 |
| 100 MB | Open and first paint | 57.894 | 59.296 | 59.296 | 59.296 |
| 100 MB | Type a character and repaint, mid-file | 3.637 | 3.765 | 3.848 | 3.988 |
| 100 MB | Repaint after a jump to a random line | 3.252 | 6.203 | 6.825 | 7.190 |
| 100 MB | Edit at a random place | 0.008 | 0.045 | 0.071 | 0.095 |
| 100 MB | Undo one of those | 0.000 | 0.001 | 0.001 | 0.002 |
| 100 MB | Find up to 19,999 matches | 3.204 | 3.736 | 3.736 | 3.736 |
| 100 MB | Save, flushed to disk | 72.252 | 74.139 | 74.139 | 74.139 |

Finding stops at 19,999 matches, as VS Code does, so in large files it didn't read to the end. Typing is dearest where the colours have to be worked out again from the last kept state, which explains why 1 MB can cost more than 10 MB.

Not measured: time to a visible window, scrolling on screen, key to screen, files over 100 MB, many cursors, very long lines.
