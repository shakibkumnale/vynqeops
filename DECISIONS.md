# DECISIONS.md

## What I built
I successfully completed tasks T-01 through T-07, and additionally completed T-09 by integrating the Gemini AI API to provide daily operations summaries. I started by reading through the instructions, analyzing the entire repo structure, and splitting the tasks into prioritized phases (important, additions, and extra). I heavily restructured the CSS and component layout to ensure full mobile responsiveness, transforming the previously rigid grid and navigation into a fluid, app-like experience. The data pipeline was successfully wired to `data.json`, and I built out both the `DetailPanel` and `ActivityFeed` with robust error handling and pagination logic.

## What I skipped and why
I intentionally skipped T-08 (building the `ActionBar` and action UX) because time ran out and I chose to prioritize the core responsiveness and data stability of the application. The CSS component structure was very rigid and completely refactoring it to behave responsively took the majority of my time. Rather than shipping a half-baked action bar that would clash with the new mobile layout, I traded off T-08 to ensure T-01 through T-07, as well as the Gemini AI integration (T-09), were polished and fully working without crashing.

## Most difficult bug to find
The most difficult aspect of the build was wrestling with the cascading data inconsistencies hidden inside `data.json` while simultaneously trying to stabilize the UI layout. For instance, the `FilterBar` buttons appeared to work initially because of shadowed local state, but the callbacks were never firing up to `App.jsx`. Similarly, tracking down why the app crashed required deep-diving the raw data to discover unexpected types (like objects where arrays should be, or negative numbers for progress). Handling all of this with defensive ternary operators without breaking the newly written responsive flexbox layout was a tricky balancing act.

## Data quality issues I discovered
The provided `data.json` was riddled with edge cases that required extensive defensive programming. I discovered:
- **Timestamp anomalies:** A mix of standard ISO strings and raw Unix epoch integers, as well as inverted timelines where `created_at` occurred after `updated_at`.
- **Casing inconsistencies:** Status strings were entirely mixed (`"active"`, `"ACTIVE"`, `"In Progress"`), requiring normalization.
- **Type mismatches:** The `progress` field contained strings (`"72"`), numbers (`105`), `"N/A"`, and even negative numbers. `assignee` was occasionally an array of objects instead of a single object.
- **Data integrity:** There were orphaned activity entries pointing to non-existent workflows (like `wf_999`), duplicate log entries for identical events, and one workflow where almost every single field was completely `null`.

## AI tools I used and how
I used Claude AI primarily to help rapidly analyze the data structures, identify the anomalies in `data.json` upfront, and scaffold the utility functions to sanitize the timestamps and progress values. Once the data sanitization layer was mapped out by the AI, I manually took over the CSS restructuring and component architecture, using my own logic to rebuild the responsive layout and integrate the Gemini API for the summary. Overall, I used AI as an accelerator for data parsing, but wrote the UI and layout logic myself to demonstrate my ability to handle complex React structures.

## What I'd do differently with more time
With more time, I would definitely tackle T-08 and build out a proper `ActionBar` UI to make the workflows actionable rather than just read-only. I'd also spend more time abstracting the data sanitization into a dedicated central parser utility/hook; right now, some of the defensive ternary operators and type checks are sitting directly inside the JSX rendering logic which clutters the components. Finally, I would have liked to implement proper empty-state placeholders for workflows where every single field is null, rather than just leaving the rendered cards looking broken.
