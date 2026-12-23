export const HARNESS_EN = {
  meta: {
    title: "Cognera Harness connects AI agent harnesses",
    description: "Cognera Harness selects a coding agent for each step. Control Forge from any harness with access to the Forge CLI or the private Supervisor API.",
  },
  hero: {
    mark: "harness",
    eyebrow: "Cognera Harness",
    title: ["Connect the harnesses", "you already use."],
    lead: ["A harness is the environment an AI agent works in. Cognera Harness is the modular coordination layer in ", { text: "Forge", page: "forge" }, ". It selects a connected harness for each step. You can add your own through an adapter."],
  },
  integrations: {
    label: "Supported harnesses",
    example: "Example routing",
    build: "Write code",
    review: "Review code",
    custom: "Your harness",
    link: "How to connect another harness",
  },
  adapter: {
    eyebrow: "Modular architecture",
    heading: "How do you add a coding harness?",
    lead: ["An adapter lets Forge run a coding agent in another harness, including one your team built. If you only want to ", { text: "control Forge through your agent", href: "#operator" }, ", CLI or private API access is enough."],
    items: [
      { title: "An adapter for your harness", body: "The adapter tells Forge how to check availability and start an agent in the harness. It can also report supported models and operations." },
      { title: "Connecting it to Forge", body: "An administrator registers the adapter as a trusted plugin. After Forge restarts, the team can select it for implementation work." },
      { title: "Rules for each step", body: "Available operations vary by integration. For example, a review that needs read-only access requires a built-in harness that supports that restriction." },
    ],
  },
  selection: {
    heading: "How does Harness select an agent?",
    lead: ["In automatic mode, Harness makes a decision before each step runs. The preview in settings shows how the rules would apply to a sample task. ", { text: "Watch automatic and manual selection at 0:08", href: "/en/video/?t=8" }],
    items: [
      { title: "What the task needs", body: "Harness considers the type of work, its complexity, the risk and the amount of context. For a clickable prototype, it favours a model that can work with visual designs.", screen: "harness-step-a" },
      { title: "Who runs it", body: "For each step, Cognera Harness compares the available options against project rules. It selects a harness, model and reasoning effort. The run record explains the choice.", screen: "harness-step-b" },
      { title: "When a check fails", body: "In this example, the first attempt failed verification. Harness raises the quality requirement for the next attempt. If no available model meets the rules, it pauses work and explains why.", screen: "harness-step-c" },
    ],
  },
  controls: {
    heading: "What you control and what you can check.",
    lead: ["Cognera Harness also selects agents for ", { text: "optional modules", page: "modules" }, ". Each module defines which agents and operations it supports."],
    items: [
      { title: "Manual selection", body: "Choose an agent, model and reasoning effort for a specific step. Forge checks that the account supports that combination." },
      { title: "Rule versions", body: "Compare versions of the routing rules in settings and see which models each would select. You can also return to an earlier version." },
      { title: "New models", body: "When a supported harness reports new models for your account, you can select them manually in Forge. Automatic selection only changes when the rules do." },
      { title: "Accounts and limits", body: "Before a new run, Harness can choose another permitted account based on available capacity. An existing session stays with its original account." },
      { title: "Additional agents", body: "You can allow supported agents to delegate part of the work. The launch record shows whether they had permission to do so." },
      { title: "Usage and cost", body: "Inspect the model and available usage data for each run. When data is missing, Forge flags an incomplete total or a lower bound on cost." },
    ],
  },
  connections: {
    eyebrow: "Working with your agent",
    heading: "Control Forge from any harness.",
    lead: "Ask about test results or approve the next step wherever you work. With authorised access to Forge, you can use Codex, Claude Code, T3 Code, ChatGPT Dots, Grok Bot or Muse.",
    items: [
      { title: "Two ways to connect", body: "Your agent needs permission to run the Forge CLI on the machine hosting Forge or call the private Supervisor API on your network. Neither route requires a custom plugin." },
      { title: "How do approvals work?", body: "Ask whether the latest revision meets the requirements. Following the forge-operator instructions, your agent checks the results and brings them to you for review. It relays your decision to Forge, which keeps the full history." },
      { title: "Who writes the code?", body: "You can give instructions in one environment while another agent implements the change. Cognera Harness selects the coding agent for each step. An adapter lets Forge run a new coding harness." },
      { title: "Account profiles are optional", body: "At Cognera, we use T3 Code as one way to control Forge. If you also use it, you can review and import supported profiles from a local installation. Some accounts need a separate sign-in." },
      { title: "When Forge slows down", body: "Supervisor records when a slow database read occurred and how long it took. A request ID, when available, helps an operator trace the request involved." },
      { title: "Other ways to work", body: "You can also use the web dashboard, the command line or Telegram. Smithy coordinates work across Cognera products through Supervisor. Forge provides an API and event webhooks for other systems." },
    ],
  },
  closing: { heading: "Which steps would you like to control?", lead: "In a demo, we can walk through an agent selection and the record of an actual run." },
};
