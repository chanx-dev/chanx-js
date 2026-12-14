# Ecosystem

chanx-js is the TypeScript side of the chanx family. They share one protocol, so their
parts work together.

## chanx

[chanx](https://github.com/chanx-dev/chanx) is the original: the same framework for
Python, on Django Channels and FastAPI, with Pydantic messages, AsyncAPI generation and
testing utilities. Its [documentation](https://python.chanx.dev) covers the Python
side.

- A chanx-js client talks to a chanx server: generate it from the server's AsyncAPI.
- A chanx-js server and a chanx server share one Redis. See
  [Python and Node together](/advanced/python).
- Contracts move together: a 2xx version of chanx-js speaks the same contract as a 2xx
  version of chanx. See [Versions](/design#versions).

## chanx-go

[chanx-go](https://go.chanx.dev/) is the Go implementation: messages as structs, a consumer
as a struct of handler methods, on net/http, gin, echo or Fiber. It emits the same AsyncAPI
document, so `@chanx-js/codegen` generates clients for a Go server unchanged, and Go, Node
and Python servers can share one Redis.

## chanx-rs

[chanx-rs](https://rs.chanx.dev/) is the Rust implementation: messages as structs, a
consumer as an `impl` block of handler methods, on axum, actix-web, warp, poem, salvo,
Rocket or hyper. It emits the same AsyncAPI document too, so `@chanx-js/codegen` generates
clients for a Rust server unchanged, and it can share the same Redis.

## chanx-kit

[chanx-kit](https://kit.chanx.dev/) is a set of WebSocket components
for chanx, such as notifications, chat with replayed history, a presence roster and an
agent streaming tokens. Each is copied into your project with one command, as code you
own, in the spirit of shadcn/ui. Server kits are Python; UI kits, React first, are
installed the same way, and its FastAPI and React template types the client from the
server's schema.
