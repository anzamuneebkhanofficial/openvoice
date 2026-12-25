"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import {
  LuEye as Eye,
  LuEyeOff as EyeOff,
} from "react-icons/lu";
import { toast } from "sonner";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { validationRules } from "@/lib/validators";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";
import Button from "@/components/ui/Button";

export default function AccountRecoveryPage() {
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);
  const setPendingRecoveryCode = useAuthStore((s) => s.setPendingRecoveryCode);
  const clearSession = useAuthStore((s) => s.clearSession);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      recoveryCode: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPassword = watch("newPassword");

  const recoverMutation = useMutation({
    mutationFn: (payload) => authApi.recover(payload),
    onSuccess: (data) => {
      clearSession();
      if (data?.newRecoveryCode) {
        setPendingRecoveryCode(data.newRecoveryCode);
        toast.success("Password reset. Save your new recovery code.");
        router.push("/account/recovery-code");
        return;
      }
      toast.success("Password updated. Sign in with your new password.");
      router.push("/login");
    },
    onError: (err) => {
      toast.error(err.message || "Could not recover account.");
    },
  });

  const onSubmit = async (values) => {
    await recoverMutation.mutateAsync({
      recoveryCode: values.recoveryCode,
      newPassword: values.newPassword,
    });
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="w-full max-w-md mx-auto bg-surface border border-border rounded-xl p-space-6 md:p-space-8 flex flex-col gap-space-6"
    >
      <div className="flex flex-col gap-space-2">
        <Link href="/" className="self-start mb-space-2">
          <OpenVoiceLogo variant="horizontal-light" size={28} />
        </Link>
        <h1 className="font-headline text-headline-md text-text-primary">
          Recover your account
        </h1>
        <p className="font-body text-body-sm text-text-secondary">
          Enter your one-time recovery code and choose a new password. No email or phone
          verification is used.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-space-4"
      >
        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="recover-code"
            className="font-label text-label-md text-text-primary"
          >
            Recovery code
          </label>
          <input
            id="recover-code"
            type="text"
            placeholder="OV-XXXX-XXXX-XXXX"
            aria-invalid={Boolean(errors.recoveryCode)}
            className={`h-12 px-space-4 rounded-md bg-background border font-mono text-mono-md text-text-primary uppercase outline-none ${
              errors.recoveryCode
                ? "border-danger"
                : "border-border focus:border-brand-primary"
            }`}
            {...register("recoveryCode", validationRules.recoveryCode)}
          />
          {errors.recoveryCode && (
            <span className="font-label text-label-sm text-danger">
              {errors.recoveryCode.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="recover-pw"
            className="font-label text-label-md text-text-primary"
          >
            New password
          </label>
          <div className="relative flex items-center">
            <input
              id="recover-pw"
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 12 characters"
              aria-invalid={Boolean(errors.newPassword)}
              className={`w-full h-12 pl-space-4 pr-12 rounded-md bg-background border text-body-md text-text-primary outline-none ${
                errors.newPassword
                  ? "border-danger"
                  : "border-border focus:border-brand-primary"
              }`}
              {...register("newPassword", validationRules.password)}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="absolute right-3 text-text-secondary hover:text-text-primary cursor-pointer"
            >
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.newPassword && (
            <span className="font-label text-label-sm text-danger">
              {errors.newPassword.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="recover-pw-confirm"
            className="font-label text-label-md text-text-primary"
          >
            Confirm new password
          </label>
          <input
            id="recover-pw-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter new password"
            aria-invalid={Boolean(errors.confirmPassword)}
            className={`h-12 px-space-4 rounded-md bg-background border text-body-md text-text-primary outline-none ${
              errors.confirmPassword
                ? "border-danger"
                : "border-border focus:border-brand-primary"
            }`}
            {...register("confirmPassword", {
              required: "Please confirm your new password.",
              validate: (val) => val === newPassword || "Passwords do not match.",
            })}
          />
          {errors.confirmPassword && (
            <span className="font-label text-label-sm text-danger">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

        <Button type="submit" size="xl" disabled={isSubmitting}>
          {isSubmitting ? "Resetting password…" : "Reset Password"}
        </Button>
      </form>

      <p className="font-body text-body-sm text-text-secondary text-center border-t border-border pt-space-4">
        Remembered your password?{" "}
        <Link href="/login" className="text-text-primary font-label underline">
          Back to sign in
        </Link>
      </p>
    </main>
  );
}
