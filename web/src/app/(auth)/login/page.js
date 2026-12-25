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

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState("");
  const [attempts, setAttempts] = useState(0);

  const setSession = useAuthStore((s) => s.setSession);
  const consumeReturnTo = useAuthStore((s) => s.consumeReturnTo);
  const sessionExpired = useAuthStore((s) => s.sessionExpired);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: (payload) => authApi.login(payload),
    onSuccess: ({ user, sessionExpiresAt }) => {
      setSession(user, sessionExpiresAt);
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success(`Signed in as @${user.username}.`);
      const destination = consumeReturnTo() || "/home";
      router.push(destination);
    },
    onError: (err) => {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setAuthError(
          "Too many sign-in attempts. Please wait a few minutes before trying again."
        );
      } else {
        setAuthError(err.message || "Invalid username or password.");
      }
    },
  });

  const onSubmit = async (values) => {
    setAuthError("");
    await loginMutation.mutateAsync({
      username: values.username,
      password: values.password,
    }).catch(() => {});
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
          Sign in to OpenVoice
        </h1>
        <p className="font-body text-body-sm text-text-secondary">
          Enter your username and password to continue.
        </p>
      </div>

      {authError && (
        <div
          role="alert"
          className="rounded-lg p-space-3 border border-danger bg-danger-surface text-on-danger-surface flex items-start gap-space-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-body text-body-sm">{authError}</p>
        </div>
      )}
      {sessionExpired && (
        <p role="alert" className="font-body text-body-sm text-danger">
          Your session expired. Sign in again.
        </p>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-space-4"
      >
        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="login-username"
            className="font-label text-label-md text-text-primary"
          >
            Username
          </label>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            spellCheck={false}
            aria-invalid={Boolean(errors.username)}
            className={`h-12 px-space-4 rounded-md bg-background border text-body-md text-text-primary outline-none ${
              errors.username ? "border-danger" : "border-border focus:border-brand-primary"
            }`}
            {...register("username", validationRules.username)}
          />
          {errors.username && (
            <span className="font-label text-label-sm text-danger">
              {errors.username.message}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-space-1.5">
          <label
            htmlFor="login-pw"
            className="font-label text-label-md text-text-primary"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="login-pw"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              className={`w-full h-12 pl-space-4 pr-12 rounded-md bg-background border text-body-md text-text-primary outline-none ${
                errors.password ? "border-danger" : "border-border focus:border-brand-primary"
              }`}
              {...register("password", {
                required: "Password is required.",
              })}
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

        <div className="flex justify-end">
          <Link
            href="/account/recover"
            className="font-label text-label-sm text-text-secondary hover:text-text-primary underline"
          >
            Forgot password? Use recovery code
          </Link>
        </div>

        <Button type="submit" size="xl" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="font-body text-body-sm text-text-secondary text-center border-t border-border pt-space-4">
        New to OpenVoice?{" "}
        <Link href="/register" className="text-text-primary font-label underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}
