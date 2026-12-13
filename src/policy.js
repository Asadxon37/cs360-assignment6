export const OVERDUE_AFTER_HOURS = 24;
export const MEDIUM_PRIORITY_AGE_HOURS = 24;
export const HIGH_PRIORITY_AGE_HOURS = 72;

export const HIGH_IMPACT = "high";
export const MEDIUM_IMPACT = "medium";
export const DONE_STATUS = "done";

export const PRIORITY = {
  high: { label: "HIGH", rank: 3 },
  medium: { label: "MEDIUM", rank: 2 },
  low: { label: "LOW", rank: 1 },
};

export const STATUS_RANKS = {
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
};

// The order of these keys is the order of the summary lines in the report.
export const STATUS_LABELS = {
  open: "Open",
  "in-progress": "In progress",
  blocked: "Blocked",
  review: "Review",
  done: "Done",
};

export const UNKNOWN_STATUS_LABEL = "Open";
