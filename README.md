<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/chanx-dev/chanx-js/main/docs/public/brand/chanx-js-wordmark-dark.svg?v=4">
    <img alt="chanx-js" src="https://raw.githubusercontent.com/chanx-dev/chanx-js/main/docs/public/brand/chanx-js-wordmark.svg?v=4" height="72">
  </picture>
</h1>

[![@chanx-js/server](https://img.shields.io/npm/v/@chanx-js/server?label=%40chanx-js%2Fserver)](https://www.npmjs.com/package/@chanx-js/server)
[![@chanx-js/client](https://img.shields.io/npm/v/@chanx-js/client?label=%40chanx-js%2Fclient)](https://www.npmjs.com/package/@chanx-js/client)
[![CI](https://github.com/chanx-dev/chanx-js/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/chanx-dev/chanx-js/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Type-safe WebSockets for JavaScript and TypeScript, end to end.**

Declare your messages once, and chanx-js types both ends of the socket:

- **Server** (`@chanx-js/server`): routes each message by action to a validated, typed
  handler, broadcasts to groups (across processes over Redis), and documents the API as
  AsyncAPI. Runs on Node with `ws`, Express, Koa, Fastify, Hono, NestJS, Bun and Deno.
- **Client** (`@chanx-js/client` and `@chanx-js/codegen`): generated from the server's
  AsyncAPI, so a message the server does not accept fails to compile. Works in the
  browser, React, Vue, Svelte, Solid and Node services.

It speaks the [chanx](https://github.com/chanx-dev/chanx) protocol, so a chanx-js
client also talks to Python chanx servers (Django Channels, FastAPI), and Node and Python
servers can share one Redis.

**[Documentation](https://js.chanx.dev/)** ·
[Why chanx-js?](https://js.chanx.dev/introduction/why) ·
[Server guide](https://js.chanx.dev/server/) ·
[Client guide](https://js.chanx.dev/client/) ·
[API reference](https://js.chanx.dev/api/)

![A chanx-js consumer, the AsyncAPI docs generated from it, generating the client, and that client catching a typo](https://raw.githubusercontent.com/chanx-dev/chanx-js/main/docs/public/chanx-js-demo.gif)

## Why chanx-js

**Without it**, both ends parse strings and hope:

```ts
// server
socket.on('message', (raw) => {
  const data = JSON.parse(String(raw));
  if (data.action === 'chat') {
    if (typeof data.payload?.text !== 'string') return socket.send('{"error":"bad"}');
    for (const peer of rooms.get(room) ?? []) peer.send(JSON.stringify(/* ... */));
  } else if (data.action === 'ping') {
    socket.send(JSON.stringify({ action: 'pong' }));
  } // ...and on, with no docs and no types
});

// client
ws.onmessage = (event) => {
  const message = JSON.parse(event.data); // any
};
```

**With it**, each end is typed from the other:

```ts
// server
const chat = consumer('/ws/chat/{room}', {
  groups: (conn) => [`room.${conn.params.room}`],
}).on(Chat, { output: Notice }, (m, ctx) =>
  ctx.broadcast(Notice.create({ text: m.payload.text })),
);

// client, generated from the server's AsyncAPI
connection.on('notice', (message) => message.payload.text); // string
connection.send({ action: 'chat', payload: { txt: 'hi' } }); // compile error
```

What it takes off your hands:

- **Routing**: handlers per action, not `if`/`else` chains.
- **Validation**: payloads checked by Zod, Valibot, ArkType or any Standard Schema.
- **Groups and broadcasts**: across processes, through a Redis layer compatible with
  Python's.
- **Topics**: many subscriptions over one socket, reference counted, restored on
  reconnect.
- **Requests**: `await connection.request(...)` gets the reply to that message, typed
  from the server's schema.
- **Docs and clients**: AsyncAPI 3 from your code, and a typed client generated from it.
- **Testing**: helpers to send, receive and capture broadcasts in your test runner.

## Quick start

A server, on Node's own HTTP server:

```bash
npm install @chanx-js/server ws zod
```

```ts
// server.ts
import { createServer } from 'node:http';
import { z } from 'zod';
import {
  PingMessage,
  PongMessage,
  consumer,
  createChanx,
  defineMessage,
} from '@chanx-js/server';
import { asyncapiMiddleware, attachChanx } from '@chanx-js/server/node';

const Chat = defineMessage('chat', z.object({ text: z.string() }));
const Notice = defineMessage('notice', z.object({ text: z.string() }));

const chat = consumer('/ws/chat/{room}', {
  name: 'chat',
  groups: (conn) => [`room.${conn.params.room}`],
})
  .on(PingMessage, { output: PongMessage }, () => PongMessage.create())
  .on(Chat, { output: Notice }, (m, ctx) =>
    ctx.broadcast(Notice.create({ text: m.payload.text })),
  );

const chanx = createChanx({ consumers: [chat] });
const server = createServer(asyncapiMiddleware(chanx)); // docs at /asyncapi
attachChanx(server, chanx);
server.listen(8000);
```

A client, generated from the running server:

```bash
npm install @chanx-js/client
npx @chanx-js/codegen http://localhost:8000/asyncapi.json   # writes src/generated
```

```ts
// client.ts
import { createClient } from '@chanx-js/client';
import { chat } from './src/generated/index.js';

const client = createClient({ baseUrl: 'ws://localhost:8000' });
const connection = client.connect(chat, { params: { room: 'lobby' } });

connection.on('notice', (message) => console.log(message.payload.text));
const pong = await connection.request({ action: 'ping' }); // typed: PongMessage
connection.send({ action: 'chat', payload: { text: 'hello' } });
```

Run the server, then the client: it prints `hello`, broadcast back to everyone in
`lobby`. The same client runs in a browser, in React through `useChannel`, or in another
Node service (Node 22 or later has `WebSocket` built in).

## Packages

| Package                                 | What it does                                                                       |
| --------------------------------------- | ---------------------------------------------------------------------------------- |
| [`@chanx-js/server`](packages/server)   | Consumers, topics, groups, AsyncAPI and testing helpers.                           |
| [`@chanx-js/client`](packages/client)   | The client runtime, with no dependencies, plus React, Vue, Svelte, Solid bindings. |
| [`@chanx-js/codegen`](packages/codegen) | Generates typed channels from any chanx AsyncAPI schema, Node or Python.           |
| [`@chanx-js/layers`](packages/layers)   | Channel layers, so broadcasts reach every process; Redis, shared with Python.      |
| [`@chanx-js/nestjs`](packages/nestjs)   | Consumers and topics as NestJS gateways, with guards, pipes and DI.                |

A version's major carries the chanx contract in its hundreds: 201 is contract 2, API 1. Any
2xx client works with any 2xx server, in Node, Python, Go or Rust. See
[Versions](https://js.chanx.dev/design#versions).

## Works with

- **Servers**: Node's `http`, Fastify, Hono, NestJS, and Bun, Deno and other runtimes
  through [crossws](https://crossws.h3.dev).
- **Clients**: browsers, React, Vue, Svelte, Solid, and Node, Bun or Deno scripts and
  services.
- **Python**: [chanx](https://github.com/chanx-dev/chanx) servers on Django Channels
  or FastAPI.

## Ecosystem

- [chanx](https://github.com/chanx-dev/chanx): the original, for Django Channels and
  FastAPI.
- [chanx-go](https://go.chanx.dev/): the Go implementation, servers and a typed client
  generator, on the same protocol and Redis layer.
- [chanx-rs](https://rs.chanx.dev/): the Rust implementation, servers and a typed client
  generator, on the same protocol and Redis layer.
- [chanx-kit](https://kit.chanx.dev/): WebSocket components for chanx,
  such as notifications, chat and presence, copied into your project in one command.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests and releases, and the
[design notes](https://js.chanx.dev/design) for why things are built
the way they are.

## License

MIT
