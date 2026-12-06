import type { Contest, ContestProblem, Problem } from "@/generated/prisma/client";

export type ContestStatus = "Upcoming" | "Ongoing" | "Ended";

export function getContestStatus(
  contest: Pick<Contest, "startTime" | "endTime">,
  now: Date = new Date()
): ContestStatus {
  if (now < contest.startTime) return "Upcoming";
  if (now > contest.endTime) return "Ended";
  return "Ongoing";
}

export function formatDateTime(date: Date) {
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatDuration(start: Date, end: Date) {
  const totalMinutes = Math.round(
    (end.getTime() - start.getTime()) / (60 * 1000)
  );
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function statusStyles(status: ContestStatus) {
  switch (status) {
    case "Ongoing":
      return "bg-green-100 text-green-700";
    case "Upcoming":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

export function getProblemLabel(order: number) {
  return String.fromCharCode(64 + order);
}

export function getDisplayStatus(
  status: string,
  isAccepted: boolean
) {
  if (isAccepted) return "Accepted";
  return status;
}

export type ContestWithProblems = Contest & {
  problems: (ContestProblem & { problem: Problem })[];
};