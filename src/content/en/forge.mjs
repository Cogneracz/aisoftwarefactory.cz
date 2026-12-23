export const FORGE_EN = {
  meta: {
    title: "Forge from GitHub issue to tested code",
    description: "Forge connects a GitHub issue with code and tests. Try an optional prototype and trace the change back to the brief, review comments and results.",
  },
  hero: {
    mark: "forge",
    eyebrow: "Forge",
    tag: "Core",
    title: ["You approve the plan.", "Forge writes the code."],
    lead: "Forge coordinates AI agents from a GitHub issue to a pull request. Inspect the changes and test results, then decide what to merge.",
  },
  steps: {
    eyebrow: "Development in Forge",
    heading: "From brief to merge.",
    lead: "In interactive mode, the team reviews both the plan and the code. For routine work, you can approve selected steps in advance.",
    items: [
      { title: "The brief.", body: "Start with a GitHub issue. If the client only has access to a separate request repository, Intake opens an internal issue once the team accepts the request. The client follows the original.", screen: "forge-step-a" },
      { title: "A plan for approval.", body: "Anvil can compare the request with the code and ask about missing details. Forge records the plan in a CogneraSpec change proposal that links each requirement to tasks, tests and manual checks.", screen: "forge-plan" },
      { title: "Code and tests.", body: "Agents get the original brief, the team’s decisions and any approved prototype. They work on the code and tests in an isolated working copy.", screen: "forge-step-c" },
      { title: "Code review.", body: "Forge checks changes against the brief. After a fix, it can rerun failed and affected tests. See how each requirement was checked and what still needs attention.", screen: "forge-review" },
      { title: "Browser verification.", body: "Enable Temper to review scenarios in a real browser. Inspect screenshots at checkpoints and see any outstanding manual checks alongside the result.", screen: "forge-step-e" },
      { title: "Merge.", body: "The GitHub pull request shows the diff, review comments and check results. After the merge, Temper can verify the exact revision and Rivet can prepare a deployment plan.", screen: "forge-merge" },
    ],
  },
  prototype: {
    eyebrow: "Before development",
    heading: "Try the change first.",
    lead: ["In the ", { text: "invoice export example", href: "/en/#prototyp" }, ", switching one filter shows why it pays to agree on which invoices belong in the file."],
    items: [
      { title: "A prototype for the client", body: "Forge prepares a clickable design with sample data. Clients can open it locally, try the guided scenarios and save their feedback to a file." },
      { title: "Comments on the right version", body: "The team imports the file into Forge. If someone has changed the design since the review, Forge rejects the outdated feedback. The team decides what to revise." },
      { title: "One design for several issues", body: "You can link one approved version to multiple issues. Agents then work from the same design when they implement and review the interface." },
    ],
  },
  work: {
    eyebrow: "Managing development",
    heading: "When changes depend on each other.",
    lead: [
      { text: "Cognera Harness", page: "harness" },
      " chooses the agent for each development step. You can ", { text: "control Forge from any harness", href: "/en/harness/#operator" }, " with access to the Forge CLI or the private Supervisor API. Ask your agent which tests ran and what still needs your decision.",
    ],
    items: [
      { title: "Multiple issues", body: "Run independent tasks in a parallel batch. When an interface must come before the code that uses it, define the order in a chain." },
      { title: "Multiple repositories", body: "Map dependencies between repositories for an application with several services. Each service can have its own branch, tests and pull request." },
      { title: "Oversight", body: "Forge keeps a history of each run. Answer questions, put work on hold and release it from the web dashboard, the command line or Telegram." },
      { title: "Checking the whole change", body: "Trace results for a chain of tasks to the revision the team tested. For supported Go and Maven test runs, Forge also checks that the full required suite finished on that revision." },
      { title: "Fixed elsewhere", body: "If a colleague has already fixed the issue on another branch, link the stopped job to that solution. The original attempt stays in the history." },
      { title: "Lessons from fixes", body: "Turn a recurring defect into project advice. Define when it applies and how to check the result. After approval, Forge can suggest it on future tasks." },
    ],
  },
  closing: { heading: "Want to walk through one of your requests?", lead: "We can walk through a specific request and agree on how to tell when the work is done." },
};
