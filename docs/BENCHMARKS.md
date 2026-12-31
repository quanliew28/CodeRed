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
| 10 KB | Open and first paint | 0.077 | 0.416 | 0.416 | 0.416 |
| 10 KB | Type a character and repaint, mid-file | 0.298 | 0.322 | 0.382 | 0.756 |
| 10 KB | Repaint after a jump to a random line | 0.213 | 0.379 | 0.413 | 0.539 |
| 10 KB | Edit at a random place | 0.000 | 0.001 | 0.002 | 0.007 |
| 10 KB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.018 |
| 10 KB | Find up to 19,999 matches | 0.012 | 0.033 | 0.033 | 0.033 |
| 10 KB | Save, flushed to disk | 8.062 | 11.484 | 11.484 | 11.484 |
| 10 KB | Type a character and repaint, wrapped | 0.220 | 0.348 | 0.455 | 1.584 |
| 10 KB | Repaint at a new width, wrapped | 0.047 | 0.203 | 0.203 | 0.203 |
| 10 KB | Work out what folds | 0.004 | 0.006 | 0.006 | 0.006 |
| 1 MB | Open and first paint | 0.695 | 0.811 | 0.811 | 0.811 |
| 1 MB | Type a character and repaint, mid-file | 2.396 | 2.530 | 3.120 | 3.285 |
| 1 MB | Repaint after a jump to a random line | 2.860 | 5.597 | 6.302 | 8.742 |
| 1 MB | Edit at a random place | 0.001 | 0.004 | 0.014 | 0.080 |
| 1 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.004 |
| 1 MB | Find up to 19,999 matches | 0.355 | 0.463 | 0.463 | 0.463 |
| 1 MB | Save, flushed to disk | 8.024 | 15.849 | 15.849 | 15.849 |
| 1 MB | Type a character and repaint, wrapped | 1.661 | 1.881 | 2.711 | 5.275 |
| 1 MB | Repaint at a new width, wrapped | 5.124 | 6.216 | 6.216 | 6.216 |
| 1 MB | Work out what folds | 0.952 | 0.993 | 0.993 | 0.993 |
| 10 MB | Open and first paint | 5.965 | 6.435 | 6.435 | 6.435 |
| 10 MB | Type a character and repaint, mid-file | 0.833 | 0.890 | 1.170 | 1.575 |
| 10 MB | Repaint after a jump to a random line | 3.025 | 5.874 | 6.536 | 7.300 |
| 10 MB | Edit at a random place | 0.003 | 0.020 | 0.041 | 0.086 |
| 10 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.003 |
| 10 MB | Find up to 19,999 matches | 1.355 | 1.416 | 1.416 | 1.416 |
| 10 MB | Save, flushed to disk | 14.881 | 21.003 | 21.003 | 21.003 |
| 100 MB | Open and first paint | 56.970 | 66.034 | 66.034 | 66.034 |
| 100 MB | Type a character and repaint, mid-file | 3.292 | 3.435 | 4.012 | 4.279 |
| 100 MB | Repaint after a jump to a random line | 2.922 | 5.657 | 6.157 | 6.442 |
| 100 MB | Edit at a random place | 0.007 | 0.040 | 0.063 | 0.087 |
| 100 MB | Undo one of those | 0.000 | 0.001 | 0.001 | 0.008 |
| 100 MB | Find up to 19,999 matches | 3.335 | 3.872 | 3.872 | 3.872 |
| 100 MB | Save, flushed to disk | 66.908 | 70.383 | 70.383 | 70.383 |
| 7 MB | Type a character and repaint, wrapped | 1.354 | 1.475 | 2.069 | 2.820 |
| 7 MB | Repaint at a new width, wrapped | 7.483 | 15.569 | 15.569 | 15.569 |
| 7 MB | Work out what folds | 7.027 | 7.277 | 7.277 | 7.277 |

Finding stops at 19,999 matches, as VS Code does, so in large files it didn't read to the end. Typing is dearest where the colours have to be worked out again from the last kept state, which explains why 1 MB can cost more than 10 MB.

Not measured: time to a visible window, scrolling on screen, key to screen, files over 100 MB, many cursors, very long lines.
