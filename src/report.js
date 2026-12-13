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

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const prioritizedRequests = [];
  let totalCount = 0;
  let open = 0;
  let inProgress = 0;
  let blocked = 0;
  let review = 0;
  let done = 0;
  let overdue = 0;

  for (const request of requests) {
    const ageHours = hoursSince(request.createdAt, nowText);
    if (Number.isNaN(ageHours)) {
      throw new Error(`Invalid date in request ${request.id}`);
    }

    totalCount += 1;
    if (request.status === "open") {
      open += 1;
    } else if (request.status === "in-progress") {
      inProgress += 1;
    } else if (request.status === "blocked") {
      blocked += 1;
    } else if (request.status === "review") {
      review += 1;
    } else if (request.status === "done") {
      done += 1;
    }

    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      overdue += 1;
    }

    const priority = choosePriority(request.impact, ageHours);

    prioritizedRequests.push({
      id: request.id,
      priority: priority.label,
      priorityRank: priority.rank,
      ageHours,
      status: request.status,
      title: request.title,
    });
  }

  prioritizedRequests.sort((left, right) => {
    if (left.priorityRank !== right.priorityRank) {
      return right.priorityRank - left.priorityRank;
    }
    if (left.ageHours !== right.ageHours) {
      return right.ageHours - left.ageHours;
    }
    return STATUS_RANKS[left.status] - STATUS_RANKS[right.status];
  });

  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${totalCount}\n`;
  reportText += `Open: ${open}\n`;
  reportText += `In progress: ${inProgress}\n`;
  reportText += `Blocked: ${blocked}\n`;
  reportText += `Review: ${review}\n`;
  reportText += `Done: ${done}\n`;
  reportText += `Overdue: ${overdue}\n`;
  reportText += "--\n";

  for (const request of prioritizedRequests) {
    reportText += [
      request.id,
      request.priority,
      statusLabel(request.status),
      formatAge(request.ageHours),
      request.title,
    ].join(" | ");
    reportText += "\n";
  }

  return reportText.trimEnd();
}
