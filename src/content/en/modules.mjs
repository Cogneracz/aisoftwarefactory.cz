/** The optional modules in the same order as the Czech directory. */
export const MODULES_EN = [
  {
    slug: "intake",
    name: "Intake",
    role: "Requests",
    line: "Connect a client request to internal issues on GitHub.",
    headline: "The client follows a single request.",
    body: "A bug report or feature request can come from a separate repository that contains no source code. Clients get questions and status updates there without needing access to Forge.",
    steps: [
      { title: "Intake", body: "When a client replies, you can refresh the request from GitHub immediately. Once the team accepts it, Intake opens an internal issue. Anvil can suggest how to split the work." },
      { title: "Development", body: "Forge runs independent tasks in parallel and dependent tasks in sequence. The team can check the combined result against the original request." },
      { title: "Acceptance", body: "With an environment connected, Temper verifies the release and Rivet handles deployment. Required manual checks stay open until a person records the result." },
    ],
    link: { page: "forge", text: "How Forge handles a request" },
  },
  {
    slug: "bellows",
    name: "Bellows",
    role: "Research",
    line: "Trace a proposal back to the sources behind it.",
    headline: "Follow a claim to its source.",
  },
  {
    slug: "anvil",
    name: "Anvil",
    role: "Spec",
    line: "Check the brief against the code and define how to verify the result.",
    headline: "Resolve conflicting requirements early.",
  },
  {
    slug: "temper",
    name: "Temper",
    role: "Verify",
    line: "Run scenarios in a browser and see what still needs a human check.",
    headline: "See where a test passed or failed.",
  },
  {
    slug: "rivet",
    name: "Rivet",
    role: "Deploy",
    line: "Tie the deployment plan to a tested version and check it after release.",
    headline: "Which version is actually running?",
  },
  {
    slug: "marketing",
    name: "Marketing",
    role: "Campaigns",
    line: "Connect market research, editorial approval and campaign results.",
    headline: "How did customers respond to the release?",
    body: "When you announce a feature, build a campaign from approved sources. Compare public posts by topic or brand and choose a measurable goal.",
    steps: [
      { title: "Plan", body: "Choose an audience and a goal. Use the calculator to estimate the cost of generating images and video clips." },
      { title: "Publish", body: "Review the exact copy, image and schedule for a connected LinkedIn account. Editing the post requires fresh approval." },
      { title: "Measure", body: "Connect Search Console and GA4 to see how people find your site and which actions they take after following a campaign link." },
    ],
    link: { page: "harness", text: "How agents work across modules" },
  },
];

export const MODULES_PAGE_EN = {
  meta: {
    title: "Forge modules for software delivery",
    description: "Six optional Forge modules connect GitHub requests, research, specifications, browser tests, deployment and product marketing.",
  },
  hero: {
    eyebrow: "Forge modules",
    title: ["One core.", "Six optional modules."],
    lead: ["Enable the modules your project needs in ", { text: "Forge", page: "forge" }, ". ", { text: "Cognera Harness", page: "harness" }, " is part of the core. It connects the environments your AI agents work in."],
  },
  projects: {
    eyebrow: "Sharing projects",
    heading: "What do the modules share?",
    lead: "Choose which modules to connect for each project. You can link work already in progress and keep its history.",
    items: [
      { title: "Compare existing records", body: "Forge shows where the project already exists and which details differ. If several records match, you choose the right one." },
      { title: "Link only the projects you select", body: "Anvil, Bellows, Temper and Rivet keep their own settings and history. A standalone project, such as a website test in Temper, can stay in that module alone." },
      { title: "Reuse the same repository", body: "Bellows and Rivet can work with the repository checkout registered in Forge. Linking it to Rivet does not trigger a deployment." },
    ],
  },
  indexLabel: "Modules on this page",
  moreLabel: (name, slug) => slug === "harness" ? "Harness on cognera.cz" : `More about the ${name} module on cognera.cz`,
  closing: { heading: "Where would you start?", lead: "Bring a feature request or a scenario you test by hand to the demo." },
};
