export const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  displayName: true,
  bio: true,
  avatarSeed: true,
  followApprovalRequired: true,
  createdAt: true,
};

export const SELF_USER_SELECT = {
  ...PUBLIC_USER_SELECT,
  isDeleted: true,
  updatedAt: true,
};

export const CATEGORY_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  icon: true,
};
