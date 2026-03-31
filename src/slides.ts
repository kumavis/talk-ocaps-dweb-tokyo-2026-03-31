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
    subtitle: "passing authority across machines",
  },

  // ── 2. What is a capability ─────────────────────────────────────────
  {
    kind: "content",
    title: "a capability is\nsomething you can do",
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
    title: "represent them as objects",
    note: "possession of the object = possession of the authority",
    code: `const fs = new FileSystem("/home/alice")

fs.read("notes.txt")
fs.write("notes.txt", "hello world")
fs.list(".")`,
  },

  // ── 4. Distributed ──────────────────────────────────────────────────
  {
    kind: "content",
    title: "across processes.\nacross machines.",
    body: `<p>the object travels — the authority travels with it</p>`,
  },

  // ── 5. Delegation ───────────────────────────────────────────────────
  {
    kind: "code",
    title: "delegation",
    note: "alice passes it to bob. now bob has it.",
    code: `const fs = new FileSystem("/home/alice")

// pass the object — pass the authority
bob.receive(fs)

// bob has full access
await fs.write("shared.txt", "hello")`,
  },

  // ── 6. Attenuation ──────────────────────────────────────────────────
  {
    kind: "code",
    title: "attenuation",
    note: "wrap it. restrict it.",
    code: `function readOnly(fs) {
  return {
    read: (path) => fs.read(path),
    list: (path) => fs.list(path),
    // write — intentionally omitted
  }
}

bob.receive(readOnly(fs))

// bob.write(...)  — not even a method`,
  },

  // ── 7. Revocation ───────────────────────────────────────────────────
  {
    kind: "code",
    title: "revocation",
    note: "a common form of attenuation — take it back.",
    code: `const { proxy, revoke } = Proxy.revocable(fs, {})

charlie.receive(proxy)

// any time later
revoke()

// charlie.read(...)  — TypeError: revoked`,
  },

  // ── 8. Coarse-grained HTTP access ───────────────────────────────────
  {
    kind: "content",
    title: "API keys are\nall-or-nothing",
    body: `<p>giving CI your GitHub token to publish a single package —<br>it now has full repo and org access</p>`,
    note: "attenuation gives you scalpel precision instead",
  },

  // ── 9. Third-party handoff ──────────────────────────────────────────
  {
    kind: "code",
    title: "third-party handoff",
    note: "skip the re-auth dance",
    code: `// HTTP: credentials re-sent at each hop
//   serviceA → credentials → serviceB → re-auth → resourceC

// ocap: just pass the reference
serviceA.forward(resourceC, serviceB)

// serviceB holds the capability — no re-auth needed`,
  },

  // ── 10. Promise pipelining ──────────────────────────────────────────
  {
    kind: "code",
    title: "promise pipelining",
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

  // ── 11. Reality check ───────────────────────────────────────────────
  {
    kind: "content",
    title: "infrastructure is\noptimized for HTTP",
    body: `<p>the internet was built for dissemination —<br>serving documents to many clients at scale</p>`,
    note: "not for passing authority between agents",
  },

  // ── 12. Cap'n Proto ─────────────────────────────────────────────────
  {
    kind: "content",
    title: "Cap'n Proto",
    body: `
      <ul>
        <li>object references over the wire</li>
        <li>promise pipelining built-in</li>
        <li>third-party handoff</li>
        <li>performance-oriented binary serialization</li>
        <li>compile-time schemas</li>
      </ul>
    `,
  },

  // ── 13. OCapN ───────────────────────────────────────────────────────
  {
    kind: "content",
    title: "OCapN",
    body: `
      <ul>
        <li>open protocol for distributed capabilities</li>
        <li>schema-free</li>
        <li>transport-agnostic</li>
        <li>promise pipelining</li>
        <li>third-party handoff</li>
      </ul>
    `,
  },

  // ── 14. Security case study ─────────────────────────────────────────
  {
    kind: "content",
    title: "most auth logic is custom.\nmost custom auth has bugs.",
    body: `<p>the majority of Ethereum smart contract code —<br>and vulnerabilities — is hand-rolled authorization</p>`,
    note: "the Delegator framework replaces it with ocaps",
  },

  // ── 15. AI Agents ───────────────────────────────────────────────────
  {
    kind: "content",
    title: "give them only\nwhat they need",
    body: `<p>an agent asked to read a file should not be able to delete it</p>`,
    note: "principle of least authority, applied",
  },
];
