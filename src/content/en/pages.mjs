/** English site links, home page, story captions and operator details. */
import { LEGAL_FRAGMENTS } from "../../i18n/index.mjs";
import { CHAPTERS_EN } from "../film-chapters.mjs";
import { GITHUB_PRIVACY, MICROSOFT_PRIVACY, CLARITY_PROJECT_ID, CLOUDFLARE_ANALYTICS_TOKEN, CLOUDFLARE_PRIVACY } from "../site.mjs";

export const ACTION_EN = { label: "Book a demo", href: "https://cognera.cz/en#contact-form" };

export const COGNERA_EN = {
  home: "https://cognera.cz/en",
  references: "https://cognera.cz/en/references",
  privacy: "https://cognera.cz/en/privacy",
  product: (slug) => `https://cognera.cz/en/products/${slug}`,
  reference: (slug) => `https://cognera.cz/en/references/${slug}`,
};

export const IMPRINT_EN =
  "Cognera s.r.o., Panská 571, 391 55 Chýnov, company ID (IČO) 23743514, VAT ID (DIČ) CZ23743514. The company is registered in the commercial register kept by the Regional Court in České Budějovice, section C, insert 35720.";

export const HOME_EN = {
  meta: {
    title: "AI software factory | Forge by Cognera",
    description: "Forge is Cognera’s AI software factory. It coordinates agents across the AI harnesses you already use, from brief and prototype to testing and deployment.",
  },
  hero: {
    title: ["From an idea", "to a working app."],
    lead: ["Forge coordinates AI agents from the initial brief to deployment. ", { text: "Cognera Harness", page: "harness" }, " connects the environments your agents already use. You can ", { text: "control Forge through your own agent", href: "/en/harness/#operator" }, "."],
  },
  promo: {
    chapters: CHAPTERS_EN,
    heading: "Forge in one minute",
    description: "How do you stop a second export attempt from creating a duplicate PDF? Watch Forge take one request through development, testing and deployment.",
    download: "Download the film",
  },
  tagline: ["Agents handle the routine work.", "Senior engineers watch over the architecture.", "Where a decision is needed, the factory waits for a person."],
  proof: {
    eyebrow: "At Cognera",
    heading: "A factory we work in ourselves.",
    body: "Forge was made in our workshop, and we use it for our own work. Agents write the code, and senior engineers decide on the architecture.",
    link: { label: "Cognera case studies", cognera: "references" },
  },
  faqHeading: "Common questions",
  closing: { heading: "What would you like to change in your app?", lead: "See how Forge takes a request from your project through to a tested change. Choose a time with our team via cognera.cz." },
};

export const LINE_EN = {
  eyebrow: "Line",
  heading: "Which decisions are yours?",
  intro: ["Follow five steps from research to deployment. This team uses Forge and four of its ", { text: "six optional modules", page: "modules" }, ". ", { text: "Cognera Harness", page: "harness" }, " selects the agents for each step."],
  lead: "See how a team can take an idea through research, development, browser tests and deployment with Forge.",
  label:
    "The camera moves along the Forge line. Behind each object, the real screen rises: Bellows, Anvil, Forge, Temper, and Rivet. At the end, all five stand on the shared foundation of Cognera Harness.",
  steps: [
    { slug: "bellows", name: "Bellows", role: "Research", does: "Finds what’s worth building.", decides: "Choose an idea backed by evidence." },
    { slug: "anvil", name: "Anvil", role: "Spec", does: "Clarifies the spec before any code is written.", decides: "Approve changes to the brief." },
    { slug: "forge", name: "Forge", role: "Build", does: "Turns a spec into finished, verified code.", decides: "You decide what gets merged." },
    { slug: "temper", name: "Temper", role: "Verify", does: "Tests a scenario in a browser.", decides: "Compare screenshots before you approve." },
    { slug: "rivet", name: "Rivet", role: "Deploy", does: "Deploys only a verified, approved version.", decides: "Review the release and its target." },
  ],
  base: { slug: "harness", name: "Cognera Harness", role: "Foundation", headline: "A shared foundation for Forge and its modules.", does: "Let Harness choose or set the agent yourself." },
  stills: [
    "The bellows, and behind them a screen of evidence from the web with three verified sources.",
    "The anvil, and behind it a screen with two answered questions about an invoice export.",
    "Forge tiles on a steel rail, and behind them a plan with its tasks checked off.",
    "Temper tiles, and behind them a monthly export scenario that passed in the browser.",
    "The rivet on the plates, and behind it a deployment screen with the status Verified.",
    "All five objects in a row on the shared glass pane of Cognera Harness.",
  ],
};

export const ASSEMBLY_EN = {
  eyebrow: "Modules",
  heading: "Development and testing in Forge.",
  lead: "Forge is the core of the factory. Its modules add research, specs, verification, and deployment, and they all stand on a shared foundation.",
  label:
    "Forge stands alone on its piece of a glass bench. As the page scrolls, Anvil, Temper, Bellows, and Rivet arrive one by one, each with its piece of the bench. At the end, the whole line stands on its shared foundation.",
  stills: [
    "The Forge mark above a glowing bar, alone on its piece of the glass bench.",
    "The anvil for Anvil now stands to the left of Forge.",
    "The Temper mark now stands to the right of Forge.",
    "The bellows for Bellows now stand at the left end of the line.",
    "The rivet for Rivet now stands at the right end of the line.",
    "The whole line on its shared glass bench: the bellows, the anvil, the Forge mark, the Temper mark, and the rivet.",
  ],
  link: { label: "All modules", page: "modules" },
};

export const LEGAL_EN = {
  meta: {
    title: "Operator and privacy",
    description: "Who operates aisoftwarefactory.cz, how your visit data is used, and how to change your analytics consent.",
  },
  heading: ["Operator and privacy"],
  lead: "Who runs this site and what happens to your data when you visit.",
  sections: [
    {
      id: LEGAL_FRAGMENTS.operator.en,
      heading: "Operator",
      paragraphs: [[`The website aisoftwarefactory.cz is operated by ${IMPRINT_EN}`], ["You can write to us ", { text: "through the form on cognera.cz", href: ACTION_EN.href }, "."]],
    },
    {
      id: LEGAL_FRAGMENTS.privacy.en,
      heading: "Privacy",
      list: [
        ...(CLARITY_PROJECT_ID ? [
          ["Microsoft Clarity loads only with your consent. It uses analytics cookies and records clicks, scrolling and session replays. Read the ", { text: "Microsoft Privacy Statement", href: MICROSOFT_PRIVACY }, " for more details."],
          ["Your browser remembers your choice for up to 180 days. You can change it under Analytics settings in the footer. We do not use advertising analytics."],
        ] : [
          ["The site stores no analytics cookies."],
          ["It does not measure visits or show advertising."],
        ]),
        ...(CLOUDFLARE_ANALYTICS_TOKEN ? [
          ["Cloudflare Web Analytics counts visits. It stores no cookies or anything else on your device and does not track individual visitors. Read the ", { text: "Cloudflare Privacy Policy", href: CLOUDFLARE_PRIVACY }, " for more details."],
        ] : []),
        ["Fonts and images load directly from this domain."],
        ["The site runs on GitHub Pages. On each visit, it logs the visitor’s IP address for security purposes. GitHub gives the details in its ", { text: "privacy statement", href: GITHUB_PRIVACY }, "."],
        ["The form for booking a demo is on cognera.cz. How Cognera handles the data from the form is described in its ", { text: "Privacy policy", href: COGNERA_EN.privacy }, "."],
      ],
    },
  ],
};
