# Measurements

Apple M5, 24 GB, macOS 26.6.2, Blood 0.0.28, release build, 31 December 2026; the second table 1 January 2027. Repeat with `scripts/dev bench`.

## Loading, beside VS Code

From launching the program until the file's text can be seen in its window, on the same machine on 1 January 2027, with VS Code 1.147.0. Both were timed from outside by the same program, which looks at the window until the text is there. They took turns at going first.

| File | Editor | Window, median ms | Text, median ms | Fastest | Slowest | Runs |
|---|---|---|---|---|---|---|
| 7 KB | CodeRed | 169 | 169 | 119 | 181 | 12 |
| 7 KB | VS Code | 283 | 617 | 599 | 639 | 12 |
| 10 MB | CodeRed | 173 | 173 | 149 | 190 | 8 |
| 10 MB | VS Code | 276 | 654 | 609 | 688 | 8 |
| 100 MB | CodeRed | 209 | 209 | 204 | 221 | 5 |
| 100 MB | VS Code | 278 | 831 | 804 | 837 | 5 |

So CodeRed shows a file 3.7 to 4.0 times sooner. What to know about that:

- Every start was warm: both had been opened just before. A first start after the computer comes on takes longer and wasn't measured.
- VS Code ran with an empty profile, and without extensions, AI features, the minimap or a folder. CodeRed had no folder or minimap either.
- VS Code does more once it's open, and has features CodeRed lacks. This is only about loading.
- Looking at the window takes about 20 ms, so VS Code's text may have been there up to that much earlier.
- Plain text only, on one Mac. Linux and Windows weren't measured.

Repeat with `scripts/dev race`.

## CodeRed alone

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
| 10 KB | Open and first paint | 0.678 | 1.312 | 1.312 | 1.312 |
| 10 KB | Type a character and repaint, mid-file | 0.494 | 0.677 | 0.964 | 1.773 |
| 10 KB | Repaint after a jump to a random line | 0.512 | 0.753 | 0.819 | 0.840 |
| 10 KB | Edit at a random place | 0.000 | 0.002 | 0.003 | 0.015 |
| 10 KB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.010 |
| 10 KB | Find up to 19,999 matches | 0.012 | 0.033 | 0.033 | 0.033 |
| 10 KB | Save, flushed to disk | 8.030 | 17.974 | 17.974 | 17.974 |
| 10 KB | Type a character and repaint, wrapped | 0.263 | 0.429 | 0.638 | 1.383 |
| 10 KB | Repaint at a new width, wrapped | 0.719 | 0.757 | 0.757 | 0.757 |
| 10 KB | Work out what folds | 0.004 | 0.021 | 0.021 | 0.021 |
| 1 MB | Open and first paint | 1.087 | 1.129 | 1.129 | 1.129 |
| 1 MB | Type a character and repaint, mid-file | 0.315 | 0.360 | 0.643 | 0.956 |
| 1 MB | Repaint after a jump to a random line | 0.403 | 0.433 | 0.772 | 0.834 |
| 1 MB | Edit at a random place | 0.001 | 0.003 | 0.004 | 0.015 |
| 1 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.002 |
| 1 MB | Find up to 19,999 matches | 0.353 | 0.430 | 0.430 | 0.430 |
| 1 MB | Save, flushed to disk | 8.108 | 10.082 | 10.082 | 10.082 |
| 1 MB | Type a character and repaint, wrapped | 0.413 | 0.614 | 0.760 | 1.907 |
| 1 MB | Repaint at a new width, wrapped | 1.786 | 2.230 | 2.230 | 2.230 |
| 1 MB | Work out what folds | 0.365 | 0.392 | 0.392 | 0.392 |
| 10 MB | Open and first paint | 6.682 | 6.883 | 6.883 | 6.883 |
| 10 MB | Type a character and repaint, mid-file | 0.781 | 0.945 | 1.137 | 2.120 |
| 10 MB | Repaint after a jump to a random line | 1.460 | 1.558 | 1.595 | 1.653 |
| 10 MB | Edit at a random place | 0.001 | 0.003 | 0.004 | 0.006 |
| 10 MB | Undo one of those | 0.000 | 0.000 | 0.001 | 0.001 |
| 10 MB | Find up to 19,999 matches | 1.312 | 1.416 | 1.416 | 1.416 |
| 10 MB | Save, flushed to disk | 13.092 | 16.080 | 16.080 | 16.080 |
| 100 MB | Open and first paint | 64.303 | 73.350 | 73.350 | 73.350 |
| 100 MB | Type a character and repaint, mid-file | 0.440 | 0.469 | 0.755 | 1.116 |
| 100 MB | Repaint after a jump to a random line | 1.209 | 1.554 | 1.637 | 1.703 |
| 100 MB | Edit at a random place | 0.001 | 0.004 | 0.005 | 0.005 |
| 100 MB | Undo one of those | 0.000 | 0.001 | 0.001 | 0.001 |
| 100 MB | Find up to 19,999 matches | 3.161 | 3.373 | 3.373 | 3.373 |
| 100 MB | Save, flushed to disk | 71.105 | 75.813 | 75.813 | 75.813 |
| 7 MB | Type a character and repaint, wrapped | 0.516 | 0.560 | 0.863 | 1.187 |
| 7 MB | Repaint at a new width, wrapped | 11.224 | 16.958 | 16.958 | 16.958 |
| 7 MB | Work out what folds | 2.646 | 3.019 | 3.019 | 3.019 |
| 100 KB line | Open and first paint | 8.106 | 8.257 | 8.257 | 8.257 |
| 100 KB line | Type a character at its start | 0.059 | 0.063 | 0.064 | 0.064 |
| 100 KB line | Move the cursor at its start | 0.054 | 0.056 | 0.065 | 0.065 |
| 100 KB line | Type a character at its end | 0.178 | 0.187 | 0.191 | 0.191 |
| 100 KB line | Move the cursor at its end | 0.170 | 0.173 | 0.178 | 0.178 |
| 100 KB line | Type a character at its start, wrapped | 1.848 | 1.982 | 1.986 | 1.986 |
| 100 KB line | Move the cursor at its start, wrapped | 1.597 | 1.634 | 1.637 | 1.637 |
| 100 KB line | Type a character at its end, wrapped | 1.767 | 1.792 | 1.795 | 1.795 |
| 100 KB line | Move the cursor at its end, wrapped | 1.534 | 1.558 | 1.569 | 1.569 |
| 1 MB line | Open and first paint | 8.776 | 10.088 | 10.088 | 10.088 |
| 1 MB line | Type a character at its start | 0.162 | 0.390 | 0.436 | 0.436 |
| 1 MB line | Move the cursor at its start | 0.141 | 0.167 | 0.181 | 0.181 |
| 1 MB line | Type a character at its end | 1.144 | 1.272 | 1.284 | 1.284 |
| 1 MB line | Move the cursor at its end | 1.092 | 1.152 | 1.159 | 1.159 |
| 1 MB line | Type a character at its start, wrapped | 1.962 | 2.132 | 2.221 | 2.221 |
| 1 MB line | Move the cursor at its start, wrapped | 1.690 | 1.729 | 1.739 | 1.739 |
| 1 MB line | Type a character at its end, wrapped | 1.893 | 1.965 | 1.969 | 1.969 |
| 1 MB line | Move the cursor at its end, wrapped | 1.634 | 1.736 | 1.758 | 1.758 |
| 10 MB line | Open and first paint | 15.272 | 15.754 | 15.754 | 15.754 |
| 10 MB line | Type a character at its start | 1.042 | 1.148 | 1.263 | 1.263 |
| 10 MB line | Move the cursor at its start | 1.068 | 1.104 | 1.138 | 1.138 |
| 10 MB line | Type a character at its end | 10.188 | 10.280 | 10.291 | 10.291 |
| 10 MB line | Move the cursor at its end | 10.254 | 10.621 | 10.669 | 10.669 |
| 10 MB line | Type a character at its start, wrapped | 3.066 | 3.223 | 3.257 | 3.257 |
| 10 MB line | Move the cursor at its start, wrapped | 2.589 | 2.659 | 2.663 | 2.663 |
| 10 MB line | Type a character at its end, wrapped | 3.015 | 3.100 | 3.113 | 3.113 |
| 10 MB line | Move the cursor at its end, wrapped | 2.508 | 2.588 | 2.589 | 2.589 |

