export type SlideKind = "title" | "content" | "code" | "quote" | "split";

export interface Slide {
  kind: SlideKind;
  title?: string;
  subtitle?: string;
  body?: string;
  code?: string;
  lang?: string;
  note?: string;
  accent?: string; // CSS color override for slide accent
}

export const slides: Slide[] = [
  {
    kind: "title",
    title: "Object Capabilities\n& the Decentralized Web",
    subtitle: "Building secure, composable systems without central authority",
    accent: "#00e5ff",
  },
  {
    kind: "content",
    title: "The Problem",
    body: `
      <ul>
        <li>Traditional access control relies on <strong>identity</strong> — who you are</li>
        <li>Central authorities become single points of failure and trust</li>
        <li>Permissions are ambient: any code can reach any resource</li>
        <li>The confused deputy problem: code acts on behalf of callers without knowing it</li>
      </ul>
    `,
  },
  {
    kind: "quote",
    title: "The Principle of Least Authority",
    body: `"Every program and every user of the system should operate using the least set of privileges necessary to complete the job."`,
    subtitle: "— Saltzer & Schroeder, 1975",
  },
  {
    kind: "content",
    title: "What is an Object Capability?",
    body: `
      <ul>
        <li>A <strong>capability</strong> is an unforgeable token that bundles both a <em>reference</em> and <em>permission</em></li>
        <li>If you hold a capability, you can use it — no separate permission check needed</li>
        <li>Capabilities are <strong>only shared by those who already possess them</strong></li>
        <li>No ambient authority: you can only do what your capabilities allow</li>
      </ul>
    `,
    accent: "#ff6b6b",
  },
  {
    kind: "code",
    title: "Capabilities in Code",
    body: "A capability is just an object reference — possession equals permission.",
    code: `// Traditional: ambient authority
import fs from "node:fs";
fs.readFile("/etc/passwd"); // anyone can reach this

// Object Capability: explicit delegation
function createFileReader(path: string): () => string {
  // The capability is the closure — unforgeable, delegatable
  return () => fs.readFileSync(path, "utf8");
}

// Caller receives only what they need
const readConfig = createFileReader("./config.json");
readConfig(); // ✓ permitted
// fs.readFile("/etc/passwd") // ✗ not in scope`,
    lang: "typescript",
  },
  {
    kind: "content",
    title: "The Decentralized Web",
    body: `
      <ul>
        <li><strong>Content addressing</strong> — data identified by what it is, not where it lives</li>
        <li>No single server: data lives across a peer-to-peer network</li>
        <li>Cryptographic verification replaces trusted intermediaries</li>
        <li>Users own their data and identity</li>
      </ul>
    `,
    accent: "#a78bfa",
  },
  {
    kind: "split",
    title: "Centralized vs. Decentralized",
    body: `
      <div class="split-col">
        <h3>Centralized</h3>
        <ul>
          <li>Single authority grants access</li>
          <li>URL = location (breaks when server moves)</li>
          <li>Platform controls your data</li>
          <li>Scale via replication</li>
        </ul>
      </div>
      <div class="split-col">
        <h3>Decentralized</h3>
        <ul>
          <li>Capability = access (no middleman)</li>
          <li>CID = content (permanent, verifiable)</li>
          <li>You own your keys, you own your data</li>
          <li>Scale via distribution</li>
        </ul>
      </div>
    `,
  },
  {
    kind: "code",
    title: "UCANs: Capabilities on the DWeb",
    body: "UCAN — User Controlled Authorization Networks — bring ocaps to decentralized systems via signed JWTs.",
    code: `import { delegate } from "@ucans/ucans";

// Alice delegates read access to Bob
const ucan = await delegate({
  issuer: alice,          // Alice signs
  audience: bob.did(),    // Bob receives
  capabilities: [{
    with: "ipfs://bafy...",
    can: "store/get",
  }],
  expiration: Math.floor(Date.now() / 1000) + 3600, // 1h TTL
  proofs: [],             // Alice's own proof chain
});

// Bob can further delegate a subset to Carol
const subUcan = await delegate({
  issuer: bob,
  audience: carol.did(),
  capabilities: [{ with: "ipfs://bafy...", can: "store/get" }],
  proofs: [ucan],         // chain of trust
});`,
    lang: "typescript",
    accent: "#34d399",
  },
  {
    kind: "content",
    title: "Why They Belong Together",
    body: `
      <ul>
        <li><strong>Ocaps</strong> solve the authorization model — no ambient authority</li>
        <li><strong>DWeb</strong> solves the infrastructure model — no central server</li>
        <li>Together: systems where security and ownership are <em>structural</em>, not policy</li>
        <li>Auditable delegation chains, offline-capable, peer-to-peer by default</li>
      </ul>
    `,
    accent: "#fbbf24",
  },
  {
    kind: "content",
    title: "Key Projects to Explore",
    body: `
      <ul>
        <li><strong>UCAN</strong> — ucans.org — delegatable capabilities as signed tokens</li>
        <li><strong>IPFS</strong> — ipfs.tech — content-addressed distributed storage</li>
        <li><strong>Spritely</strong> — spritely.institute — ocap networking for the open web</li>
        <li><strong>Wasm + WASI</strong> — capability-safe sandboxing at the module level</li>
        <li><strong>Deno</strong> — deny-by-default permissions in a JS runtime</li>
      </ul>
    `,
  },
  {
    kind: "title",
    title: "Thank You",
    subtitle: "Questions? Find these slides at github.com/your-handle/talk-ocaps-dweb",
    accent: "#00e5ff",
  },
];
