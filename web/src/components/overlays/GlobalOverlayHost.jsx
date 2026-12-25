"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import {
  LuCheck as Check,
  LuCopy as Copy,
  LuShare2 as Share2,
  LuX as X,
} from "react-icons/lu";
import { toast } from "sonner";
import { useUIStore } from "@/stores/useUIStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { reportsApi } from "@/lib/api";
import { REPORT_REASONS } from "@/lib/constants";
import Button from "@/components/ui/Button";
import OpinionComposerForm from "@/components/opinions/OpinionComposerForm";

function ModalFrame({ title, onClose, maxWidth = "max-w-md", role = "dialog", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const handleCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => {
      dialog.removeEventListener("cancel", handleCancel);
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-modal="true"
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={`w-[calc(100%-2rem)] ${maxWidth} m-auto rounded-lg bg-surface border border-border shadow-[var(--ov-shadow-modal)] overflow-hidden`}
    >
      <div className="p-space-6 flex flex-col gap-space-4">
        <div className="flex items-center justify-between gap-space-3">
          <h2 className="font-title text-title-lg text-text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm text-text-secondary hover:bg-surface-secondary hover:text-text-primary cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function ShareDialog({ payload, onClose }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  const [canShare, setCanShare] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    setUrl(`${window.location.origin}/posts/${encodeURIComponent(payload.postId)}`);
    setCanShare(typeof navigator.share === "function");
  }, [payload.postId]);

  const handleCopy = async () => {
    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      setCopied(false);
      toast.error("Could not copy the link. Select it and copy it manually.");
      return;
    }

    setCopied(true);
    toast.success("Public URL copied to clipboard.");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShare = async () => {
    if (!canShare || !url) return;

    setIsSharing(true);
    try {
      await navigator.share({ title: "OpenVoice public opinion", url });
    } catch (error) {
      if (error?.name !== "AbortError") {
        toast.error(error?.message || "Could not share this opinion.");
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <ModalFrame title="Share public opinion" onClose={onClose}>
      <p className="font-body text-body-sm text-text-secondary">
        Anyone can open this public discussion URL without an account.
      </p>
      <div className="p-space-3 rounded-md bg-warning-surface border border-warning text-on-warning-surface font-body text-body-sm">
        External sharing note: posting this link from a personal Facebook, LinkedIn, or
        Instagram account may associate that external account with your share.
      </div>
      <div className="flex items-center gap-space-2">
        <input
          type="text"
          readOnly
          value={url}
          aria-label="Public opinion URL"
          onFocus={(event) => event.currentTarget.select()}
          className="flex-1 h-10 px-space-3 rounded-md bg-background border border-border font-mono text-label-sm text-text-primary min-w-0"
        />
        <Button onClick={handleCopy} size="md" disabled={!url}>
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? "Copied" : "Copy link"}</span>
        </Button>
      </div>
      {canShare && (
        <Button
          variant="secondary"
          onClick={handleShare}
          disabled={!url || isSharing}
        >
          <Share2 className="w-4 h-4" />
          <span>{isSharing ? "Sharing…" : "Share"}</span>
        </Button>
      )}
    </ModalFrame>
  );
}

function ReportDialog({ payload, onClose }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      reason: REPORT_REASONS[0],
      details: "",
    },
  });

  const reportMutation = useMutation({
    mutationFn: (values) =>
      reportsApi.create({
        targetType: payload.targetType || "POST",
        targetId: payload.targetId,
        reason: values.reason,
        details: values.details || "",
      }),
    onSuccess: () => {
      toast.success("Report submitted for review.");
      reset();
      onClose();
    },
    onError: (err) => {
      toast.error(err.message || "Could not submit report.");
    },
  });

  const onSubmit = async (values) => {
    await reportMutation.mutateAsync(values);
  };

  return (
    <ModalFrame
      title={payload.targetType === "COMMENT" ? "Report comment" : "Report opinion"}
      onClose={onClose}
      role="alertdialog"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-space-4">
        <p className="font-body text-body-sm text-text-secondary">
          Select a reason under the OpenVoice Community Guidelines for moderation review.
        </p>
        <label className="flex flex-col gap-space-2">
          <span className="font-label text-label-md text-text-primary">Reason</span>
          <select
            className="h-11 px-space-3 rounded-md bg-background border border-border text-body-sm text-text-primary"
            {...register("reason", { required: "Select a reason." })}
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-space-2">
          <span className="font-label text-label-md text-text-primary">
            Additional context (optional)
          </span>
          <textarea
            rows={3}
            placeholder="Add relevant details…"
            className={`p-space-3 rounded-md bg-background border text-body-sm text-text-primary ${
              errors.details ? "border-danger" : "border-border"
            }`}
            {...register("details", {
              maxLength: { value: 1000, message: "Keep details under 1,000 characters." },
            })}
          />
          {errors.details && (
            <span className="font-label text-label-sm text-danger">
              {errors.details.message}
            </span>
          )}
        </label>
        <div className="flex justify-end gap-space-3 pt-space-2 border-t border-border">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            type="submit"
            disabled={isSubmitting || reportMutation.isPending}
          >
            {isSubmitting || reportMutation.isPending ? "Submitting…" : "Submit report"}
          </Button>
        </div>
      </form>
    </ModalFrame>
  );
}

