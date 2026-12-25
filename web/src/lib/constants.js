export const CATEGORIES = [
  {
    slug: "public-services",
    name: "Public Services",
    description:
      "Transit, healthcare access, municipal infrastructure, libraries, and essential civic services.",
    icon: "train",
  },
  {
    slug: "technology",
    name: "Technology",
    description:
      "Digital infrastructure, privacy engineering, open-source software, AI governance, and online life.",
    icon: "cpu",
  },
  {
    slug: "education",
    name: "Education",
    description:
      "Schools, universities, vocational training, curriculum policy, and lifelong learning.",
    icon: "graduation-cap",
  },
  {
    slug: "economy",
    name: "Economy",
    description:
      "Housing affordability, labor markets, trade, public budgets, and sustainable growth.",
    icon: "landmark",
  },
  {
    slug: "society",
    name: "Society",
    description:
      "Community norms, media literacy, urban living, accessibility, and intergenerational perspectives.",
    icon: "users",
  },
  {
    slug: "environment",
    name: "Environment",
    description:
      "Energy transitions, climate adaptation, waste reduction, water systems, and urban ecology.",
    icon: "leaf",
  },
];

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "ar", label: "Arabic" },
];

export const REPORT_REASONS = [
  "Harassment or threats",
  "Spam or automated flooding",
  "Impersonation",
  "Doxxing or private information",
  "Unlawful content",
];

export function getCategoryBySlug(slug) {
  return CATEGORIES.find((c) => c.slug === slug) || null;
}
