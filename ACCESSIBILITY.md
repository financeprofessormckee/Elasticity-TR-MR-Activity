# Accessibility Conformance Report

**Product:** Elasticity, TR, MR (Friedman Economic Games, Proposal 6), West Texas A&M University, Paul and Virginia Engler College of Business
**Version:** Revised lab, commit `f84e1b2` (the published page matched this commit when tested)
**Report date:** 2026-12-19
**Assessment:** The activity meets every WCAG 2.2 and WCAG 2.1 Level A and AA criterion tested except one, which it partially supports: **2.4.3 Focus Order (Level A)**. Four buttons hide or disable themselves when used (Undo, Redo, Clear reference and Make an editable approximation), and keyboard focus then falls to the page itself. The assessment covers the whole page, including both graph views and every optional panel. It does not cover the course platform or external hosting.

## Methods and limits

- Read the source (`index.html`, `styles.css`, `js/`, `assets/cob-brand.css`) against the W3C WCAG 2.1 and 2.2 Recommendations. Checked HTML structure, unique IDs, ARIA references, accessible names, roles, states and live regions.
- Used the published page in a Chromium-based browser. Opened every panel and state: both disclosures, aligned panels and the original overlay (with its Right axis button), all three curve toggles, the tangent calculation, a pinned reference, the exact P = 200/Q preset and its editable approximation, a checked prediction, an invalid point and the share-link fallback.
- Walked the page with the Tab key from the skip link back round to the skip link. Moved a curve point with the arrow keys. Ran Undo, Redo, Pin, Clear reference, Use preset, Make an editable approximation, Add and Remove point, Select revenue maximum and Copy link, and recorded where focus landed and what the status region announced after each.
- Checked reflow at 320 CSS pixels with every panel open, 200% root text size, and the WCAG 1.4.12 text-spacing overrides at 320 pixels, scripting a search for content wider than the viewport and for clipped text.
- Measured contrast with the WCAG relative-luminance formula, from computed colours on the live page and from the stylesheet for states that appear only after an action (hover, invalid, pressed).
- Drawing with the Line and Sketch tools and dragging handles with a real pointer were not exercised; that behaviour is described from `js/app.js`.
- No screen reader, speech-input software, forced-colours mode, physical phone or student testing was performed. Axe or a similar automated checker was not run.

## WCAG 2.1 conformance

Related criteria share a row when the evidence applies to all of them. Supports means the assessment found no failure. Not Applicable means the activity has no relevant content or action.

