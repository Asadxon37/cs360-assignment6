import { hoursSince } from "./format.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  // hoursSince returns NaN for invalid dates, and NaN >= 24 is false.
  return hoursSince(createdAt, nowText) >= 24;
}
