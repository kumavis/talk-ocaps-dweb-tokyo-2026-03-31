export type SlideKind = "title" | "content" | "code" | "quote" | "split";

export interface Slide {
  kind: SlideKind;
  title?: string;
  subtitle?: string;
  body?: string;
  code?: string;
  lang?: string;
  note?: string;
  accent?: string;
}

export const slides: Slide[] = [
  // ── 1. Title ────────────────────────────────────────────────────────
  {
    kind: "title",
    title: "distributed\nobject capabilities",
    subtitle: "threading authority across machines",
    accent: "dweb tokyo / march 2026",
  },

  // ── 2. What is a capability ─────────────────────────────────────────
  {
    kind: "content",
    title: `a <span class="rainbow">capability</span> is\nsomething you can do`,
    body: `
      <ul>
        <li>edit a document</li>
        <li>send a message</li>
        <li>make a web request</li>
      </ul>
    `,
  },

  // ── 3. Object capabilities ──────────────────────────────────────────
  {
    kind: "code",
    title: "when represented in programming languages,\nthey are <span class='rainbow'>object capabilities</span>",
    note: "possession of the object = possession of the authority",
    code: `const projectDir = await user.requestDirectory()

projectDir.read("notes.txt")
projectDir.write("notes.txt", "hello world")
projectDir.list(".")`,
  },

  // ── 4. Distributed ──────────────────────────────────────────────────
  {
    kind: "code",
    title: "crossing processes and machines,\nthey become <span class='rainbow'>distributed object capabilities</span>",
    note: "the object travels — the authority travels with it",
    code: `const friend = await user.requestContact()

friend.send(projectDir)
`,
  },

  // ── 5. Delegation ───────────────────────────────────────────────────
  {
    kind: "code",
    title: "concept: <span class='rainbow'>delegation</span>",
    note: "alice passes it to bob. now bob has it.",
    code: `alice.on("message", (projectDir) => {
  // bob has full access
  projectDir.write("shared.txt", "hello")
})
`,
  },

  // ── 6. Attenuation ──────────────────────────────────────────────────
  {
    kind: "code",
    title: "concept: <span class='rainbow'>attenuation</span>",
    note: "wrap it. restrict it.",
    code: `const projectDir = await user.requestDirectory()
const { read, list } = projectDir

// attenuate the read method
const readReadMeOnly = (fileName) => {
  if (fileName !== "README.md") {
    throw new Error("read only")
  }
  return projectDir.read(fileName)
}
const restrictedProjectDir = { read: readReadMeOnly, list }

bob.send(restrictedProjectDir)
`,
  },

  // ── 7. Revocation ───────────────────────────────────────────────────
  {
    kind: "code",
    title: "concept: <span class='rainbow'>revocation</span>",
    note: "a common form of attenuation — a kill switch.",
    code: `const { proxy, revoke } = Proxy.revocable(projectDir, {})

bob.send(proxy)

// any time later
revoke()`,
  },

  // ── 8. Coarse-grained HTTP access ───────────────────────────────────
  {
    kind: "content",
    title: "API keys are often\nall-or-nothing",
    body: `<p>you want to give CI an API key to perform one task —<br>but you accidentally gave an attacker full access to the API</p>`,
    note: "attenuation gives you scalpel precision instead",
  },

  // ── 9. Third-party handoff ──────────────────────────────────────────
  {
    kind: "code",
    title: "feature: <span class='rainbow'>third-party handoff</span>",
    note: "automatic direct connection to object host",
    code: `alice.on("message", (projectDir) => {
  // bob has full access
  projectDir.write("shared.txt", "hello")
  // carol will directly connect to the host of the projectDir obj
  carol.send(projectDir)
})
`
  },

  // ── 10. Promise pipelining ──────────────────────────────────────────
  {
    kind: "code",
    title: "feature: <span class='rainbow'>promise pipelining</span>",
    note: "3 round trips → 1",
    code: `// naive: 3 sequential round trips
const server  = await getServer()
const service = await server.getService()
const result  = await service.call(args)

// pipelined: messages sent without waiting
const result = await getServer()
                     .getService()
                     .call(args)`,
  },

  // // ── 11. Reality check ───────────────────────────────────────────────
  // {
  //   kind: "content",
  //   title: "infrastructure is\noptimized for HTTP",
  //   body: `<p>the internet was built for dissemination —<br>serving documents to many clients at scale</p>`,
  //   note: "not for passing authority between agents",
  // },

  // ── 12. Cap'n Proto ─────────────────────────────────────────────────
  {
    kind: "content",
    title: "Cap'n Proto",
    body: `
      <ul>
        <li>object capabilites</li>
        <li>third-party handoff</li>
        <li>promise pipelining</li>
        <li>performance-oriented binary serialization</li>
        <li>compile-time schemas only (sad)</li>
      </ul>
    `,
  },

  // ── 13. OCapN ───────────────────────────────────────────────────────
  {
    kind: "content",
    title: "<span class='rainbow'>OCapN</span>",
    body: `
      <ul>
        <li>object capabilites</li>
        <li>third-party handoff</li>
        <li>promise pipelining</li>
        <li>schema-free</li>
      </ul>
    `,
  },

  // ── 14. Security case study ─────────────────────────────────────────

  {
    kind: "title",
    title: "case study:\n<span class='rainbow'>Ethereum smart contracts</span>",
  },

  {
    kind: "content",
    title: "most <span class='rainbow'>smart contract code</span> is auth.\nmost auth logic <span class='rainbow'>is custom</span>.\nmost custom auth has <span class='rainbow'>bugs</span>.",
    body: `<p>the majority of Ethereum smart contract code —<br>and vulnerabilities — is hand-rolled authorization</p>`,
  },

  {
    kind: "content",
    title: "MetaMask <span class='rainbow'>Delegation Framework</span>",
    body: `
      <ul>
        <li>smart account + contract library — ERC-7710 / ERC-7715</li>
        <li>replaces custom auth with chainable <strong>caveats</strong> (attenuations)</li>
        <li>signed offchain, enforced onchain</li>
        <li>composable, revocable</li>
      </ul>
    `,
  },

  {
    kind: "code",
    title: "typical NFT — <span class='rainbow'>hand-rolled auth</span>",
    lang: "solidity",
    note: "every function is mostly auth. mint and transfer are two lines each — the rest is access control.",
    code: `contract MonkeyNFT is ERC721, Ownable {

  // core functionality
  function transferFrom(address from, address to, uint256 id) public override {
    ...
  }

  // custom auth logic
  function allowTransferFrom(address op, address from, uint256 id) public {
    ...
  }
  function revokeTransferFrom(address op, address from, uint256 id) public {
    ...
  }
  function allowTransferFromWithExpiration(address op, address from, uint256 id, uint256 expiration) public {
    ...
  }
  function revokeTransferFromWithExpiration(address op, address from, uint256 id, uint256 expiration) public {
    ...
  }
  ...

}`,
  },

  {
    kind: "code",
    title: "with <span class='rainbow'>Delegation Framework</span> — just business logic",
    lang: "solidity",
    note: "merkle proofs, wallet limits, operator allowlists, sale timing → all caveats",
    code: `contract MonkeyNFT is ERC721, DelegationFramework {

  // core functionality only
  function transferFrom(
    address from, address to, uint256 id
  ) public override {
    ...
  }
    
}
`,
  },

  {
    kind: "quote",
    title: "MetaMask Delegation Toolkit launch, 2024",
    body: `Eliminate the need for custom delegation code in your contract.<br>
Focus on your dapp's core logic and achieve up to a<br>
<strong>95% reduction</strong> in smart contract code.`,
    note: "Ethereum going ocap-native",
  },

  // // ── 15. AI Agents ───────────────────────────────────────────────────
  // {
  //   kind: "content",
  //   title: "give them only\nwhat they need",
  //   body: `<p>an agent asked to read a file should not be able to delete it</p>`,
  //   note: "principle of least authority, applied",
  // },

  {
    kind: "title",
    title: "demo:\n<span class='rainbow'>ai agent and ocaps</span>",
  },
];