| SC | Criterion | Level | Status | Evidence |
|----|------|-------|--------|-------|
| 1.1.1 | Non-text Content | A | Supports | The seal has alternative text. Legend and toggle swatches are hidden next to their text labels. The demand graph is a group named by its title and described by a generated summary of the curve, the curves shown, the right axis, the selected quantity, the revenue peak and the tangent. The total revenue and elasticity panels are images described by a summary that gives TR, e and MR at the selected quantity and at the peak. The readout and the two tables give the same values. |
| 1.2.1–1.2.5 | Time-based media | A, AA | Not Applicable | No audio or video. |
| 1.3.1–1.3.3 | Structure, sequence and cues | A | Supports | Landmarks, one `h1`, section `h2`s and panel `h3`s, a fieldset with legend for the tools, labelled groups for the toggles and history buttons, a description list for the readout, and tables with column and row headers (the values table has a caption; the points table is labelled by its region and heading). Reading order matches the visual order. Instructions that mention shapes ("the square handles", "the shaded rectangle") also name the control or give a keyboard route. |
| 1.3.4 | Orientation | AA | Supports | No orientation lock. |
| 1.3.5 | Input purpose | AA | Not Applicable | No personal information fields. |
| 1.4.1 | Use of Color | A | Supports | Each curve has its own line style as well as colour: demand solid, TR dashed, MR dotted, elasticity heavy, tangents dash-dotted and dashed, the pinned reference dash-dot. Swatches repeat the styles. Pressed toggles also get a heavier border, bold text and a ✓. The readout writes "(elastic)" or "(inelastic)", and the TR peak has a diamond and a text label. |
| 1.4.2 | Audio Control | A | Not Applicable | No audio. |
| 1.4.3 | Contrast | AA | Supports | Every text pair passes; the lowest is 5.33 to 1 (masthead college line). See measured pairs below. |
| 1.4.4 | Resize Text | AA | Supports | At 200% root text size the content wraps and no controls overlap. The graphs redraw to their container width. |
| 1.4.5 | Images of Text | AA | Supports | Live text throughout, including chart labels. The seal identifies the institution. |
| 1.4.10 | Reflow | AA | Supports | At 320 CSS pixels the page does not scroll horizontally with every panel open, and the graphs redraw to fit. The two data tables scroll inside their own keyboard-focusable, labelled regions, which the criterion allows for data tables. |
| 1.4.11 | Non-text Contrast | AA | Supports | Curves 6.19 to 1 or more, axes 14.35 to 1, plot frame 3.45 to 1, handles 14.35 to 1, field and toggle borders 4.54 to 1, button borders 14.17 to 1, invalid-field border 7.84 to 1, focus outline 13.06 to 1 or more. The light grid lines (1.32 to 1) are not needed to read a value: every gridline has a labelled tick and the tables give the figures. Disabled controls are exempt. |
| 1.4.12 | Text Spacing | AA | Supports | With line height 1.5, paragraph spacing 2 em, letter spacing 0.12 em and word spacing 0.16 em at 320 pixels, nothing was clipped or overflowed. |
| 1.4.13 | Hover or Focus | AA | Supports | Hover only recolours a handle; no content appears on hover or focus. |
| 2.1.1–2.1.2 | Keyboard and traps | A | Supports | Every control is reachable with Tab and operable with Enter, Space or arrow keys. Curve points move with the arrow keys (Shift for larger steps), and Enter or Space on a point selects its quantity. Drawing with the Line and Sketch tools has a keyboard equivalent in the Demand points table, and clicking a graph to pick a quantity has the Quantity slider and field. The table regions take focus so they can be scrolled from the keyboard. Focus moves past the last link back to the browser and the skip link. No traps. |
| 2.1.4 | Character shortcuts | A | Not Applicable | No single-character shortcuts. Escape cancels a pending line point only while one is waiting. |
| 2.2.1–2.2.2 | Timing and motion | A | Not Applicable | No time limits, animation or automatic updates. |
| 2.3.1 | Flashes | A | Supports | No flashing content. |
| 2.4.1–2.4.2 | Bypass and title | A | Supports | A skip link is the first focusable item and becomes visible on focus. The page title names the activity. |
| 2.4.3 | Focus Order | A | Partially Supports | Tab order follows the visual order, and Add point, Remove point, Copy link (fallback field) and Select revenue maximum leave focus on a sensible control. But four buttons hide or disable themselves while focused, and focus falls to the page body: **Undo** when it undoes the last edit, **Redo** when it redoes the last undone edit, **Clear reference**, and **Make an editable approximation**. To reproduce: Tab to "Pin current curve", press Enter, Tab to "Clear reference", press Enter; `document.activeElement` is then `body` and no focus indicator is shown. In Chromium the next Tab continues from the right place (it reached "Why do the three views move together?"), but a screen-reader user loses their position. Moving focus to a neighbour (Pin current curve; Redo or Undo; the first point handle or Use preset) would resolve it. |
| 2.4.4 | Link Purpose | A | Supports | "Copy curve and view link" and the footer's "original program description" name their purpose. |
| 2.4.5 | Multiple Ways | AA | Not Applicable | A single page. |
| 2.4.6–2.4.7 | Headings, labels and focus | AA | Supports | Descriptive headings and labels. Every focusable element shows a 3-pixel maroon outline; a focused point handle shows a 3-pixel maroon square around it. |
| 2.5.1–2.5.2 | Gestures and cancellation | A | Supports | The Sketch tool is a path-based gesture, but the Line tool (two single clicks) and the points table do the same job without one. Per the source, line points, quantity picks and handle clicks act on pointer release; a cancelled pointer drag restores the curve, and Undo reverses a completed one. |
| 2.5.3 | Label in Name | A | Supports | Every control's accessible name contains its visible label: "Remove point 1" for the visible "Remove", "Point 1 quantity" under the Quantity column, and "Quantity (number)" beside the Quantity label. |
| 2.5.4 | Motion Actuation | A | Not Applicable | No device motion commands. |
| 3.1.1 | Page language | A | Supports | Root language is English. |
| 3.1.2 | Language of parts | AA | Not Applicable | English throughout. |
| 3.2.1–3.2.2 | Focus and input | A | Supports | Focus never changes context. Choosing a preset does nothing until Use preset is pressed. Changing the View menu swaps the graph layout on the same page and is announced. The address bar updates to the current curve without reloading. |
| 3.2.3–3.2.4 | Consistency | AA | Supports | One page with consistent controls and terms. |
| 3.3.1–3.3.2 | Errors and labels | A | Supports | Every field has a label, and the allowed ranges are stated above the points table. An invalid point is marked `aria-invalid`, linked to the note under the table with `aria-describedby`, described there in text and announced, and the curve keeps its previous value. Checking a prediction without choosing one says "Choose a prediction first." |
| 3.3.3 | Error Suggestion | AA | Supports | Messages give the allowed range or ordering, for example "Point 1: quantity must be between 0 and 100." |
| 3.3.4 | Error Prevention | AA | Not Applicable | No legal, financial or stored-data transactions. |
| 4.1.1 | Parsing | A | Supports | No duplicate IDs; every `aria-labelledby`, `aria-describedby` and `label for` target exists. Retained for WCAG 2.1 only. |
| 4.1.2 | Name, Role, Value | A | Supports | Native controls for everything except the point handles, which are focusable SVG groups with `role="button"`, a name that states the point's quantity and price and updates as it moves, and a description of the arrow keys. Toggles expose `aria-pressed`, and the Quantity slider has `aria-valuetext` with units. |
| 4.1.3 | Status Messages | AA | Supports | One polite status region announces point moves, quantity picks with price, elasticity, TR and MR, toggles, view changes, undo and redo, pins, presets, input errors, link copying and the CSV download. |

