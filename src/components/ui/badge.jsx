import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  Active: "bg-green-50 text-green-700",
  Closed: "bg-gray-100 text-gray-600",
  Draft: "bg-yellow-50 text-yellow-700",
  Interview: "bg-blue-50 text-blue-600",
  Screening: "bg-yellow-50 text-yellow-700",
  Applied: "bg-gray-100 text-gray-600",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600"
      )}
    >
      {status}
    </span>
  );
}

export function MatchBadge({ score }) {
  const style =
    score >= 80
      ? "bg-green-50 text-green-700"
      : score >= 50
      ? "bg-yellow-50 text-yellow-700"
      : "bg-red-50 text-red-700";

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium",
        style
      )}
    >
      {score}%
    </span>
  );
}