"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuCircleAlert as AlertCircle,
  LuCheck as Check,
  LuCopy as Copy,
  LuDownload as Download,
} from "react-icons/lu";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/useAuthStore";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function RecoveryCodeSetupPage() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  const pendingRecoveryCode = useAuthStore((s) => s.pendingRecoveryCode);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const clearPendingRecoveryCode = useAuthStore((s) => s.clearPendingRecoveryCode);

  useEffect(() => {
    if (hasHydrated && !pendingRecoveryCode) {
      router.replace(isAuthenticated ? "/home" : "/login");
    }
  }, [hasHydrated, isAuthenticated, pendingRecoveryCode, router]);

  if (!hasHydrated || !pendingRecoveryCode) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner label="Checking recovery code…" />
      </div>
    );
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pendingRecoveryCode);
    } catch {
      setCopied(false);
      toast.error("Could not copy the code. Select it and copy it manually.");
      return;
    }
    setCopied(true);
    toast.success("Recovery code copied. Store it offline or in a password manager.");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob(
      [
        "OpenVoice One-Time Account Recovery Code\n",
        "Keep this code safe and private. It will not be displayed again.\n\n",
        `Recovery Code: ${pendingRecoveryCode}\n`,
      ],
      { type: "text/plain;charset=utf-8" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "openvoice-recovery-code.txt";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Recovery code file downloaded.");
  };

  const handleContinue = () => {
    if (!confirmed) {
      setError("Confirm that you have saved your recovery code before continuing.");
      return;
    }
    clearPendingRecoveryCode();
    router.replace("/home");
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="w-full max-w-lg mx-auto bg-surface border border-border rounded-xl p-space-6 md:p-space-8 flex flex-col gap-space-6"
    >
      <header className="flex flex-col gap-space-3">
        <Link href="/" className="self-start">
          <OpenVoiceLogo variant="horizontal-light" size={28} />
        </Link>
        <Badge variant="neutral" className="self-start">
          One-Time Recovery Code
        </Badge>
        <h1 className="font-headline text-headline-md text-text-primary">
          Save your account recovery code
        </h1>
        <p className="font-body text-body-md text-text-secondary">
          Because OpenVoice does not store an email or phone number, this code is the only
          way to reset your password if you forget it. It will not be shown again after
          you leave this screen.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg p-space-3 border border-danger bg-danger-surface text-on-danger-surface flex items-start gap-space-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-body text-body-sm">{error}</p>
        </div>
      )}

      <div className="bg-background border border-border rounded-lg p-space-5 flex flex-col gap-space-4">
        <code className="font-mono text-title-md sm:text-title-lg text-text-primary tracking-wider text-center select-all break-all">
          {pendingRecoveryCode}
        </code>
        <div className="flex flex-wrap items-center justify-center gap-space-3">
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied" : "Copy Code"}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4" />
            <span>Download .txt</span>
          </Button>
        </div>
      </div>

      <label className="flex items-start gap-space-3 cursor-pointer">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => {
            setConfirmed(e.target.checked);
            if (e.target.checked) setError("");
          }}
          className="mt-1 rounded-sm border-border accent-brand-primary"
        />
        <span className="font-label text-label-md text-text-primary">
          I have saved my recovery code.
        </span>
      </label>

      <Button size="xl" onClick={handleContinue}>
        Continue to OpenVoice
      </Button>
    </main>
  );
}
