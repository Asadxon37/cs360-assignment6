import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";
import {
  HIGH_IMPACT,
  HIGH_PRIORITY_AGE_HOURS,
  MEDIUM_IMPACT,
  MEDIUM_PRIORITY_AGE_HOURS,
  PRIORITY,
  STATUS_LABELS,
  STATUS_RANKS,
  UNKNOWN_STATUS_LABEL,
} from "./policy.js";

function statusLabel(status) {
  return Object.hasOwn(STATUS_LABELS, status)
    ? STATUS_LABELS[status]
    : UNKNOWN_STATUS_LABEL;
}

function isHighPriority(impact, ageHours) {
  return impact === HIGH_IMPACT || ageHours >= HIGH_PRIORITY_AGE_HOURS;
}

function isMediumPriority(impact, ageHours) {
  return impact === MEDIUM_IMPACT || ageHours >= MEDIUM_PRIORITY_AGE_HOURS;
}

function choosePriority(impact, ageHours) {
  if (isHighPriority(impact, ageHours)) {
    return PRIORITY.high;
  }
  if (isMediumPriority(impact, ageHours)) {
    return PRIORITY.medium;
  }
  return PRIORITY.low;
}

function countRequests(requests, nowText) {
  const byStatus = Object.fromEntries(
    Object.keys(STATUS_LABELS).map((status) => [status, 0]),
  );
  let overdue = 0;

  for (const { createdAt, status } of requests) {
    if (Object.hasOwn(byStatus, status)) {
      byStatus[status] += 1;
    }
    if (isOverdueFor(createdAt, nowText, status)) {
      overdue += 1;
    }
  }

  return { total: requests.length, byStatus, overdue };
}

function prioritizeRequest(request, nowText) {
  const ageHours = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(ageHours)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }

  const priority = choosePriority(request.impact, ageHours);

  return {
    id: request.id,
    priority: priority.label,
    priorityRank: priority.rank,
    ageHours,
    status: request.status,
    title: request.title,
  };
}

// Highest priority first, then oldest, then by status rank.
function compareUrgency(left, right) {
  return (
    right.priorityRank - left.priorityRank ||
    right.ageHours - left.ageHours ||
    STATUS_RANKS[left.status] - STATUS_RANKS[right.status]
  );
}

function formatSummary(counts) {
  const statusLines = Object.entries(STATUS_LABELS).map(
    ([status, label]) => `${label}: ${counts.byStatus[status]}`,
  );

  return [
    "MAINTENANCE REPORT",
    `Total: ${counts.total}`,
    ...statusLines,
    `Overdue: ${counts.overdue}`,
    "--",
  ];
}

function formatRequestLine(request) {
  return [
    request.id,
    request.priority,
    statusLabel(request.status),
    formatAge(request.ageHours),
    request.title,
  ].join(" | ");
}

function formatReport(counts, requests) {
  const lines = [...formatSummary(counts), ...requests.map(formatRequestLine)];
  return lines.join("\n").trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const counts = countRequests(requests, nowText);
  const prioritizedRequests = Array.from(requests, (request) =>
    prioritizeRequest(request, nowText),
  );

  prioritizedRequests.sort(compareUrgency);

  return formatReport(counts, prioritizedRequests);
}
