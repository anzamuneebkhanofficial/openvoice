"use client";

import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { validationRules } from "@/lib/validators";
import SettingsShell from "@/components/layout/SettingsShell";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

export default function SecuritySessionsPage() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { data: sessions = [] } = useQuery({
    queryKey: ["sessions"],
    queryFn: () => settingsApi.listSessions(),
    enabled: isAuthenticated,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPw = watch("newPassword");

  const changePasswordMutation = useMutation({
    mutationFn: (payload) => settingsApi.changePassword(payload),
    onSuccess: () => {
      reset();
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Password updated and other sessions revoked.");
    },
    onError: (err) => toast.error(err.message || "Could not update password."),
  });

  const revokeSessionMutation = useMutation({
    mutationFn: (id) => settingsApi.revokeSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Session revoked.");
    },
  });

  const revokeOthersMutation = useMutation({
    mutationFn: () => settingsApi.revokeOtherSessions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Logged out of all other sessions.");
    },
  });

  const onUpdatePassword = async (values) => {
    await changePasswordMutation.mutateAsync({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    });
  };

  const revokeSession = (id) => revokeSessionMutation.mutate(id);

  const revokeOthers = () => revokeOthersMutation.mutate();

  const otherCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <SettingsShell>
      <header>
        <h1 className="font-headline text-headline-md text-text-primary">
          Security and sessions
        </h1>
        <p className="font-body text-body-sm text-text-secondary mt-space-1">
          Change your password, review your recovery code, and manage active sessions.
        </p>
      </header>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-4">
        <h2 className="font-title text-title-md text-text-primary">
          Change password
        </h2>
        <form
          onSubmit={handleSubmit(onUpdatePassword)}
          noValidate
          className="flex flex-col gap-space-3"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-text-primary">
              Current password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.currentPassword)}
              className={`h-11 px-space-4 rounded-md bg-background border text-body-md outline-none ${
                errors.currentPassword
                  ? "border-danger"
                  : "border-border focus:border-brand-primary"
              }`}
              {...register("currentPassword", {
                required: "Current password is required.",
              })}
            />
            {errors.currentPassword && (
              <span className="font-label text-label-sm text-danger">
                {errors.currentPassword.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-text-primary">
              New password (at least 12 characters)
            </span>
            <input
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.newPassword)}
              className={`h-11 px-space-4 rounded-md bg-background border text-body-md outline-none ${
                errors.newPassword
                  ? "border-danger"
                  : "border-border focus:border-brand-primary"
              }`}
              {...register("newPassword", validationRules.password)}
            />
            {errors.newPassword && (
              <span className="font-label text-label-sm text-danger">
                {errors.newPassword.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-text-primary">
              Confirm new password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              className={`h-11 px-space-4 rounded-md bg-background border text-body-md outline-none ${
                errors.confirmPassword
                  ? "border-danger"
                  : "border-border focus:border-brand-primary"
              }`}
              {...register("confirmPassword", {
                required: "Please confirm your new password.",
                validate: (val) => val === newPw || "Passwords do not match.",
              })}
            />
            {errors.confirmPassword && (
              <span className="font-label text-label-sm text-danger">
                {errors.confirmPassword.message}
              </span>
            )}
          </label>

          <Button type="submit" disabled={isSubmitting} className="self-start mt-1">
            {isSubmitting ? "Updating…" : "Update password"}
          </Button>
        </form>
      </section>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-4">
        <div className="flex flex-wrap items-center justify-between gap-space-3">
          <h2 className="font-title text-title-md text-text-primary">
            Active sessions
          </h2>
          {otherCount > 0 && (
            <Button variant="secondary" size="sm" onClick={revokeOthers}>
              Log out other sessions
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-space-3">
          {sessions.map((sess) => (
            <div
              key={sess.id}
              className="p-space-4 rounded-md bg-background border border-border flex flex-wrap items-center justify-between gap-space-3"
            >
              <div>
                <p className="font-label text-label-lg text-text-primary flex items-center gap-space-2">
                  <span>{sess.label}</span>
                  {sess.isCurrent && <Badge variant="accent">Current</Badge>}
                </p>
                <p className="font-body text-body-sm text-text-secondary mt-0.5">
                  {sess.detail}
                </p>
              </div>
              {!sess.isCurrent && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => revokeSession(sess.id)}
                >
                  Revoke
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface border border-border rounded-lg p-space-6 flex flex-wrap items-center justify-between gap-space-3">
        <div>
          <h2 className="font-title text-title-md text-text-primary">
            Recovery code status
          </h2>
          <p className="font-body text-body-sm text-text-secondary mt-0.5">
            Configured at registration. The code is never displayed again.
          </p>
        </div>
        <Badge variant="success">Configured</Badge>
      </section>
    </SettingsShell>
  );
}
