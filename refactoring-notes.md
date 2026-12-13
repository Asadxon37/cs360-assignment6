# Assignment 6: Refactoring notes

## Lint evidence
| | Before | After |
|---|---|---|
| ESLint warnings | 9 | 0 |
| Tests passing | 4 / 4 | 4 / 4 |
| Sample report | baseline | identical |

Full output is in `evidence/`.

## Smells found (line numbers refer to the starter code, branch `main`)

| Smell | Source lines | ESLint evidence |
|---|---|---|
| Duplicated date logic | `src/format.js` 1-10 and `src/week.js` 6-13 both parse dates, check them and convert milliseconds to hours | magic number 3600000 in both files |
| Long function | `src/report.js` 28-118, `buildMaintenanceReport` | 81 lines (max 40), 44 statements (max 18), complexity 17 (max 6) |
| Hard-coded policy values | `src/report.js` 4-10 (ranks), 12-26 (labels), 68, 70, 79 (thresholds, priority ranks); `src/week.js` 2, 13 | magic numbers 72, 24, 3 |
| Unclear names | `src/report.js` 33 `d`, 34 `n`, 65 `x`, 12 `st`; `src/week.js` 6-7 `a`, `b` | not detected by ESLint, found by reading |

## Refactors

### RF-01: Remove duplication
- **Smell:** two copies of the date-difference calculation.
- **Refactor:** `isOverdueFor` now calls the shared helper `hoursSince`.
- **Behavior:** unchanged. For a whole number like 24, `floor(hours) >= 24` equals `hours >= 24`. Invalid dates give `NaN`, so the result is still `false`.
- **Benefit:** date handling is fixed or changed in one place.

### RF-02: Decompose the long function
- **Smell:** one function validated, counted, prioritized, sorted and formatted.
- **Refactor:** extracted `countRequests`, `prioritizeRequest`, `compareUrgency` and `formatReport` (with `formatSummary` and `formatRequestLine`). One commit per step.
- **Benefit:** `buildMaintenanceReport` now reads as a short list of steps, and each step can be understood and changed separately.

### RF-03: Extract policy values
- **Smell:** thresholds, ranks and labels mixed into the logic.
- **Refactor:** moved them to `src/policy.js`. The unit conversion `MS_PER_HOUR` stays in `format.js` because it is not a business rule.
- **Benefit:** a policy change (for example, overdue after 48 hours) is a one-line edit. Overdue and medium-priority ages are separate constants, so they can change independently.

### RF-04: Improve names and branching
- **Smell:** `d`, `n`, `x`, and a multi-branch priority chain.
- **Refactor:** renamed to `prioritizedRequests`, `totalCount` (later `counts.total`) and `priority`. Added the predicates `isHighPriority` and `isMediumPriority`, used by `choosePriority`.
- **Benefit:** the priority rules read like the policy they implement.

## Verification
- `npm test` passed before every commit.
- The CLI output was compared with the baseline before every refactoring commit, with no differences.
