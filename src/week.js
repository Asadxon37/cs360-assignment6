import { hoursSince } from "./format.js";
import { DONE_STATUS, OVERDUE_AFTER_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === DONE_STATUS) {
    return false;
  }

  // hoursSince returns NaN for invalid dates, and any comparison with NaN is false.
  return hoursSince(createdAt, nowText) >= OVERDUE_AFTER_HOURS;
}
