/**
 * Roles shown in the Experience section, each one drawn as a boarding pass.
 * Content comes from the resume. `route` and `flight` are just for the ticket's fun.
 */
export type Stat = { value: number; prefix?: string; suffix?: string; label: string };

export type Role = {
  company: string;
  via?: string;
  title: string;
  dates: string;
  location: string;
  summary: string;
  /** big words on the ticket: what the work went from and to */
  route: { from: string; to: string };
  flight: string;
  /** ticket colours: the strip runs from the first to the second. White text sits on both. */
  colors: [string, string];
  /** the first stat is printed on the stub, the rest on the slip underneath */
  stats: Stat[];
  points: string[];
  stack: string[];
};

export const ROLES: Role[] = [
  {
    company: "CoTriplyy",
    title: "AI Product Engineering Intern",
    dates: "Jan – Mar 2026",
    location: "Toronto, ON",
    summary: "Helped launch an AI-powered travel concierge, from flight search to checkout.",
    route: { from: "Search", to: "Checkout" },
    flight: "CT 300",
    colors: ["#d9532c", "#bf2f58"],
    stats: [
      { value: 300, suffix: "+", label: "airlines searchable" },
      { value: 100, suffix: "%", label: "payment success in testing" },
      { value: 20, suffix: "+", label: "QA scenarios run" },
    ],
    points: [
      "Connected live flight search across 300+ airlines with the Duffel API.",
      "Built a CAD and USD checkout on Stripe, tested with 50+ sandbox payments.",
      "Tested the chat, booking and confirmation emails, and fixed the bugs I found.",
    ],
    stack: ["Duffel API", "Stripe API", "Resend", "Conversational AI"],
  },
  {
    company: "Wayfair",
    via: "via Extern",
    title: "AI Automation Extern",
    dates: "Jan – Mar 2026",
    location: "Toronto, ON",
    summary: "Built AI pipelines that turn messy market and competitor data into ready-to-use reports.",
    route: { from: "Hours", to: "<1 min" },
    flight: "WF 004",
    colors: ["#6a5ae0", "#4636a3"],
    stats: [
      { value: 4, label: "AI workflows shipped" },
      { value: 1, prefix: "<", suffix: " min", label: "to get insights (was hours)" },
      { value: 6, label: "competitor releases tracked a month" },
    ],
    points: [
      "Built 4 automated workflows in n8n and Docker, using Gemini and Mistral.",
      "Combined Amazon data, social trends and AI image generation in one pipeline.",
      "Made an agent that writes reports and fills in Google Sheets and Slides by itself.",
    ],
    stack: ["n8n", "Docker", "Gemini", "Mistral", "HuggingFace", "JavaScript", "Google Sheets/Slides"],
  },
];
