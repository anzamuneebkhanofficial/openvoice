"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { settingsApi } from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { validationRules } from "@/lib/validators";
import SettingsShell from "@/components/layout/SettingsShell";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";

export default function EditProfilePage() {
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();

  const updateProfileMutation = useMutation({
    mutationFn: (payload) => settingsApi.updateProfile(payload),
    onSuccess: (data) => {
      if (data?.user) setSession(data.user);
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      toast.success("Profile updated.");
    },
    onError: (err) => toast.error(err.message || "Could not update profile."),
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      displayName: currentUser?.displayName || "",
      bio: currentUser?.bio || "",
    },
  });

  useEffect(() => {
    if (currentUser) {
      reset({
        displayName: currentUser.displayName || "",
        bio: currentUser.bio || "",
      });
    }
  }, [currentUser, reset]);

  const previewName = watch("displayName");
  const previewBio = watch("bio") || "";

  const onSubmit = async (values) => {
    await updateProfileMutation.mutateAsync({
      displayName: values.displayName.trim(),
      bio: values.bio.trim(),
    });
  };

  return (
    <SettingsShell>
      <header>
        <h1 className="font-headline text-headline-md text-text-primary">
          Edit Profile
        </h1>
        <p className="font-body text-body-sm text-text-secondary mt-space-1">
          Update your optional display name and public biography.
        </p>
      </header>

      <section className="bg-surface border border-border rounded-lg p-space-5 flex items-center gap-space-4">
        <Avatar
          username={currentUser?.username || "OV"}
          displayName={previewName}
          seed={currentUser?.avatarSeed}
          size="lg"
        />
        <div className="min-w-0">
          <p className="font-title text-title-md text-text-primary truncate">
            {previewName || (currentUser ? `@${currentUser.username}` : "OpenVoice")}
          </p>
          <p className="font-label text-label-sm text-text-secondary">
            {currentUser ? `@${currentUser.username}` : ""}
          </p>
          {previewBio && (
            <p className="font-body text-body-sm text-text-secondary mt-space-1 line-clamp-2">
              {previewBio}
            </p>
          )}
        </div>
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="bg-surface border border-border rounded-lg p-space-6 flex flex-col gap-space-5"
      >
        <label className="flex flex-col gap-space-1.5">
          <span className="font-label text-label-md text-text-primary">
            Pseudonymous username
          </span>
          <input
            type="text"
            readOnly
            value={currentUser ? `@${currentUser.username}` : ""}
            className="h-11 px-space-4 rounded-md bg-surface-secondary border border-border text-body-md text-text-secondary cursor-not-allowed"
          />
          <span className="font-body text-body-sm text-text-secondary">
            Usernames stay persistent to keep public discussions consistent.
          </span>
        </label>

        <label className="flex flex-col gap-space-1.5">
          <span className="font-label text-label-md text-text-primary">
            Display name (optional)
          </span>
          <input
            type="text"
            className={`h-11 px-space-4 rounded-md bg-background border text-body-md text-text-primary outline-none ${
              errors.displayName
                ? "border-danger"
                : "border-border focus:border-brand-primary"
            }`}
            {...register("displayName", validationRules.displayName)}
          />
          {errors.displayName && (
            <span className="font-label text-label-sm text-danger">
              {errors.displayName.message}
            </span>
          )}
        </label>

        <label className="flex flex-col gap-space-1.5">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-text-primary">
              Biography (optional)
            </span>
            <span className="font-label text-label-sm text-text-secondary tabular-nums">
              {previewBio.length}/200
            </span>
          </div>
          <textarea
            rows={4}
            placeholder="Topics or perspectives you follow…"
            className={`p-space-3 rounded-md bg-background border text-body-md text-text-primary outline-none resize-y ${
              errors.bio ? "border-danger" : "border-border focus:border-brand-primary"
            }`}
            {...register("bio", validationRules.bio)}
          />
          {errors.bio && (
            <span className="font-label text-label-sm text-danger">
              {errors.bio.message}
            </span>
          )}
        </label>

        <div className="flex items-center justify-end gap-space-3 pt-space-2 border-t border-border">
          <Button variant="secondary" onClick={() => router.push("/profile")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </SettingsShell>
  );
}
