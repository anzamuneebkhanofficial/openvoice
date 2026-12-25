import { formatCount, getVotePercentages } from "@/lib/formatters";

/**
 * Color-independent vote distribution bar.
 * Always displays text labels + numerical percentages + vote totals.
 */
export default function VoteBar({
  agreeCount = 0,
  disagreeCount = 0,
  showCounts = false,
  commentCount = null,
  height = "h-2.5",
}) {
  const { total, agreePct, disagreePct } = getVotePercentages(agreeCount, disagreeCount);

  return (
    <div className="flex flex-col gap-space-2">
      <div
        className={`${height} w-full rounded-full overflow-hidden flex ${
          total === 0 ? "bg-surface-secondary" : "bg-disagree-surface"
        }`}
        role="img"
        aria-label={
          total === 0
            ? "No votes yet"
            : `Vote distribution: Agree ${agreePct} percent, Disagree ${disagreePct} percent, ${total} total votes`
        }
      >
        {total > 0 && (
          <div
            className="bg-agree h-full transition-all duration-[120ms] ease-out"
            style={{ width: `${agreePct}%` }}
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-space-2 font-label text-label-sm tabular-nums flex-wrap">
        <span className="text-agree font-medium">
          Agree {agreePct}%{showCounts ? ` (${formatCount(agreeCount)})` : ""}
        </span>
        <span className="text-text-secondary">
          {formatCount(total)} {total === 1 ? "vote" : "votes"}
          {commentCount !== null ? ` · ${formatCount(commentCount)} comments` : ""}
        </span>
        <span className="text-disagree font-medium">
          Disagree {disagreePct}%{showCounts ? ` (${formatCount(disagreeCount)})` : ""}
        </span>
      </div>
    </div>
  );
}
