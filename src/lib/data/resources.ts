import type { Resource } from "../types";

/** Prep guides. Written for FBA students; the panel can edit or replace them. */
export const RESOURCES: readonly Resource[] = [
  {
    slug: "build-a-cv-that-gets-the-interview",
    title: "Build a CV that gets you the interview",
    summary: "Your CV is your first impression. Here is how to make one page do the work.",
    readMinutes: 5,
    code: "CV",
    rating: "Essential",
    body: [
      { kind: "p", text: "Think of your CV as a personal inventory. Every skill and achievement adds value, but only if a reader can find it in the first ten seconds." },
      { kind: "h", text: "Keep it to one page" },
      { kind: "p", text: "As an undergraduate, one page is plenty. Recruiters for clubs, internships and competitions skim. Cut anything that does not prove a skill." },
      { kind: "h", text: "Lead with what you did, not where you were" },
      { kind: "list", items: [
        "Start each line with a verb: organised, analysed, pitched, led.",
        "Add a number wherever you can: 120 attendees, 3 sponsors, top 10 of 64 teams.",
        "Group club work, competitions and volunteering under Experience.",
      ] },
      { kind: "h", text: "Sections that work for FBA students" },
      { kind: "list", items: [
        "Name, phone, email, a LinkedIn or Facebook link that looks professional.",
        "Education: University of Chittagong, FBA, your major and session.",
        "Experience and competitions.",
        "Skills: Excel, presentation design, research, languages.",
      ] },
      { kind: "p", text: "Save it as a PDF named with your name, and check every link before you send it." },
    ],
  },
  {
    slug: "how-to-crack-a-business-case",
    title: "How to crack a business case",
    summary: "A repeatable way to read a case, frame the problem and build a deck under time pressure.",
    readMinutes: 6,
    code: "CASE",
    rating: "Strong buy",
    body: [
      { kind: "p", text: "Most case rounds reward clear thinking over clever slides. Use the same five moves every time." },
      { kind: "h", text: "The five moves" },
      { kind: "list", items: [
        "Read once for the story and once for the numbers. Underline the decision the client must make.",
        "Write the problem as one question. If the team cannot agree on it, stop and agree first.",
        "Split the problem into three or four parts that do not overlap.",
        "Back every recommendation with a number, a customer insight or a competitor move.",
        "End with an implementation plan: who does what, by when, at what cost.",
      ] },
      { kind: "h", text: "Divide the team early" },
      { kind: "p", text: "One person owns the numbers, one owns the research, one owns the deck. Everyone owns the storyline. Rehearse the opening minute until it is word-perfect." },
      { kind: "h", text: "What judges ask" },
      { kind: "list", items: [
        "What is the single biggest risk, and how would you reduce it?",
        "Where did this number come from?",
        "Why this option over the obvious alternative?",
      ] },
    ],
  },
  {
    slug: "walk-into-the-interview-ready",
    title: "Walk into the interview ready",
    summary: "What the FBS panel and most recruiters want to hear, and how to prepare in one evening.",
    readMinutes: 4,
    code: "INTV",
    rating: "Buy",
    body: [
      { kind: "p", text: "Interviews for clubs and internships test three things: do you know why you are here, can you work with people, and will you follow through." },
      { kind: "h", text: "Prepare three stories" },
      { kind: "list", items: [
        "A time you led or organised something.",
        "A time something went wrong and what you did next.",
        "A time you learned a new skill quickly.",
      ] },
      { kind: "h", text: "Know the society" },
      { kind: "p", text: "Read the board, the gallery and recent Facebook posts. Name an event you would like to work on and say what you would bring to it." },
      { kind: "h", text: "On the day" },
      { kind: "list", items: [
        "Arrive ten minutes early with a printed CV.",
        "Answer in under two minutes, then stop.",
        "Ask one real question at the end.",
      ] },
    ],
  },
];
