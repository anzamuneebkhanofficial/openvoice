import {
  LuInbox as Inbox,
} from "react-icons/lu";

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action = null,
}) {
  return (
    <div className="bg-surface border border-border rounded-lg px-space-6 py-space-12 flex flex-col items-center text-center gap-space-3">
      <div className="w-12 h-12 rounded-full bg-surface-secondary border border-border flex items-center justify-center text-text-secondary">
        <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <div className="max-w-sm flex flex-col gap-space-1">
        <h2 className="font-title text-title-md text-text-primary">{title}</h2>
        {description && (
          <p className="font-body text-body-sm text-text-secondary">{description}</p>
        )}
      </div>
      {action && <div className="pt-space-2">{action}</div>}
    </div>
  );
}
