export type Season = "recruitment" | "events";

export type RecruitmentStatus = "upcoming" | "open" | "interviews" | "closed";

export interface RecruitmentInfo {
  title: string;
  campaign: string;
  status: RecruitmentStatus;
  opensAt: string | null;
  deadline: string | null;
  formUrl: string | null;
  summary: string;
  steps: readonly string[];
}

export interface SiteSettings {
  season: Season;
  recruitment: RecruitmentInfo;
}

export type EventKind = "competition" | "workshop" | "session" | "social" | "recruitment";

export interface ClubEvent {
  id: string;
  slug: string;
  title: string;
  kind: EventKind;
  /** ISO start time, null when the panel has not fixed a date yet. */
  startsAt: string | null;
  /** ISO registration deadline, if registration closes before the event. */
  deadline: string | null;
  venue: string | null;
  summary: string;
  body: string;
  registerUrl: string | null;
  coverImage: string | null;
  teamSize: string | null;
  /** True once the event has happened, even when its exact date was never recorded. */
  concluded: boolean;
  /** True for demonstration rows the panel must replace before launch. */
  sample: boolean;
}

export interface PanelMember {
  id: string;
  name: string;
  role: string;
  session: string | null;
  photo: string | null;
  order: number;
  sample: boolean;
}

export interface MemberProfile {
  id: string;
  fullName: string;
  session: string | null;
  major: string | null;
  bio: string | null;
  skills: readonly string[];
  avatarUrl: string | null;
  lookingForTeam: boolean;
  facebookUrl: string | null;
}

export interface TeammatePost {
  id: string;
  authorId: string;
  authorName: string;
  authorSession: string | null;
  competition: string;
  rolesNeeded: readonly string[];
  note: string;
  contact: string;
  createdAt: string;
  sample: boolean;
}

export interface Achievement {
  id: string;
  holder: string;
  title: string;
  event: string;
  placing: string;
  points: number;
  year: number;
  sample: boolean;
}

export interface LeaderboardRow {
  holder: string;
  points: number;
  wins: number;
  latest: string;
  sample: boolean;
}

export interface Resource {
  slug: string;
  title: string;
  summary: string;
  readMinutes: number;
  /** Short code shown large on the report card, e.g. "CV". */
  code: string;
  /** The panel's one-word verdict on how useful the guide is. */
  rating: string;
  body: readonly ResourceBlock[];
}

export type ResourceBlock =
  | { kind: "p"; text: string }
  | { kind: "h"; text: string }
  | { kind: "list"; items: readonly string[] };

export interface GalleryPhoto {
  src: string;
  thumb: string;
  alt: string;
  event: string;
  wide: boolean;
}
