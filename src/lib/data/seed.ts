/** Confirmed public content for deployments without Supabase. */
import { GOVERNING_BODY_SESSION, INCEPTION_2026 } from "../site";
import type { ClubEvent, GalleryPhoto, PanelMember, SiteSettings } from "../types";

export const SEED_PANEL: readonly PanelMember[] = [
  ["shafaat-mahmud", "Shafaat Mahmud", "President"],
  ["muntasir-ahmed", "Muntasir Ahmed", "Vice President"],
  ["muntasir-tasin", "Muntasir Tasin", "Vice President"],
  ["sadman-sakib", "Sadman Sakib", "General Secretary"],
  ["ayesha-rowshan", "Ayesha Rowshan", "Joint Secretary"],
  ["touhidul-islam", "Touhidul Islam", "Organizing Secretary"],
].map(([id, name, role], order) => ({
  id, name, role, order, session: GOVERNING_BODY_SESSION, photo: `/photos/panel/${id}.webp`, sample: false,
}));

export const SEED_SETTINGS: SiteSettings = {
  season: "events",
  recruitment: {
    title: "Recruitment 2026",
    campaign: "Inception",
    status: "closed",
    opensAt: "2026-11-25T21:46:00+06:00",
    deadline: INCEPTION_2026.deadline,
    formUrl: null,
    summary: INCEPTION_2026.summary,
    steps: [
      "Register with the online form before the deadline.",
      "Bring a CV that shows your skills, experience and potential.",
      "Sit the interview with the FBS panel.",
      "Follow FBS for updates after the interview.",
    ],
  },
};

const photo = (name: string) => `/photos/bizsphere-${name}.webp`;

export const SEED_EVENTS: readonly ClubEvent[] = [
  {
    id: "evt-recruitment-2026",
    slug: INCEPTION_2026.slug,
    title: "Recruitment 2026: Inception",
    kind: "recruitment",
    startsAt: null,
    deadline: INCEPTION_2026.deadline,
    venue: "Online registration",
    summary: INCEPTION_2026.summary,
    body: "The 2026 intake opened on 25 November. FBS extended registration to 11:59 PM Dhaka time on 1 December and announced on 5 December that interview invitations had been emailed to shortlisted applicants.",
    registerUrl: null,
    coverImage: null,
    teamSize: null,
    concluded: true,
    sample: false,
  },
  {
    id: "evt-bizsphere",
    slug: "bizsphere-grand-finale",
    title: "Bizsphere Grand Finale",
    kind: "competition",
    startsAt: null,
    deadline: null,
    venue: "Faculty of Business Administration, University of Chittagong",
    summary: "Finalist teams pitched their strategy decks to a judging panel at the FBS desk.",
    body:
      "The grand finale of Bizsphere brought finalist teams on stage to present market positioning, the big idea and a 360-degree marketing strategy to the judges, with a full house watching from the gallery steps.",
    registerUrl: null,
    coverImage: photo("finale-group"),
    teamSize: "Teams",
    concluded: true,
    sample: false,
  },
];

const gallery = (name: string, alt: string, wide = false): GalleryPhoto => ({
  src: `/photos/bizsphere-${name}.webp`,
  thumb: `/photos/bizsphere-${name}-sm.webp`,
  alt,
  event: "Bizsphere Grand Finale",
  wide,
});

export const BIZSPHERE_GALLERY_LEAD = gallery("finale-group", "Bizsphere attendees pose behind the champion and runner-up placards", true);

export const SEED_GALLERY: readonly GalleryPhoto[] = [
  gallery("champion-trophy", "The winning team holds a trophy and the Champion placard"),
  gallery("audience-celebration", "Audience members applaud and celebrate in the tiered seating"),
  gallery("team-q-and-a", "Three finalists stand by the Q&A slide as one answers a question"),
  gallery("plaque-presentation", "Three people hold an appreciation plaque in front of the Bizsphere screen"),
  gallery("presenter-points-to-slide", "A presenter points to a slide about concert sponsorship"),
  gallery("audience-wide", "A full gallery of students watching the Bizsphere grand finale", true),
  gallery("bizsphere-presenter", "A finalist presenting in front of the Bizsphere screen"),
  gallery("judges-desk", "Judges at the FBS desk scoring a presentation"),
  gallery("finalist-team", "Finalists in white shirts waiting for their turn", true),
  gallery("big-idea", "A presenter introducing the big idea slide"),
  gallery("marketing-strategy", "A presenter walking through a 360-degree marketing strategy"),
  gallery("judges-panel", "The judging panel at the FBS desk"),
  gallery("audience-rows", "Rows of students on the seminar room steps", true),
  gallery("presenter-landscape", "A presenter explaining a competitor landscape"),
  gallery("mascot-mask", "A red mask on the stage table, a running joke of the finale"),
  gallery("bizsphere-screen", "Presenter beside the Bizsphere Grand Finale title screen"),
  gallery("portrait-moody", "A finalist checking notes before going on stage"),
];
