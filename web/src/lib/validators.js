export const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;
export const RECOVERY_CODE_REGEX = /^OV-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i;

export const validationRules = {
  username: {
    required: "Username is required.",
    minLength: { value: 3, message: "Use at least 3 characters." },
    maxLength: { value: 24, message: "Use 24 characters or fewer." },
    pattern: {
      value: USERNAME_REGEX,
      message: "Use 3–24 lowercase letters, numbers, or underscores.",
    },
  },
  password: {
    required: "Password is required.",
    minLength: {
      value: 12,
      message: "Password must be at least 12 characters.",
    },
    maxLength: { value: 128, message: "Password is too long." },
  },
  recoveryCode: {
    required: "Recovery code is required.",
    pattern: {
      value: RECOVERY_CODE_REGEX,
      message: "Enter your recovery code in the format OV-XXXX-XXXX-XXXX.",
    },
  },
  postTitle: {
    required: "Opinion title is required.",
    minLength: { value: 10, message: "Title must be at least 10 characters." },
    maxLength: { value: 180, message: "Keep the title under 180 characters." },
  },
  postContent: {
    required: "Please explain your perspective.",
    minLength: { value: 20, message: "Add at least 20 characters of context." },
    maxLength: { value: 4000, message: "Keep your opinion under 4,000 characters." },
  },
  commentContent: {
    required: "Write a comment before posting.",
    minLength: { value: 2, message: "Comment is too short." },
    maxLength: { value: 1500, message: "Keep comments under 1,500 characters." },
  },
  displayName: {
    maxLength: { value: 40, message: "Display name must be 40 characters or fewer." },
  },
  bio: {
    maxLength: { value: 200, message: "Biography must be 200 characters or fewer." },
  },
};
