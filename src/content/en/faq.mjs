export const FAQ_EN = [
  {
    mark: "factory",
    q: "What is an AI software factory?",
    a: "Forge is Cognera’s AI software factory. It coordinates AI agents from a GitHub issue to a code change. The team can see the brief, decisions, test results and outstanding checks in one place.",
  },
  {
    mark: "rivet",
    q: "Who decides what gets merged and deployed?",
    a: "By default, a person decides. In Intake, the project owner can enable automatic merging of verified changes. Production requires separate approval. An explicit production policy can grant it in advance only if Temper passes and no blocking findings remain.",
  },
  {
    mark: "intake",
    q: "Do clients need access to the source code?",
    a: "No. Intake can receive requests through a separate GitHub repository without source code. Clients see status updates and questions there. The team works in the code repository.",
  },
  {
    mark: "anvil",
    q: "What if the brief is unclear?",
    a: "Anvil checks the request against the code and asks about missing details. Should a monthly export include unpaid invoices, for example? The answer informs the proposed brief and acceptance criteria.",
  },
  {
    mark: "forge",
    q: "Can we try the design before development?",
    a: "Yes. Forge can prepare a clickable prototype with sample data. Clients can try the scenarios without access to Forge and return a feedback file tied to the exact version they reviewed.",
  },
  {
    mark: "harness",
    q: "Do we have to switch to a new AI harness?",
    a: "No. Any harness with access to the Forge CLI or the private Supervisor API can control Forge. You can give instructions in one environment and have an agent write code in another. Cognera Harness chooses the coding agent for each step. An adapter lets Forge run an additional coding harness.",
  },
  {
    mark: "harness",
    q: "How does Cognera Harness choose an AI agent?",
    a: "For each step it considers the type of work, risk, quality requirements and available accounts. You can also choose an agent and model yourself. If no available option meets the rules, work waits.",
  },
  {
    mark: "temper",
    q: "What does a passing test tell us?",
    a: "Temper shows which browser scenarios passed and what it captured in screenshots. If the brief requires a manual check, Intake waits for a person to record the result before closing the request.",
  },
  {
    mark: "rivet",
    q: "How do we know which version is in production?",
    a: "In a connected project, Temper verifies a specific revision and Rivet prepares a plan for the target environment. After deployment, Rivet checks the running application. The history shows the result and the plan used.",
  },
  {
    mark: "bellows",
    q: "Do we need a finished brief?",
    a: "No. Bellows can research an opportunity and find sources first. If the evidence doesn’t support the idea, you can decide to stop before spending money on development.",
  },
  {
    mark: "marketing",
    q: "What can we measure after a release?",
    a: "Marketing connects a campaign to a specific goal. With GA4 connected, you can track visits from tagged links and actions taken by visitors. Missing data stays distinct from a measured zero.",
  },
  {
    mark: "factory",
    q: "Where does Forge run?",
    a: "Forge runs under one user account on a trusted computer or a private network. Clients can submit requests through GitHub and try prototypes on their own devices without needing access to that computer.",
  },
];
