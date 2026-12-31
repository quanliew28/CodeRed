# Rendering

Blood's `ui` package owns the window, Metal and text shaping. CodeRed only hands it rectangles, text and symbols.

- Only lines in view are laid out, with one more at each edge. A line is painted up to 10,000 columns.
- Plain ASCII goes out in runs. Every other character is placed on its own cell, wide ones on two, so columns hold whichever font it comes from. Scripts whose letters join are shaped as a run.
- Colours come from line lexers whose state is kept every 32 lines. An edit drops the states below it. A jump far ahead paints at once from a fresh state and catches up in slices of 256 lines between frames; that keeps the worst jump under 10 ms where it was 900.
- Beyond 200,000 lines ahead, or on lines over 20,000 bytes, exact colouring is given up.
- The minimap (`minimap.blood`) draws a bar for each word. New lines show at once without colours, which are worked out in slices of 3 ms between frames; an edit moves the lines below it along.
- The caret blinks for 20 seconds after the last key, then stays lit so the window can sleep.
- Text being composed by an input method is drawn at the caret and stays out of the document until it's done.

Under the picture lie invisible, named controls, and over whatever has the keyboard lies an invisible text field. That's how a screen reader finds its way (`speech.blood`).

Not there: right-to-left lines.
