import type { DomainExemplar, MotifPattern } from "@/types/patterns"

export const PATTERN_LIBRARY: MotifPattern[] = [
  {
    id: "git-reconciliation",
    name: "Git Reconciliation Pattern",
    sourceDomain: "computing",
    summary:
      "Make divergence explicit, addressable, and reconcilable. Independent lines of work mutate content-addressed snapshots, then a three-way merge against a common ancestor converges them under conflict rules.",
    problemSolved:
      "Multiple parties change shared state independently and must converge without losing work or silently overwriting each other.",
    inputValence: ["state", "identity", "storage"],
    outputValence: ["replication", "reconciliation", "addressing", "invariant"],
    requiredContext: ["communication"],
    nodes: [
      { id: "n1", label: "Content-addressed snapshots", description: "Each state version is identified by a hash of its content.", motifs: ["identity", "addressing", "state"] },
      { id: "n2", label: "Divergent branches", description: "Independent lines of change replicate the base.", motifs: ["replication", "transition"] },
      { id: "n3", label: "Common ancestor", description: "Shared base used as the reconciliation reference.", motifs: ["storage", "invariant"] },
      { id: "n4", label: "Three-way merge + conflict markers", description: "Convergence under explicit conflict rules and human authority.", motifs: ["reconciliation", "authority"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "transition", label: "branch" },
      { id: "e2", source: "n3", target: "n4", type: "reconciliation", label: "base for merge" },
      { id: "e3", source: "n2", target: "n4", type: "reconciliation", label: "converge" },
    ],
    failureModes: [
      "Merge conflicts requiring human judgment when changes truly contradict",
      "Lost history if force-pushed / rebased carelessly",
      "Scales poorly when divergence is huge and long-lived",
    ],
    transferNotes: [
      "Requires stable identity for state versions (content hashing or equivalent).",
      "Needs an agreed common ancestor — works badly without a shared baseline.",
      "Authority is required to resolve genuine conflicts; merge rules alone are insufficient.",
    ],
    exampleInstances: ["Git/Mercurial", "CRDTs", "Distributed org wikis", "Legal reconciliation processes"],
    noveltyScore: 0.4,
    riskScore: 0.25,
  },
  {
    id: "immune-memory",
    name: "Immune System Memory Pattern",
    sourceDomain: "biology",
    summary:
      "Detect non-self via distributed pattern matching, mount a response, then retain memory cells so future encounters are recognized and neutralized faster. Adversarial search over a self/non-self boundary.",
    problemSolved:
      "An open system must detect and respond to novel threats while remembering past ones, all without a central catalog of every possible threat.",
    inputValence: ["identity", "boundary", "feedback"],
    outputValence: ["search", "feedback", "reconciliation", "storage", "identity"],
    requiredContext: ["state", "communication"],
    nodes: [
      { id: "n1", label: "Self/non-self discrimination", description: "Identity boundary distinguishes the system from foreign agents.", motifs: ["identity", "boundary"] },
      { id: "n2", label: "Distributed detectors", description: "A diverse repertoire searches antigen space in parallel.", motifs: ["search", "replication"] },
      { id: "n3", label: "Clonal response", description: "Successful detectors amplify; feedback drives selection.", motifs: ["feedback", "optimization"] },
      { id: "n4", label: "Memory cells", description: "Effective responses are stored for faster future recognition.", motifs: ["storage", "addressing"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "communication", label: "present antigen" },
      { id: "e2", source: "n2", target: "n3", type: "feedback", label: "affinity selection" },
      { id: "e3", source: "n3", target: "n4", type: "transition", label: "differentiate" },
      { id: "e4", source: "n4", target: "n2", type: "feedback", label: "prime repertoire" },
    ],
    failureModes: [
      "Autoimmunity: attacking self when identity discrimination fails",
      "Immune evasion by fast-mutating adversaries",
      "Memory of stale threats consuming resources",
    ],
    transferNotes: [
      "Needs a reliable self/non-self signal — false identity baselines cause autoimmunity analogues.",
      "Distributed detection scales but requires redundancy (Scarcity-aware).",
      "Memory must decay or be curated, or it crowds out responses to new threats.",
    ],
    exampleInstances: ["Anomaly detection", "Fraud/abuse systems", "Institutional incident postmortems", "Threat-intel sharing"],
    noveltyScore: 0.75,
    riskScore: 0.35,
  },
  {
    id: "market-arbitrage",
    name: "Market Arbitrage Feedback Pattern",
    sourceDomain: "economics",
    summary:
      "Distributed self-interested agents detect price discrepancies and act on them, and their actions remove the discrepancy. Correction is incentive-compatible: agents are paid to fix the error.",
    problemSolved:
      "Errors and inefficiencies persist because no central authority can see or correct them all; you need correction that is self-motivating and distributed.",
    inputValence: ["state", "communication", "scarcity"],
    outputValence: ["feedback", "search", "optimization", "emergence"],
    requiredContext: ["representation", "identity"],
    nodes: [
      { id: "n1", label: "Price signal", description: "A compressed representation of dispersed information.", motifs: ["representation", "compression"] },
      { id: "n2", label: "Self-interested agents", description: "Distributed searchers for mispricing.", motifs: ["search", "scarcity"] },
      { id: "n3", label: "Arbitrage action", description: "Acting on a gap moves the price toward equilibrium.", motifs: ["feedback", "transition"] },
      { id: "n4", label: "Equilibrium tendency", description: "Macro convergence emerges from micro actions.", motifs: ["emergence", "optimization"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "communication", label: "observe signal" },
      { id: "e2", source: "n2", target: "n3", type: "transition", label: "exploit gap" },
      { id: "e3", source: "n3", target: "n1", type: "feedback", label: "correct price" },
      { id: "e4", source: "n3", target: "n4", type: "feedback", label: "aggregate" },
    ],
    failureModes: [
      "Mispriced incentives reward gaming instead of correction (Goodhart)",
      "Manipulation when one agent dominates the signal",
      "Bubbles when feedback is reflexive rather than corrective",
    ],
    transferNotes: [
      "Only works if the corrective action is actually incentivized — incentive-compatible by construction.",
      "Requires a trustworthy shared signal (Representation + Invariant on the signal).",
      "Without Authority backstop, manipulation can capture the mechanism.",
    ],
    exampleInstances: ["Prediction markets", "Bug bounties", "Model-eval marketplaces", "Distributed QA"],
    noveltyScore: 0.6,
    riskScore: 0.45,
  },
  {
    id: "constitutional-invariant",
    name: "Constitutional Invariant Pattern",
    sourceDomain: "governance",
    summary:
      "Encode hard invariants above the level of ordinary decision-making, with an authority empowered to void transitions that violate them and a deliberately costly amendment path.",
    problemSolved:
      "Powerful optimizers or decision-makers can pursue goals that erode the system's identity; you need constraints they cannot cheaply override.",
    inputValence: ["authority", "state"],
    outputValence: ["invariant", "authority", "reconciliation", "boundary"],
    requiredContext: ["feedback"],
    nodes: [
      { id: "n1", label: "Entrenched invariants", description: "Rules that ordinary transitions cannot change.", motifs: ["invariant", "boundary"] },
      { id: "n2", label: "Review authority", description: "A body empowered to void violating actions.", motifs: ["authority", "reconciliation"] },
      { id: "n3", label: "Costly amendment path", description: "Changing invariants requires supermajority/time.", motifs: ["terminal_state", "scarcity"] },
      { id: "n4", label: "Ordinary legislation", description: "Fast transitions bounded by the invariants.", motifs: ["transition"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n4", type: "authority", label: "constrains" },
      { id: "e2", source: "n2", target: "n4", type: "authority", label: "judicial review" },
      { id: "e3", source: "n4", target: "n2", type: "feedback", label: "challenge" },
      { id: "e4", source: "n3", target: "n1", type: "transition", label: "amend (rare)" },
    ],
    failureModes: [
      "Over-rigidity: cannot adapt when invariants become wrong",
      "Capture of the review authority",
      "Invariants ignored if enforcement lacks teeth",
    ],
    transferNotes: [
      "Needs an authority that actually outranks the optimizer it constrains.",
      "Amendment must be possible but costly, or the invariant ossifies (Decay of relevance).",
      "Pairs with Feedback so invariant drift is detectable.",
    ],
    exampleInstances: ["Constitutions", "AI agent guardrails / policy layers", "Type systems", "Compliance frameworks"],
    noveltyScore: 0.55,
    riskScore: 0.3,
  },
  {
    id: "cell-membrane-boundary",
    name: "Cell Membrane Boundary Pattern",
    sourceDomain: "biology",
    summary:
      "A selectively permeable boundary maintains an internal environment distinct from outside, with gated channels that admit specific signals and resources while excluding the rest.",
    problemSolved:
      "An open system needs to maintain internal conditions and agency while still exchanging specific information and resources with its environment.",
    inputValence: ["state", "identity"],
    outputValence: ["boundary", "communication", "abstraction", "modularity"],
    requiredContext: ["scarcity"],
    nodes: [
      { id: "n1", label: "Selective barrier", description: "Separates inside from outside, maintaining a gradient.", motifs: ["boundary", "invariant"] },
      { id: "n2", label: "Gated channels", description: "Specific receptors admit specific signals/resources.", motifs: ["communication", "authority"] },
      { id: "n3", label: "Receptor signaling", description: "External events are transduced into internal representations.", motifs: ["representation", "abstraction"] },
    ],
    edges: [
      { id: "e1", source: "n2", target: "n1", type: "containment", label: "embedded in" },
      { id: "e2", source: "n2", target: "n3", type: "communication", label: "transduce" },
    ],
    failureModes: [
      "Leaky boundary loses the internal gradient",
      "Over-tight boundary starves the interior",
      "Receptor spoofing (signals faked by adversaries)",
    ],
    transferNotes: [
      "The boundary must be selective, not absolute — pair Boundary with Communication.",
      "Channels need authority over what crosses, or the boundary is decorative.",
    ],
    exampleInstances: ["API gateways", "Org intake processes", "Firewalls/DMZs", "National customs"],
    noveltyScore: 0.5,
    riskScore: 0.2,
  },
  {
    id: "apoptosis-terminal",
    name: "Apoptosis / Controlled Termination Pattern",
    sourceDomain: "biology",
    summary:
      "Programmed self-destruction: a component carries internal machinery to cleanly terminate itself on signal, releasing resources and protecting the whole, under invariant-checked authority.",
    problemSolved:
      "Components that should end don't, leaking resources or doing harm; you need clean, authorized, invariant-preserving termination.",
    inputValence: ["state", "authority", "invariant"],
    outputValence: ["terminal_state", "authority", "decay", "scarcity"],
    requiredContext: ["feedback"],
    nodes: [
      { id: "n1", label: "Death signal", description: "Internal or external trigger authorizes termination.", motifs: ["authority", "communication"] },
      { id: "n2", label: "Checkpoint", description: "Invariants verified before commitment to terminate.", motifs: ["invariant", "feedback"] },
      { id: "n3", label: "Orderly teardown", description: "Resources released, state cleaned up.", motifs: ["terminal_state", "scarcity"] },
      { id: "n4", label: "Recycling", description: "Freed resources returned to the system.", motifs: ["decay", "transition"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "authority", label: "trigger" },
      { id: "e2", source: "n2", target: "n3", type: "transition", label: "commit" },
      { id: "e3", source: "n3", target: "n4", type: "resource_flow", label: "release" },
    ],
    failureModes: [
      "Necrosis: uncontrolled death damaging neighbors",
      "Failure to terminate (cancer analogue): runaway growth",
      "Premature termination of healthy components",
    ],
    transferNotes: [
      "Termination must be authorized and invariant-checked, not abrupt.",
      "Freed resources should be recaptured (close the resource_flow loop).",
    ],
    exampleInstances: ["Process supervision / graceful shutdown", "Project sunset reviews", "Garbage collection", "Sunset clauses in law"],
    noveltyScore: 0.7,
    riskScore: 0.3,
  },
  {
    id: "cache-coherence",
    name: "Cache Coherence Synchronization Pattern",
    sourceDomain: "computing",
    summary:
      "Replicas track ownership/version state and exchange invalidation or update messages on write, so all copies converge to a single consistent value under a coherence invariant.",
    problemSolved:
      "Multiple cached copies of shared state drift apart on writes, producing stale reads and split truth.",
    inputValence: ["replication", "communication", "state"],
    outputValence: ["synchronization", "invariant", "feedback"],
    requiredContext: ["addressing", "authority"],
    nodes: [
      { id: "n1", label: "Versioned replicas", description: "Each copy tracks a version/ownership state.", motifs: ["replication", "state"] },
      { id: "n2", label: "Coherence invariant", description: "Defines what 'consistent' means across copies.", motifs: ["invariant"] },
      { id: "n3", label: "Invalidation protocol", description: "Writes broadcast invalidations/updates.", motifs: ["communication", "feedback"] },
      { id: "n4", label: "Convergence", description: "Copies re-read the authoritative value.", motifs: ["synchronization", "reconciliation"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n3", type: "communication", label: "on write" },
      { id: "e2", source: "n3", target: "n4", type: "feedback", label: "invalidate" },
      { id: "e3", source: "n2", target: "n4", type: "authority", label: "defines consistency" },
    ],
    failureModes: [
      "Coherence traffic overwhelming the system at scale",
      "Stale reads during the invalidation window",
      "Deadlock/livelock in the protocol",
    ],
    transferNotes: [
      "Requires an explicit coherence invariant — 'consistent' must be defined.",
      "Needs addressing so writes can find all replicas.",
    ],
    exampleInstances: ["CPU caches (MESI)", "CDN invalidation", "Distributed config rollout", "Org-wide policy sync"],
    noveltyScore: 0.45,
    riskScore: 0.3,
  },
  {
    id: "peer-review",
    name: "Scientific Peer Review Feedback Pattern",
    sourceDomain: "science",
    summary:
      "Claims are validated by independent adversarial reviewers against shared standards before being admitted to the canonical record, with replication providing longer-loop correction.",
    problemSolved:
      "A system admits claims/changes with no independent check, so errors and low-quality work accumulate in the trusted record.",
    inputValence: ["communication", "invariant", "state"],
    outputValence: ["feedback", "authority", "invariant", "reconciliation"],
    requiredContext: ["identity", "storage"],
    nodes: [
      { id: "n1", label: "Submitted claim", description: "A candidate addition to the canonical record.", motifs: ["state", "representation"] },
      { id: "n2", label: "Independent reviewers", description: "Adversarial evaluation against shared standards.", motifs: ["feedback", "search"] },
      { id: "n3", label: "Standards / criteria", description: "Invariants defining acceptable evidence.", motifs: ["invariant", "authority"] },
      { id: "n4", label: "Replication", description: "Long-loop correction after admission.", motifs: ["feedback", "reconciliation"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "communication", label: "submit" },
      { id: "e2", source: "n3", target: "n2", type: "authority", label: "standards" },
      { id: "e3", source: "n2", target: "n1", type: "feedback", label: "accept/reject" },
      { id: "e4", source: "n4", target: "n1", type: "feedback", label: "post-hoc correction" },
    ],
    failureModes: [
      "Reviewer capture / conflicts of interest",
      "Slow loop; latency before correction",
      "Gatekeeping that suppresses valid novelty",
    ],
    transferNotes: [
      "Reviewers must be genuinely independent or the feedback is captured.",
      "Pair short-loop review with long-loop replication for robustness.",
    ],
    exampleInstances: ["Academic peer review", "Code review", "Model red-teaming", "Audit committees"],
    noveltyScore: 0.5,
    riskScore: 0.3,
  },
  {
    id: "bureaucratic-audit",
    name: "Bureaucratic Audit Pattern",
    sourceDomain: "governance",
    summary:
      "An independent body periodically samples the system's state against required invariants, produces an addressable record of deviations, and routes them to an authority for correction.",
    problemSolved:
      "Invariants drift silently because nothing periodically checks that reality still matches the rules.",
    inputValence: ["state", "invariant", "authority"],
    outputValence: ["feedback", "invariant", "storage", "reconciliation"],
    requiredContext: ["boundary", "addressing"],
    nodes: [
      { id: "n1", label: "Independent auditor", description: "Boundary-separated checker of state vs rules.", motifs: ["boundary", "authority"] },
      { id: "n2", label: "Sampling", description: "Periodic inspection of state against invariants.", motifs: ["feedback", "search"] },
      { id: "n3", label: "Findings record", description: "Addressable, stored deviations.", motifs: ["storage", "addressing"] },
      { id: "n4", label: "Remediation", description: "Authority routes corrections.", motifs: ["reconciliation", "authority"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "transition", label: "inspect" },
      { id: "e2", source: "n2", target: "n3", type: "feedback", label: "log deviations" },
      { id: "e3", source: "n3", target: "n4", type: "authority", label: "escalate" },
    ],
    failureModes: [
      "Box-ticking audits that miss substance",
      "Auditor captured by the audited",
      "Findings never remediated (no closing the loop)",
    ],
    transferNotes: [
      "Auditor independence (Boundary) is the load-bearing requirement.",
      "Findings must close the loop to remediation, or it is theater.",
    ],
    exampleInstances: ["Financial audits", "SRE error budgets/reviews", "Compliance monitoring", "Data-quality checks"],
    noveltyScore: 0.4,
    riskScore: 0.25,
  },
  {
    id: "evolutionary-explore-exploit",
    name: "Evolutionary Explore/Exploit Pattern",
    sourceDomain: "biology",
    summary:
      "A population maintains variation (mutation/recombination) while selection exploits what works, tuning the variation rate to the environment's volatility under resource constraints.",
    problemSolved:
      "A system either over-commits to current best practice (brittle) or never converges (endless exploration); it needs a tunable balance.",
    inputValence: ["replication", "feedback", "scarcity"],
    outputValence: ["explore_exploit", "search", "optimization", "emergence"],
    requiredContext: ["identity", "invariant"],
    nodes: [
      { id: "n1", label: "Variation", description: "Mutation/recombination generates candidates.", motifs: ["search", "transition"] },
      { id: "n2", label: "Selection", description: "Feedback under scarcity favors the fit.", motifs: ["feedback", "scarcity"] },
      { id: "n3", label: "Inheritance", description: "Winners replicate; structure is conserved.", motifs: ["replication", "invariant"] },
      { id: "n4", label: "Mutation-rate control", description: "Variation rate tuned to volatility.", motifs: ["explore_exploit", "optimization"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "transition", label: "produce variants" },
      { id: "e2", source: "n2", target: "n3", type: "feedback", label: "select" },
      { id: "e3", source: "n3", target: "n1", type: "feedback", label: "reproduce + vary" },
      { id: "e4", source: "n4", target: "n1", type: "authority", label: "tune rate" },
    ],
    failureModes: [
      "Premature convergence to a local optimum",
      "Error catastrophe if variation too high",
      "Conserving harmful structure if invariants are wrong",
    ],
    transferNotes: [
      "Needs a real selection signal (Feedback) and conserved identity (Invariant).",
      "Variation rate should adapt to environment volatility.",
    ],
    exampleInstances: ["Genetic algorithms", "A/B testing programs", "R&D portfolios", "Multi-armed bandits"],
    noveltyScore: 0.6,
    riskScore: 0.35,
  },
  {
    id: "tcpip-communication",
    name: "TCP/IP Communication Boundary Pattern",
    sourceDomain: "computing",
    summary:
      "Layered protocol where addressing locates endpoints, packets cross boundaries, queues expose congestion, and feedback (acks/timeouts) maintains a reliable-delivery invariant over an unreliable substrate.",
    problemSolved:
      "Reliable, ordered information must move across many independent boundaries on top of a lossy, congested medium.",
    inputValence: ["communication", "addressing", "boundary"],
    outputValence: ["feedback", "queue", "invariant", "reconciliation"],
    requiredContext: ["identity", "scarcity"],
    nodes: [
      { id: "n1", label: "Addressed endpoints", description: "Identity + addressing locate sender/receiver.", motifs: ["addressing", "identity"] },
      { id: "n2", label: "Packetization across boundaries", description: "Data crosses layered boundaries.", motifs: ["boundary", "communication"] },
      { id: "n3", label: "Congestion queues", description: "Scarcity made visible as buffers.", motifs: ["queue", "scarcity"] },
      { id: "n4", label: "Ack/timeout feedback", description: "Loss detection maintains delivery invariant.", motifs: ["feedback", "invariant"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "communication", label: "send" },
      { id: "e2", source: "n2", target: "n3", type: "resource_flow", label: "enqueue" },
      { id: "e3", source: "n3", target: "n4", type: "feedback", label: "ack/loss" },
      { id: "e4", source: "n4", target: "n2", type: "feedback", label: "retransmit/throttle" },
    ],
    failureModes: [
      "Congestion collapse without backoff",
      "Head-of-line blocking in ordered delivery",
      "Address spoofing without identity verification",
    ],
    transferNotes: [
      "Make scarcity explicit as queues, or congestion becomes invisible.",
      "Feedback (acks/timeouts) is what turns an unreliable medium reliable.",
    ],
    exampleInstances: ["TCP/IP", "Message brokers with backpressure", "Supply-chain logistics", "Inter-team handoff protocols"],
    noveltyScore: 0.45,
    riskScore: 0.25,
  },
  {
    id: "double-entry-accounting",
    name: "Double-Entry Accounting Invariant Pattern",
    sourceDomain: "economics",
    summary:
      "Every transition is recorded twice (debit and credit) so that a global invariant — total debits equal total credits — holds continuously, making errors and fraud detectable as invariant violations.",
    problemSolved:
      "Transitions on valuable state can be erroneous or fraudulent and go undetected; you need transitions that are self-checking against a conserved quantity.",
    inputValence: ["state", "transition", "storage"],
    outputValence: ["invariant", "feedback", "reconciliation", "identity"],
    requiredContext: ["addressing"],
    nodes: [
      { id: "n1", label: "Dual recording", description: "Each transaction posts equal debit and credit.", motifs: ["transition", "invariant"] },
      { id: "n2", label: "Conservation invariant", description: "Debits = credits at all times.", motifs: ["invariant"] },
      { id: "n3", label: "Trial balance", description: "Periodic check surfaces violations.", motifs: ["feedback", "reconciliation"] },
      { id: "n4", label: "Audit trail", description: "Addressable, immutable history.", motifs: ["storage", "addressing", "identity"] },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", type: "authority", label: "must satisfy" },
      { id: "e2", source: "n2", target: "n3", type: "feedback", label: "verify" },
      { id: "e3", source: "n1", target: "n4", type: "resource_flow", label: "record" },
    ],
    failureModes: [
      "Collusive fraud that balances both sides",
      "Garbage-in: correct arithmetic over wrong entries",
      "Invariant satisfied but economically meaningless",
    ],
    transferNotes: [
      "Powerful wherever a conserved quantity exists; pick the right invariant.",
      "Detects mistakes, not intent — pair with audit (independent Feedback).",
    ],
    exampleInstances: ["Ledgers/accounting", "Blockchain UTXO", "Inventory conservation", "Event-sourcing with checksums"],
    noveltyScore: 0.55,
    riskScore: 0.2,
  },
]

export const PATTERN_BY_ID: Record<string, MotifPattern> = Object.fromEntries(
  PATTERN_LIBRARY.map((p) => [p.id, p])
)

/**
 * Domain exemplars used for nearest-structural-analogy search in the vector
 * dashboard. Signatures are approximate motif densities for canonical systems.
 */
export const DOMAIN_EXEMPLARS: DomainExemplar[] = [
  {
    id: "ex-git",
    name: "Git (version control)",
    domain: "computing",
    note: "Divergence made explicit, addressable, reconcilable.",
    signature: { identity: 1, state: 1, addressing: 1, hierarchy: 0.75, replication: 1, reconciliation: 1, storage: 1, invariant: 0.5 },
  },
  {
    id: "ex-rdbms",
    name: "Relational database",
    domain: "computing",
    note: "Storage constrained by representation and invariant.",
    signature: { state: 1, storage: 1, representation: 1, invariant: 1, authority: 0.75, search: 1, addressing: 1, transition: 0.75 },
  },
  {
    id: "ex-tcpip",
    name: "TCP/IP stack",
    domain: "computing",
    note: "Reliable delivery across boundaries over a lossy medium.",
    signature: { communication: 1, addressing: 1, boundary: 1, queue: 1, feedback: 1, invariant: 0.75, identity: 0.5, scarcity: 0.75 },
  },
  {
    id: "ex-deeplearning",
    name: "Deep learning system",
    domain: "computing",
    note: "Rich optimization, potentially impoverished feedback.",
    signature: { representation: 1, transition: 1, composition: 1, feedback: 0.5, optimization: 1, search: 0.75, prediction: 0.75, scarcity: 0.5 },
  },
  {
    id: "ex-immune",
    name: "Immune system",
    domain: "biology",
    note: "Adversarial search + memory over a self/non-self boundary.",
    signature: { identity: 1, boundary: 1, feedback: 1, search: 1, storage: 0.75, reconciliation: 0.75, replication: 0.75, decay: 0.5 },
  },
  {
    id: "ex-market",
    name: "Market economy",
    domain: "economics",
    note: "Distributed incentive-compatible correction.",
    signature: { feedback: 1, search: 1, scarcity: 1, communication: 1, representation: 0.75, emergence: 1, negotiation: 1, optimization: 0.75 },
  },
  {
    id: "ex-constitution",
    name: "Constitutional government",
    domain: "governance",
    note: "Hard invariants above ordinary decision-making.",
    signature: { invariant: 1, authority: 1, reconciliation: 1, boundary: 0.75, feedback: 0.75, modularity: 0.75, terminal_state: 0.5, hierarchy: 0.75 },
  },
  {
    id: "ex-firm",
    name: "Corporation / firm",
    domain: "organizations",
    note: "Hierarchy + scheduling under scarcity.",
    signature: { hierarchy: 1, authority: 1, composition: 1, scheduling: 0.75, scarcity: 1, communication: 0.75, optimization: 0.75, boundary: 0.75 },
  },
  {
    id: "ex-evolution",
    name: "Biological evolution",
    domain: "biology",
    note: "Population explore/exploit under selection.",
    signature: { search: 1, feedback: 1, replication: 1, explore_exploit: 1, optimization: 1, scarcity: 1, emergence: 0.75, invariant: 0.5 },
  },
  {
    id: "ex-science",
    name: "Scientific enterprise",
    domain: "science",
    note: "Adversarial validation building canonical knowledge.",
    signature: { feedback: 1, invariant: 0.75, storage: 1, communication: 1, search: 1, reconciliation: 0.75, representation: 1, self_reference: 0.5 },
  },
]
