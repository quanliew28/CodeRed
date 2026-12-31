# Measurements

Apple M5, 24 GB, macOS 26.6.2, Blood 0.0.28, release build, 31 December 2026; the second table 1 January 2027. Repeat with `scripts/dev bench`.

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
| 10 KB | Open and first paint | 0.425 | 1.132 | 1.132 | 1.132 |
| 10 KB | Type a character and repaint, mid-file | 0.638 | 0.675 | 0.706 | 0.922 |
| 10 KB | Repaint after a jump to a random line | 0.892 | 1.350 | 1.536 | 1.577 |
| 10 KB | Edit at a random place | 0.001 | 0.005 | 0.006 | 0.032 |
| 10 KB | Undo one of those | 0.001 | 0.002 | 0.002 | 0.014 |
| 10 KB | Find up to 19,999 matches | 0.027 | 0.077 | 0.077 | 0.077 |
| 10 KB | Save, flushed to disk | 8.043 | 13.475 | 13.475 | 13.475 |
| 10 KB | Type a character and repaint, wrapped | 0.464 | 0.523 | 0.536 | 1.131 |
| 10 KB | Repaint at a new width, wrapped | 1.379 | 1.451 | 1.451 | 1.451 |
| 10 KB | Work out what folds | 0.009 | 0.013 | 0.013 | 0.013 |
| 1 MB | Open and first paint | 2.353 | 2.518 | 2.518 | 2.518 |
| 1 MB | Type a character and repaint, mid-file | 0.585 | 0.721 | 1.195 | 1.861 |
| 1 MB | Repaint after a jump to a random line | 0.901 | 1.107 | 1.736 | 1.986 |
| 1 MB | Edit at a random place | 0.002 | 0.007 | 0.009 | 0.034 |
| 1 MB | Undo one of those | 0.001 | 0.002 | 0.002 | 0.009 |
| 1 MB | Find up to 19,999 matches | 0.802 | 1.033 | 1.033 | 1.033 |
| 1 MB | Save, flushed to disk | 8.846 | 13.039 | 13.039 | 13.039 |
| 1 MB | Type a character and repaint, wrapped | 0.651 | 0.817 | 1.305 | 1.983 |
| 1 MB | Repaint at a new width, wrapped | 3.002 | 4.046 | 4.046 | 4.046 |
| 1 MB | Work out what folds | 0.623 | 0.680 | 0.680 | 0.680 |
| 10 MB | Open and first paint | 11.613 | 13.020 | 13.020 | 13.020 |
| 10 MB | Type a character and repaint, mid-file | 1.290 | 1.387 | 1.862 | 3.000 |
| 10 MB | Repaint after a jump to a random line | 2.442 | 2.845 | 2.921 | 2.969 |
| 10 MB | Edit at a random place | 0.002 | 0.007 | 0.009 | 0.013 |
| 10 MB | Undo one of those | 0.001 | 0.001 | 0.002 | 0.006 |
| 10 MB | Find up to 19,999 matches | 2.633 | 2.867 | 2.867 | 2.867 |
| 10 MB | Save, flushed to disk | 14.930 | 22.044 | 22.044 | 22.044 |
| 100 MB | Open and first paint | 112.618 | 112.871 | 112.871 | 112.871 |
| 100 MB | Type a character and repaint, mid-file | 0.721 | 0.768 | 1.275 | 1.914 |
| 100 MB | Repaint after a jump to a random line | 2.330 | 3.176 | 3.349 | 3.502 |
| 100 MB | Edit at a random place | 0.003 | 0.008 | 0.010 | 0.015 |
| 100 MB | Undo one of those | 0.001 | 0.001 | 0.002 | 0.005 |
| 100 MB | Find up to 19,999 matches | 5.982 | 7.033 | 7.033 | 7.033 |
| 100 MB | Save, flushed to disk | 75.058 | 97.042 | 97.042 | 97.042 |
| 7 MB | Type a character and repaint, wrapped | 0.858 | 0.912 | 1.440 | 1.983 |
| 7 MB | Repaint at a new width, wrapped | 19.500 | 28.874 | 28.874 | 28.874 |
| 7 MB | Work out what folds | 4.631 | 5.251 | 5.251 | 5.251 |

Finding stops at 19,999 matches, as VS Code does, so in large files it didn't read to the end. The minimap is part of every repaint; its colours are worked out between frames and aren't in these figures.

Not measured: time to a visible window, scrolling on screen, key to screen, files over 100 MB, many cursors, very long lines.