## Additional WCAG 2.2 criteria

| SC | Criterion | Level | Status | Evidence |
|----|------|-------|--------|-------|
| 2.4.11 | Focus Not Obscured | AA | Supports | No sticky headers or overlays. |
| 2.5.7 | Dragging Movements | AA | Supports | Dragging a handle has the arrow keys and the points table; sketching has the Line tool and the table. |
| 2.5.8 | Target Size | AA | Supports | Buttons, fields, menus and the slider are at least 32 CSS pixels tall. Radio buttons and checkboxes are 20 pixels, inside labels at least 32 pixels tall that also select them. Point handles have 24-pixel targets. |
| 3.2.6 | Consistent Help | A | Not Applicable | No repeated help mechanism. |
| 3.3.7 | Redundant Entry | A | Not Applicable | Nothing entered earlier is asked for again. |
| 3.3.8 | Accessible Authentication | AA | Not Applicable | No authentication. |

## ADA Title II

The U.S. Department of Justice's April 2024 Title II rule adopts WCAG 2.1 Level AA as the technical standard for state and local government web content. This activity meets every criterion of that standard tested except 2.4.3 Focus Order, described above.

## Measured contrast

Ratios use WCAG relative luminance. The minimum is 4.5 to 1 for ordinary text, 3 to 1 for large text and for the non-text indicators at the end of the table.

| Element | Foreground | Background | Ratio | Result |
|---------|-----------|-----------|-------|--------|
| Panel text, readout and tables | #2a2a2a | #ffffff | 14.35 | Pass |
| Page text and headings | #2a2a2a | #f7f5f6 | 13.22 | Pass |
| Interpretation and prediction boxes | #2a2a2a | #faf4f6 | 13.22 | Pass |
| Pressed toggles | #2a2a2a | #f5e9ee | 12.15 | Pass |
| Eyebrows | #5c0025 | #f7f5f6 | 13.06 | Pass |
| Links, button text and skip link | #5c0025 | #ffffff | 14.17 | Pass |
| Quiet button, hover | #5c0025 | #f5e9ee | 11.99 | Pass |
| Muted text, units, table headers and chart ticks | #595959 | #ffffff | 7.00 | Pass |
| Tangent agreement message | #1d6b35 | #f7f5f6 | 6.03 | Pass |
| TR peak label and TR axis title | #1d6b35 | #ffffff | 6.55 | Pass |
| Chart axis titles | #2a2a2a | #ffffff | 14.35 | Pass |
| Disabled button (exempt) | #595959 | #eeeeee | 6.04 | Pass |
| Masthead university | #2a2a2a | #ffffff | 14.35 | Pass |
| Masthead college | #6b6b6b | #ffffff | 5.33 | Pass |
| Demand curve | #1a5a9e | #ffffff | 7.00 | Pass |
| Marginal revenue curve | #9a4a00 | #ffffff | 6.26 | Pass |
| Total revenue curve, peak marker and revenue rectangle edge | #1d6b35 | #ffffff | 6.55 | Pass |
| Elasticity curve, demand graph (85% opacity) | #742646 | #ffffff | 9.96 | Pass |
| Elasticity curve, panel | #5c0025 | #ffffff | 14.17 | Pass |
| Tangent lines | #595959 | #ffffff | 7.00 | Pass |
| Pinned reference curve | #616161 | #ffffff | 6.19 | Pass |
| Axes and point handles | #2a2a2a | #ffffff | 14.35 | Pass |
| Plot frame | #8a8a8a | #ffffff | 3.45 | Pass |
| Field and toggle borders | #767676 | #ffffff | 4.54 | Pass |
| Button and pressed-toggle borders | #5c0025 | #ffffff | 14.17 | Pass |
| Invalid-field border | #a3122a | #ffffff | 7.84 | Pass |
| Focus outline and focused handle | #5c0025 | #f7f5f6 | 13.06 | Pass |
| Grid lines (not required; labelled and tabulated) | #e3dfe1 | #ffffff | 1.32 | Not required |

## Notes that are not failures

- The prediction result box has `role="status"` but is `hidden` until the first check, and its text is set as it appears. Some screen readers do not announce a live region that appears and fills at the same moment, so the first result may not be read out. This was not tested with a screen reader; also sending the result to the page's existing status region would make it reliable.
- The point handles use `role="button"` and respond to the arrow keys. In a screen reader's browse mode the arrow keys normally move the reading cursor, so a screen-reader user may need to switch to focus mode to move a point. The points table offers the same edits with ordinary number fields. Not tested with a screen reader.
