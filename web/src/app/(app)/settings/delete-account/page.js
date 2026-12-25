"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import Button from "@/components/ui/Button";

export default function DeleteAccountPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((s) => s.clearSession);
  const setAccountDeletionRedirect = useAuthStore(
    (s) => s.setAccountDeletionRedirect
  );

  const deleteMutation = useMutation({
    mutationFn: (password) => settingsApi.deleteAccount(password),
    onSuccess: () => {
      setAccountDeletionRedirect(true);
      queryClient.clear();
      toast.success("Account deleted");
      router.replace("/");
      clearSession();
    },
    onError: (err) => toast.error(err.message || "Could not delete account."),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { password: "", confirmation: "" },
  });

  const onSubmit = async (values) => {
    await deleteMutation.mutateAsync(values.password);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-background text-text-primary p-space-4 py-space-10">
      <section
        aria-labelledby="delete-account-title"
        className="w-full max-w-lg mx-auto bg-surface border border-danger rounded-xl p-space-6 md:p-space-8 flex flex-col gap-space-6"
      >
        <header className="flex flex-col gap-space-2">
          <Link
            href="/settings/account"
            className="font-label text-label-md text-text-secondary hover:text-text-primary self-start"
          >
            ← Back to Account Settings
          </Link>
          <h1 id="delete-account-title" className="font-headline text-headline-md text-danger">
            Delete your OpenVoice account
          </h1>
          <p className="font-body text-body-md text-text-secondary">
            This permanently deletes your account, posts, comments and replies,
            including replies others wrote under them. This cannot be undone.
          </p>
        </header>

        <ul className="flex flex-col gap-space-2 bg-danger-surface border border-danger rounded-lg p-space-5 font-body text-body-sm text-on-danger-surface">
          <li>• Your profile, password, sessions, recovery codes and votes are deleted.</li>
          <li>• Your posts and all comments, replies and votes on those posts are deleted.</li>
          <li>• Your comments and all replies beneath them on other posts are deleted.</li>
          <li>• Your follows, blocks, notifications and related reports are deleted.</li>
          <li>• Existing backups or infrastructure logs may retain data until their retention period expires.</li>
        </ul>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-space-4"
        >
          <label className="flex flex-col gap-space-2">
            <span className="font-label text-label-md text-text-primary">
              Enter your password to continue
            </span>
            <input
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              className={`h-11 px-space-4 rounded-md bg-background border text-body-md text-text-primary outline-none ${
                errors.password
                  ? "border-danger"
                  : "border-border focus:border-danger"
              }`}
              {...register("password", {
                required: "Enter your current password.",
              })}
            />
            {errors.password && (
              <span className="font-label text-label-sm text-danger">
                {errors.password.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-space-2">
            <span className="font-label text-label-md text-text-primary">
              Type <strong>DELETE</strong> to confirm
            </span>
            <input
              type="text"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(errors.confirmation)}
              className={`h-11 px-space-4 rounded-md bg-background border text-body-md text-text-primary outline-none ${
                errors.confirmation
                  ? "border-danger"
                  : "border-border focus:border-danger"
              }`}
              {...register("confirmation", {
                required: "Type DELETE to confirm account deletion.",
                validate: (val) =>
                  val === "DELETE" || "Please type DELETE exactly to confirm.",
              })}
            />
            {errors.confirmation && (
              <span className="font-label text-label-sm text-danger">
                {errors.confirmation.message}
              </span>
            )}
          </label>

          <div className="flex items-center justify-end gap-space-3 pt-space-2 border-t border-border">
            <Link
              href="/settings/account"
              className="h-11 px-space-5 inline-flex items-center rounded-md border border-border bg-surface hover:bg-surface-secondary font-label text-label-lg text-text-primary"
            >
              Cancel
            </Link>
            <Button
              variant="danger"
              size="lg"
              type="submit"
              disabled={isSubmitting || deleteMutation.isPending}
            >
              Delete account permanently
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
