# @chanx-js/server

## 201.0.0

### Major Changes

- No code changes since 2.2.1. The version now carries the chanx contract in the hundreds of the major: 201 is contract 2, API 1. Any package whose major starts with 2 works with any other, in any language. See [chanx.dev](https://chanx.dev/#versions).

## 2.2.1

### Patch Changes

- 7342d51: Handlers start in the order frames arrive, as in chanx: a frame without a payload no longer overtakes the one before it. Synchronous schemas are no longer awaited.
- 4a1a8b4: `.passthrough()` relays a published event as sent once it validates, instead of its parsed value, so a schema's transforms (such as base64 to bytes) no longer reach the client. Fields a schema would default are no longer filled in on the way out; the message type already requires them.

## 2.2.0

### Minor Changes

- 215258b: AsyncAPI documents list the error payload schemas, `ChanxProblem` and `ChanxProblemError`, as chanx does, so generated clients get typed errors. Envelope integers (`version`, `seq`) are read leniently as chanx reads them: `"12"`, `"1_000"`, `"12.0"` and `true` are accepted.
- a59d0b1: Error frames now carry chanx's standard error format, an RFC 9457 problem details object with a `type` URI, and for validation failures `errors` giving each failure's JSON Schema `keyword` and a JSON `pointer`. Set `errorFormat: 'pydantic'` in `createChanx` to keep the earlier payloads. The client exports `isProblem()`, `ErrorType` and the `Problem` type.

## 2.1.4

### Patch Changes

- 63fdb6b: A handler's `output` now also declares what it broadcasts, as chanx's `output_type` does: a handler with `output` may return nothing. `emits` is for messages sent outside any handler.

## 2.1.3

### Patch Changes

- 43268f3: Say in the README that the package supports plain JavaScript as well as TypeScript.

## 2.1.2

### Patch Changes

- 91e6aa7: Point the repository, homepage and issue links at the chanx-dev org and the js.chanx.dev docs.
- Updated dependencies [91e6aa7]
  - @chanx-js/layers@2.1.1

## 2.1.1

### Patch Changes

- 460ab29: List the supported runtimes in the package README: Node with ws, Express, Koa, Fastify, Hono, NestJS, Bun and Deno.

## 2.1.0

### Minor Changes

- 8bae122: Match chanx 2.12: a refused authentication closes with `4000 + status` (`4401`, `4403`, or `4500` when `authenticate` throws). AsyncAPI documents request and reply messages with a `ref` correlationId; a consumer's new `credentials` option becomes security schemes, operation security and a WebSocket binding; `servers` and `securitySchemes` options describe the rest. The docs page loads a pinned, hash-checked release of its assets, and the `docs` option points it at your own copies.

## 2.0.2

### Patch Changes

- e1abc6a: The package README says what the package is for, shows a working example, and links to the docs.
- Updated dependencies [e1abc6a]
  - @chanx-js/layers@2.0.1

## 2.0.1

### Patch Changes

- c797122: Depend on any compatible 2.x of `@chanx-js/layers` and `@chanx-js/server`, not only the exact version released alongside.
