/** Fixed facts about the club. Everything here comes from the club's own Facebook page. */
export const SITE = {
  name: "FBA Business Society",
  short: "FBS",
  domain: "cufbs.com",
  url: "https://cufbs.com",
  tagline: "A platform for the students of FBA, University of Chittagong to build skills and shape future leaders.",
  faculty: "Faculty of Business Administration",
  university: "University of Chittagong",
  phone: "01518-904204",
  phoneHref: "tel:+8801518904204",
  email: "fbs.cu.official@gmail.com",
  facebook: "https://www.facebook.com/fbs.cu",
  timeZone: "Asia/Dhaka",
} as const;

export const FBS_POSTS = {
  governingBody: "https://www.facebook.com/media/set/?set=a.122104051881465974&type=3",
  inceptionDeadline: "https://www.facebook.com/photo/?fbid=122138486517465974",
  inceptionInterviews: "https://www.facebook.com/photo/?fbid=122139643281465974",
  inceptionRecap: "https://www.facebook.com/reel/2047561602560101/",
} as const;

export const INCEPTION_2026 = {
  slug: "recruitment-2026-inception",
  deadline: "2026-12-01T23:59:00+06:00",
  summary: "Registration closed on 1 December 2026 after a one-day extension. FBS posted the Inception 1.0 recap on 7 December.",
} as const;

export const GOVERNING_BODY_SESSION = "2026–27";

export interface NavItem {
  href: string;
  label: string;
}

/** Primary routes, in navigation order. */
export const NAV: readonly NavItem[] = [
  { href: "/events", label: "Events" },
  { href: "/seminars", label: "Seminars" },
  { href: "/blog", label: "Blog" },
  { href: "/teammates", label: "Teammates" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/resources", label: "Guides" },
  { href: "/gallery", label: "Gallery" },
  { href: "/panel", label: "Panel" },
];