Finding stops at 19,999 matches, as VS Code does, so in large files it didn't read to the end. The minimap is part of every repaint; its colours are worked out between frames and aren't in these figures.

## Many cursors

One on every line, measured 1 January 2027 while the machine ran about half as fast as for the tables above. Before edits went into the text all at once, typing and repainting with 10,000 took 36 ms, deleting 137 ms and undoing thirty deletions 737 ms.

| Cursors | Work | Median ms | p95 ms | p99 ms | Worst ms |
|---|---|---|---|---|---|
| 1,000 cursors | Type a character | 0.382 | 0.490 | 0.494 | 0.494 |
| 1,000 cursors | Type a character and repaint | 1.856 | 2.418 | 2.724 | 2.724 |
| 1,000 cursors | Move every cursor and repaint | 1.553 | 1.792 | 2.034 | 2.034 |
| 1,000 cursors | Delete a character and repaint | 2.315 | 2.574 | 2.580 | 2.580 |
| 1,000 cursors | Undo and repaint | 0.987 | 1.441 | 1.441 | 1.441 |
| 10,000 cursors | Type a character | 3.523 | 4.477 | 4.985 | 4.985 |
| 10,000 cursors | Type a character and repaint | 8.506 | 11.749 | 12.054 | 12.054 |
| 10,000 cursors | Move every cursor and repaint | 13.794 | 15.931 | 16.894 | 16.894 |
| 10,000 cursors | Delete a character and repaint | 18.416 | 24.869 | 25.602 | 25.602 |
| 10,000 cursors | Undo and repaint | 4.579 | 7.235 | 7.235 | 7.235 |

`CODERED_BENCH=cursors scripts/dev bench` measures only these. The same change made lines quicker to find. Measured right after one another, old and new, typing and repainting in a 1 MB file went from 0.72 to 0.31 ms and in a 100 MB file from 1.12 to 0.63 ms. Opening 100 MB went from 153 to 166 ms. The tables above are from before it.

Not measured: scrolling on screen, key to screen and files over 100 MB.
