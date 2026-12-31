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
| 10 KB | Open and first paint | 0.126 | 0.575 | 0.575 | 0.575 |
| 10 KB | Type a character and repaint, mid-file | 0.242 | 0.331 | 0.411 | 0.992 |
| 10 KB | Repaint after a jump to a random line | 0.178 | 0.318 | 0.346 | 0.467 |
| 10 KB | Edit at a random place | 0.000 | 0.001 | 0.001 | 0.012 |
| 10 KB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.007 |
| 10 KB | Find up to 19,999 matches | 0.011 | 0.032 | 0.032 | 0.032 |
| 10 KB | Save, flushed to disk | 8.049 | 10.889 | 10.889 | 10.889 |
| 10 KB | Type a character and repaint, wrapped | 0.212 | 0.326 | 0.429 | 1.574 |
| 10 KB | Repaint at a new width, wrapped | 0.179 | 0.199 | 0.199 | 0.199 |
| 10 KB | Work out what folds | 0.003 | 0.007 | 0.007 | 0.007 |
| 1 MB | Open and first paint | 0.586 | 0.638 | 0.638 | 0.638 |
| 1 MB | Type a character and repaint, mid-file | 2.042 | 2.118 | 2.707 | 2.896 |
| 1 MB | Repaint after a jump to a random line | 2.358 | 4.641 | 5.313 | 8.170 |
| 1 MB | Edit at a random place | 0.001 | 0.004 | 0.015 | 0.078 |
| 1 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.004 |
| 1 MB | Find up to 19,999 matches | 0.354 | 0.437 | 0.437 | 0.437 |
| 1 MB | Save, flushed to disk | 8.013 | 9.874 | 9.874 | 9.874 |
| 1 MB | Type a character and repaint, wrapped | 1.520 | 1.754 | 2.133 | 3.520 |
| 1 MB | Repaint at a new width, wrapped | 4.334 | 5.298 | 5.298 | 5.298 |
| 1 MB | Work out what folds | 0.906 | 0.934 | 0.934 | 0.934 |
| 10 MB | Open and first paint | 5.194 | 5.477 | 5.477 | 5.477 |
| 10 MB | Type a character and repaint, mid-file | 0.721 | 0.757 | 1.035 | 1.470 |
| 10 MB | Repaint after a jump to a random line | 2.464 | 4.831 | 5.312 | 5.476 |
| 10 MB | Edit at a random place | 0.003 | 0.020 | 0.040 | 0.084 |
| 10 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.005 |
| 10 MB | Find up to 19,999 matches | 1.314 | 1.407 | 1.407 | 1.407 |
| 10 MB | Save, flushed to disk | 14.304 | 17.977 | 17.977 | 17.977 |
| 100 MB | Open and first paint | 56.505 | 58.229 | 58.229 | 58.229 |
| 100 MB | Type a character and repaint, mid-file | 2.922 | 3.119 | 3.609 | 3.973 |
| 100 MB | Repaint after a jump to a random line | 2.487 | 4.780 | 5.244 | 5.560 |
| 100 MB | Edit at a random place | 0.007 | 0.040 | 0.062 | 0.083 |
| 100 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.001 |
| 100 MB | Find up to 19,999 matches | 3.350 | 3.740 | 3.740 | 3.740 |
| 100 MB | Save, flushed to disk | 67.948 | 74.989 | 74.989 | 74.989 |
| 7 MB | Type a character and repaint, wrapped | 1.090 | 1.203 | 1.788 | 2.337 |
| 7 MB | Repaint at a new width, wrapped | 7.051 | 14.488 | 14.488 | 14.488 |
| 7 MB | Work out what folds | 6.666 | 6.837 | 6.837 | 6.837 |

Finding stops at 19,999 matches, as VS Code does, so in large files it didn't read to the end. Typing is dearest where the colours have to be worked out again from the last kept state, which explains why 1 MB can cost more than 10 MB.

Not measured: time to a visible window, scrolling on screen, key to screen, files over 100 MB, many cursors, very long lines.
