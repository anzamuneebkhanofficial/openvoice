"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuGlobe as Globe,
} from "react-icons/lu";
import { toast } from "sonner";
import { CATEGORIES, LANGUAGES } from "@/lib/constants";
import { validationRules } from "@/lib/validators";
import { postsApi } from "@/lib/api";
import Button from "@/components/ui/Button";

export default function OpinionComposerForm({
  initialPost = null,
  onSuccess,
  onCancel,
  compact = false,
}) {
  const isEditing = Boolean(initialPost);
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (values) =>
      isEditing
        ? postsApi.update(initialPost.id, values)
        : postsApi.create(values),
    onSuccess: (saved) => {
      toast.success(isEditing ? "Opinion updated." : "Opinion published.");
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      if (isEditing) {
        queryClient.invalidateQueries({ queryKey: ["post", String(initialPost.id)] });
      }
      reset();
      onSuccess?.(saved);
    },
    onError: (err) => {
      toast.error(err.message || "Could not save opinion.");
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: initialPost?.title || "",
      categorySlug: initialPost?.categorySlug || CATEGORIES[0].slug,
      language: initialPost?.language || "en",
      content: initialPost?.content || "",
    },
  });

  useEffect(() => {
    if (initialPost) {
      reset({
        title: initialPost.title,
        categorySlug: initialPost.categorySlug,
        language: initialPost.language,
        content: initialPost.content,
      });
    }
  }, [initialPost, reset]);

  const contentValue = watch("content") || "";

  const onSubmit = async (values) => {
    await saveMutation.mutateAsync(values);
  };

  return (
    <form
      id="compose-form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-space-5"
    >
      <div className="p-space-3 rounded-md bg-surface-secondary border border-border flex items-center gap-space-2">
        <Globe className="w-4 h-4 text-text-primary shrink-0" strokeWidth={1.75} />
        <span className="font-label text-label-sm text-text-primary">
          Published opinions are public and visible to everyone on OpenVoice. Text only.
        </span>
      </div>

      <label className="flex flex-col gap-space-2">
        <span className="font-label text-label-md text-text-primary">Opinion title</span>
        <input
          type="text"
          placeholder="Add a title…"
          aria-invalid={Boolean(errors.title)}
          className={`h-12 px-space-4 rounded-md bg-background border text-title-md text-text-primary placeholder:text-text-secondary outline-none ${
            errors.title ? "border-danger" : "border-border focus:border-brand-primary"
          }`}
          {...register("title", validationRules.postTitle)}
        />
        {errors.title && (
          <span className="font-label text-label-sm text-danger">
            {errors.title.message}
          </span>
        )}
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-4">
        <label className="flex flex-col gap-space-2">
          <span className="font-label text-label-md text-text-primary">Category</span>
          <select
            className="h-11 px-space-3 rounded-md bg-background border border-border text-body-md text-text-primary outline-none focus:border-brand-primary"
            {...register("categorySlug", { required: "Select a category." })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-space-2">
          <span className="font-label text-label-md text-text-primary">Language</span>
          <select
            className="h-11 px-space-3 rounded-md bg-background border border-border text-body-md text-text-primary outline-none focus:border-brand-primary"
            {...register("language", { required: "Select a language." })}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-space-2">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-text-primary">
            Your perspective
          </span>
          <span className="font-label text-label-sm text-text-secondary tabular-nums">
            {contentValue.length}/4000
          </span>
        </div>
        <textarea
          rows={compact ? 5 : 7}
          placeholder="Explain your view…"
          aria-invalid={Boolean(errors.content)}
          className={`p-space-4 rounded-md bg-background border text-body-md text-text-primary placeholder:text-text-secondary outline-none resize-y ${
            errors.content ? "border-danger" : "border-border focus:border-brand-primary"
          }`}
          {...register("content", validationRules.postContent)}
        />
        {errors.content && (
          <span className="font-label text-label-sm text-danger">
            {errors.content.message}
          </span>
        )}
      </label>

      <div className="flex items-center justify-end gap-space-3 pt-space-3 border-t border-border">
        <Button variant="secondary" size="lg" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting
            ? isEditing
              ? "Saving…"
              : "Publishing…"
            : isEditing
            ? "Save changes"
            : "Publish opinion"}
        </Button>
      </div>
    </form>
  );
}
