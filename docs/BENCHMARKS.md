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
| 10 KB | Open and first paint | 0.332 | 2.440 | 2.440 | 2.440 |
| 10 KB | Type a character and repaint, mid-file | 0.461 | 0.544 | 0.566 | 0.771 |
| 10 KB | Repaint after a jump to a random line | 0.512 | 0.724 | 0.772 | 0.795 |
| 10 KB | Edit at a random place | 0.000 | 0.002 | 0.004 | 0.007 |
| 10 KB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.007 |
| 10 KB | Find up to 19,999 matches | 0.011 | 0.033 | 0.033 | 0.033 |
| 10 KB | Save, flushed to disk | 8.030 | 10.240 | 10.240 | 10.240 |
| 10 KB | Type a character and repaint, wrapped | 0.257 | 0.410 | 0.544 | 1.368 |
| 10 KB | Repaint at a new width, wrapped | 0.643 | 0.701 | 0.701 | 0.701 |
| 10 KB | Work out what folds | 0.003 | 0.008 | 0.008 | 0.008 |
| 1 MB | Open and first paint | 1.086 | 1.151 | 1.151 | 1.151 |
| 1 MB | Type a character and repaint, mid-file | 0.302 | 0.351 | 0.620 | 0.948 |
| 1 MB | Repaint after a jump to a random line | 0.392 | 0.427 | 0.745 | 0.811 |
| 1 MB | Edit at a random place | 0.001 | 0.003 | 0.004 | 0.008 |
| 1 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.011 |
| 1 MB | Find up to 19,999 matches | 0.361 | 0.491 | 0.491 | 0.491 |
| 1 MB | Save, flushed to disk | 8.078 | 9.868 | 9.868 | 9.868 |
| 1 MB | Type a character and repaint, wrapped | 0.392 | 0.594 | 0.744 | 1.954 |
| 1 MB | Repaint at a new width, wrapped | 1.960 | 2.502 | 2.502 | 2.502 |
| 1 MB | Work out what folds | 0.411 | 0.420 | 0.420 | 0.420 |
| 10 MB | Open and first paint | 7.346 | 7.720 | 7.720 | 7.720 |
| 10 MB | Type a character and repaint, mid-file | 1.042 | 1.127 | 1.441 | 1.960 |
| 10 MB | Repaint after a jump to a random line | 2.112 | 2.373 | 2.443 | 2.594 |
| 10 MB | Edit at a random place | 0.001 | 0.005 | 0.006 | 0.014 |
| 10 MB | Undo one of those | 0.000 | 0.001 | 0.001 | 0.002 |
| 10 MB | Find up to 19,999 matches | 1.634 | 1.753 | 1.753 | 1.753 |
| 10 MB | Save, flushed to disk | 14.288 | 17.113 | 17.113 | 17.113 |
| 100 MB | Open and first paint | 71.733 | 76.311 | 76.311 | 76.311 |
| 100 MB | Type a character and repaint, mid-file | 0.473 | 0.516 | 0.832 | 1.219 |
| 100 MB | Repaint after a jump to a random line | 1.352 | 1.757 | 1.855 | 1.887 |
| 100 MB | Edit at a random place | 0.001 | 0.004 | 0.006 | 0.009 |
| 100 MB | Undo one of those | 0.000 | 0.001 | 0.001 | 0.006 |
| 100 MB | Find up to 19,999 matches | 3.493 | 4.003 | 4.003 | 4.003 |
| 100 MB | Save, flushed to disk | 69.897 | 74.016 | 74.016 | 74.016 |
| 7 MB | Type a character and repaint, wrapped | 0.552 | 0.602 | 0.932 | 1.156 |
| 7 MB | Repaint at a new width, wrapped | 13.887 | 20.656 | 20.656 | 20.656 |
| 7 MB | Work out what folds | 3.206 | 3.584 | 3.584 | 3.584 |

Finding stops at 19,999 matches, as VS Code does, so in large files it didn't read to the end. The minimap is part of every repaint; its colours are worked out between frames and aren't in these figures.

Not measured: time to a visible window, scrolling on screen, key to screen, files over 100 MB, many cursors, very long lines.
