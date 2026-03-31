- title: distributed object capabilities (aka "ocaps")
- definition:
  - capabilities: something you can do. edit a document, send a message, make a web request.
  - object capabilities: representing capabilities in a programming language. an object with methods. pass them around.
  - distributed object capabilities: pass them across processes and computers.
- quick example:
  - delegation
    - an object with a simple file system api
    - pass it from alice to bob. now bob has it!
  - attenuation
    - create new object, only provide read methods (error on write)
    - pass on to bob
  - revocation (common attenuation)
    - create new object with Proxy.withRevocable
    - pass on to bob
- attenuation fixes the coarse-grained api access of http apis
  - example giving CI API key for one specific purpose
- this fixes awkward delegation between services
  - third party handoff
- this fixes roundtrip latency (?!)
  - promise pipelining, pseudocode example

- reality check:
  - internet infrastructure is optimized around http requests
    - however "dissemination, not scaling"

implementations:
	- Cap’n Proto
    - promise pipelining
    - object references
    - third-party handoff
    - performance-oriented serialization
    - compile-time schemas (downside)
  - Ocapn
    - [...]
    - free schemas
  
- security case study: auth in ethereum smart contracts
  - majority of code (and vulns?) is custom auth logic
  - Delegator framework fixes this!

- AI Agents:
  - provide just the powers they need to do the task.
