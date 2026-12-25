import Link from "next/link";
import {
  LuArrowRight as ArrowRight,
  LuMessageSquareText as MessageSquareText,
  LuThumbsUp as ThumbsUp,
} from "react-icons/lu";

const FEATURES = [
  { icon: MessageSquareText, label: "Read public opinions" },
  { icon: ThumbsUp, label: "Vote Agree or Disagree" },
  { icon: MessageSquareText, label: "Comment or reply" },
];

export default function HeroDemoCard() {
  return (
    <div className="bg-surface border border-border rounded-xl p-space-6 shadow-[var(--ov-shadow-xs)] flex flex-col gap-space-5">
      <div>
        <p className="font-label text-label-sm text-text-secondary">OpenVoice</p>
        <h2 className="font-title text-title-lg text-text-primary mt-space-1">
          Take part in public discussions
        </h2>
      </div>

      <ul className="flex flex-col gap-space-3">
        {FEATURES.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className="flex items-center gap-space-3 rounded-lg bg-background border border-border p-space-4"
          >
            <Icon
              className="w-5 h-5 shrink-0 text-brand-primary"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="font-label text-label-lg text-text-primary">{label}</span>
          </li>
        ))}
      </ul>

      <Link
        href="/explore"
        className="inline-flex items-center gap-space-2 self-start font-label text-label-md text-text-primary underline underline-offset-4 hover:text-brand-primary-hover"
      >
        Read discussions
        <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </div>
  );
}
