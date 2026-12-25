"use client";

import { usePathname } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LuThumbsDown as ThumbsDown,
  LuThumbsUp as ThumbsUp,
} from "react-icons/lu";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUIStore } from "@/stores/useUIStore";
import { postsApi } from "@/lib/api";
import Button from "@/components/ui/Button";

export default function VoteControls({ post, onVoted, size = "sm" }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const openOverlay = useUIStore((s) => s.openOverlay);

  const voteMutation = useMutation({
    mutationFn: (value) => postsApi.vote(post.id, value),
    onSuccess: (data) => {
      const next = data?.userVote ?? data;
      if (next === "AGREE") toast.success("Voted Agree.");
      else if (next === "DISAGREE") toast.success("Voted Disagree.");
      else toast("Vote removed.");
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["post", String(post.id)] });
      queryClient.invalidateQueries({ queryKey: ["profile-posts"] });
      onVoted?.(next);
    },
    onError: (err) => {
      toast.error(err.message || "Could not record your vote.");
    },
  });

  const handleVote = (value) => {
    if (!isAuthenticated) {
      openOverlay("authGate", {
        returnTo: pathname || `/posts/${post.id}`,
        message: "Sign in or create a pseudonymous account to cast an Agree or Disagree vote.",
      });
      return;
    }
    voteMutation.mutate(value);
  };

  const agreeActive = post.userVote === "AGREE";
  const disagreeActive = post.userVote === "DISAGREE";

  return (
    <div className="flex items-center gap-space-2">
      <Button
        variant={agreeActive ? "agree-active" : "agree"}
        size={size}
        disabled={voteMutation.isPending}
        aria-pressed={agreeActive}
        onClick={() => handleVote("AGREE")}
      >
        <ThumbsUp className="w-4 h-4 text-agree" strokeWidth={1.85} aria-hidden="true" />
        <span>Agree</span>
      </Button>
      <Button
        variant={disagreeActive ? "disagree-active" : "disagree"}
        size={size}
        disabled={voteMutation.isPending}
        aria-pressed={disagreeActive}
        onClick={() => handleVote("DISAGREE")}
      >
        <ThumbsDown className="w-4 h-4 text-disagree" strokeWidth={1.85} aria-hidden="true" />
        <span>Disagree</span>
      </Button>
    </div>
  );
}
