"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuCircleAlert as AlertCircle,
  LuEye as Eye,
  LuEyeOff as EyeOff,
} from "react-icons/lu";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/useAuthStore";
import { authApi } from "@/lib/api";
import { validationRules } from "@/lib/validators";
import OpenVoiceLogo from "@/components/brand/OpenVoiceLogo";
import Button from "@/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [serverError, setServerError] = useState("");

  const setSession = useAuthStore((s) => s.setSession);
  const setPendingRecoveryCode = useAuthStore((s) => s.setPendingRecoveryCode);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const passwordValue = watch("password");

  const registerMutation = useMutation({
    mutationFn: (payload) => authApi.register(payload),
    onSuccess: ({ user, recoveryCode, sessionExpiresAt }) => {
      setSession(user, sessionExpiresAt);
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      setPendingRecoveryCode(recoveryCode);
      toast.success("Account created. Save your one-time recovery code next.");
      router.push("/account/recovery-code");
    },
    onError: (err) => {
      setServerError(err.message || "Could not create account.");
    },
  });

  const onSubmit = async (values) => {
    setServerError("");
    await registerMutation.mutateAsync({
      username: values.username,
      password: values.password,
      acceptTerms: Boolean(values.acceptTerms),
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
          Create your pseudonymous OpenVoice account.
        </h1>
        <p className="font-body text-body-sm text-text-secondary">
          No real name, email address, or phone number is required.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg p-space-3 border border-danger bg-danger-surface text-on-danger-surface flex items-start gap-space-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-body text-body-sm">{serverError}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-space-4"
      >
        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="reg-username"
            className="font-label text-label-md text-text-primary"
          >
            Pseudonymous username
          </label>
          <input
            id="reg-username"
            type="text"
            autoComplete="username"
            placeholder="e.g. harbor_reader"
            aria-invalid={Boolean(errors.username)}
            className={`h-12 px-space-4 rounded-md bg-background border text-body-md text-text-primary outline-none ${
              errors.username ? "border-danger" : "border-border focus:border-brand-primary"
            }`}
            {...register("username", validationRules.username)}
          />
          {errors.username ? (
            <span className="font-label text-label-sm text-danger">
              {errors.username.message}
            </span>
          ) : (
            <span className="font-body text-body-sm text-text-secondary">
              3–24 lowercase letters, numbers, or underscores. Publicly visible.
            </span>
          )}
        </div>

        <div className="flex flex-col gap-space-1.5">
          <label htmlFor="reg-pw" className="font-label text-label-md text-text-primary">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="reg-pw"
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimum 12 characters"
              aria-invalid={Boolean(errors.password)}
              className={`w-full h-12 pl-space-4 pr-12 rounded-md bg-background border text-body-md text-text-primary outline-none ${
                errors.password ? "border-danger" : "border-border focus:border-brand-primary"
              }`}
              {...register("password", validationRules.password)}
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
          {errors.password && (
            <span className="font-label text-label-sm text-danger">
              {errors.password.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="reg-pw-confirm"
            className="font-label text-label-md text-text-primary"
          >
            Confirm password
          </label>
          <div className="relative flex items-center">
            <input
              id="reg-pw-confirm"
              type={showConfirmPw ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter password"
              aria-invalid={Boolean(errors.confirmPassword)}
              className={`w-full h-12 pl-space-4 pr-12 rounded-md bg-background border text-body-md text-text-primary outline-none ${
                errors.confirmPassword
                  ? "border-danger"
                  : "border-border focus:border-brand-primary"
              }`}
              {...register("confirmPassword", {
                required: "Please confirm your password.",
                validate: (val) => val === passwordValue || "Passwords do not match.",
              })}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw((v) => !v)}
              aria-label={showConfirmPw ? "Hide confirm password" : "Show confirm password"}
              className="absolute right-3 text-text-secondary hover:text-text-primary cursor-pointer"
            >
              {showConfirmPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <span className="font-label text-label-sm text-danger">
              {errors.confirmPassword.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-space-1 pt-space-1">
          <label className="flex items-start gap-space-3 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1 rounded-sm border-border accent-brand-primary"
              {...register("acceptTerms", {
                required:
                  "You must accept the Terms of Service and Community Guidelines.",
              })}
            />
            <span className="font-body text-body-sm text-text-secondary">
              I accept the{" "}
              <Link href="/terms" className="text-text-primary underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/community-guidelines" className="text-text-primary underline">
                Community Guidelines
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms && (
            <span className="font-label text-label-sm text-danger">
              {errors.acceptTerms.message}
            </span>
          )}
        </div>

        <Button type="submit" size="xl" disabled={isSubmitting} className="mt-space-2">
          {isSubmitting ? "Creating account…" : "Create Pseudonymous Account"}
        </Button>
      </form>

      <p className="font-body text-body-sm text-text-secondary text-center border-t border-border pt-space-4">
        Already have an account?{" "}
        <Link href="/login" className="text-text-primary font-label underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