function ConfirmDialog({ payload, onClose }) {
  const handleConfirm = async () => {
    if (typeof payload.onConfirm === "function") {
      await payload.onConfirm();
    }
    onClose();
  };

  return (
    <ModalFrame title={payload.title || "Confirm action"} onClose={onClose} role="alertdialog">
      {payload.description && (
        <p className="font-body text-body-sm text-text-secondary">
          {payload.description}
        </p>
      )}
      <div className="flex justify-end gap-space-3 pt-space-2 border-t border-border">
        <Button variant="secondary" onClick={onClose}>
          {payload.cancelLabel || "Cancel"}
        </Button>
        <Button
          variant={payload.destructive ? "danger" : "primary"}
          onClick={handleConfirm}
        >
          {payload.confirmLabel || "Confirm"}
        </Button>
      </div>
    </ModalFrame>
  );
}

function AuthGateDialog({ payload, onClose }) {
  const setReturnTo = useAuthStore((s) => s.setReturnTo);
  const target = payload.returnTo || "/home";

  const remember = () => {
    setReturnTo(target);
    onClose();
  };

  return (
    <ModalFrame title="Sign in to participate" onClose={onClose}>
      <p className="font-body text-body-sm text-text-secondary">
        {payload.message ||
          "Sign in or create an account to vote, comment, or follow people."}
      </p>
      <div className="flex flex-col sm:flex-row justify-end gap-space-3 pt-space-2 border-t border-border">
        <Link
          href="/login"
          onClick={remember}
          className="inline-flex items-center justify-center h-10 px-space-4 rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-lg text-text-primary"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          onClick={remember}
          className="inline-flex items-center justify-center h-10 px-space-4 rounded-md bg-brand-primary text-on-brand-primary hover:bg-brand-primary-hover font-label text-label-lg"
        >
          Create account
        </Link>
      </div>
    </ModalFrame>
  );
}

function ComposeDialog({ payload, onClose }) {
  const router = useRouter();
  return (
    <ModalFrame
      title={payload.post ? "Edit opinion" : "Create opinion"}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <OpinionComposerForm
        initialPost={payload.post || null}
        compact
        onCancel={onClose}
        onSuccess={(saved) => {
          onClose();
          if (saved?.id) {
            router.push(`/posts/${saved.id}`);
          }
        }}
      />
    </ModalFrame>
  );
}

export default function GlobalOverlayHost() {
  const activeOverlay = useUIStore((s) => s.activeOverlay);
  const closeOverlay = useUIStore((s) => s.closeOverlay);

  if (!activeOverlay) return null;

  const { type, payload = {} } = activeOverlay;
  if (type === "share") return <ShareDialog payload={payload} onClose={closeOverlay} />;
  if (type === "report") return <ReportDialog payload={payload} onClose={closeOverlay} />;
  if (type === "confirm") return <ConfirmDialog payload={payload} onClose={closeOverlay} />;
  if (type === "authGate") return <AuthGateDialog payload={payload} onClose={closeOverlay} />;
  if (type === "compose") return <ComposeDialog payload={payload} onClose={closeOverlay} />;

  return null;
}
