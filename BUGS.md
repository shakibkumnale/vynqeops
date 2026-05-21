# Bug Log

This document tracks bugs found during the development and integration of the Vynqe ops dashboard.

## 1. TypeError: `(workflow.tags ?? []).map` is not a function

**Where it occurred:**
`src/components/WorkflowCard.jsx` at line 105 when rendering the workflow tags.

**Why it happened:**
We initially implemented a nullish coalescing operator (`workflow.tags ?? []`) to prevent crashes when the `tags` array was `null`. However, when we loaded real data from `data.json`, we discovered that some entries had corrupted data structures for their tags. Specifically, workflow `wf_156` had `"tags": {}` (an object) instead of an array. Because the `??` operator only checks for `null` or `undefined`, the object `{}` was successfully passed to the `.map()` function, causing a `TypeError` since objects don't have a `.map()` method.

**How we solved it:**
We changed the defensive programming check to explicitly verify if the value is an array using `Array.isArray()`.
If it's an array, we render it. If it's `null`, `undefined`, an object, a string, or any other type, we fallback to an empty array `[]`.

**Code changes:**
```diff
- {(workflow.tags ?? []).map(tag => (
+ {(Array.isArray(workflow.tags) ? workflow.tags : []).map(tag => (
```
```

## 2. Broken Filter Bar (T-03)

**Where it occurred:**
`src/components/FilterBar.jsx`

**Why it happened:**
The Filter Bar buttons appeared to work because the component maintained its own local `activeLabel` state, which it updated when clicked. However, it never called the `onFilterChange` or `onSearchChange` props to notify the parent `App` component that the state had changed. The parent component was completely isolated from the filter interactions.

**How we solved it:**
We removed the local `activeLabel` state entirely. We updated the component to determine the active button by checking against the `activeFilter` prop passed from the parent. We then wired the `onClick` and `onChange` handlers to invoke `onFilterChange(filter.value)` and `onSearchChange(e.target.value)`, correctly propagating the state updates upward.

## 3. Data Fetching Infinite Loop and Missing Error States (T-04)

**Where it occurred:**
`src/hooks/useWorkflows.js`

**Why it happened:**
The custom hook was making a network request inside a `useEffect` that was missing a dependency array, meaning the fetch fired on every single render, causing an infinite loop. Additionally, `fetch` errors were swallowed because there was no `.catch()` block, and the `loading` state was never toggled to track the lifecycle of the request.

**How we solved it:**
We added an empty dependency array `[]` to the `useEffect` so the fetch only runs on mount. We completed the lifecycle by starting `loading` as `true`, catching network and parse errors with a `.catch(err => setError(err))`, and wrapping it all up with a `.finally(() => setLoading(false))`. Finally, we added explicit early-returns in `App.jsx` to render Loading and Error UI views based on this state.

## 4. Unsafe Data Rendering in DetailPanel (T-05)

**Where it occurred:**
`src/components/DetailPanel.jsx`

**Why it happened:**
While building the detail panel, several data inconsistencies were found in `data.json` that would crash standard rendering logic:
1. `wf_155` had an array of objects for the `assignee` field instead of a single object or `null`.
2. Unix timestamps (e.g., `1736416800`) were mixed with standard ISO date strings (e.g., `"2026-01-14T16:22:00Z"`).
3. The `progress` field contained negative values (e.g., `-15`).

**How we solved it:**
We implemented robust defensive programming:
1. Checked `Array.isArray(workflow.assignee)` to join multiple assignees by name, falling back to optional chaining for a single assignee.
2. Verified the type of timestamps (`typeof workflow.created_at === 'number'`) and multiplied Unix timestamps by 1000 to convert them to valid JavaScript Date objects.
3. Clamped the progress bar using `Math.max(0, Math.min(100, Number(workflow.progress) || 0))` to prevent negative or oversized widths from breaking the layout.

## 5. Dirty Activity Feed Data (T-06)

**Where it occurred:**
`src/components/ActivityFeed.jsx`

**Why it happened:**
The activity feed payload contained several data integrity issues:
1. Duplicate identical entries (`act_022` and `act_023`).
2. Orphaned entries referencing workflows that didn't exist (`wf_999`).
3. Mixed timestamp formats (Unix vs ISO strings).
4. Null users and empty action strings.

**How we solved it:**
We passed the `workflows` array down to `ActivityFeed.jsx` and created a `Set` of valid workflow IDs to filter out orphaned entries. We deduplicated exact actions by creating a unique signature string for each entry (`${timestamp}-${workflow_id}-${user}-${action}`) and storing it in a `Set`. We dynamically parsed both ISO and Unix timestamps for sorting and display, and provided fallbacks for null users (`"System"`) and empty actions (`"performed an unknown action"`).

## 6. Status Casing Inconsistencies (T-07)

**Where it occurred:**
Across the app where statuses were rendered (e.g., `App.jsx`, `DetailPanel.jsx`, `WorkflowCard.jsx`)

**Why it happened:**
The `status` field in `data.json` had inconsistent casing. For example, some were lowercase (`"completed"`), others were uppercase (`"COMPLETED"`), and some used title case (`"In Progress"`). Because the status badge markup was copy-pasted in multiple places without normalization, the raw, unformatted status strings were being displayed directly to the user, creating visual inconsistencies.

**How we solved it:**
We extracted the copy-pasted status logic into a single, reusable `<StatusBadge>` component. Inside this component, we ensure the status is mapped to the correct CSS color variable via `toLowerCase()` and we provide a consistent `label` fallback so the UI always looks clean regardless of backend data entry errors.
