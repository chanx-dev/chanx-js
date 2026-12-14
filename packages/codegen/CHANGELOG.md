# @chanx-js/codegen

## 201.0.0

### Major Changes

- No code changes since 2.1.3. The version now carries the chanx contract in the hundreds of the major: 201 is contract 2, API 1. Any package whose major starts with 2 works with any other, in any language. See [chanx.dev](https://chanx.dev/#versions).

## 2.1.3

### Patch Changes

- b16670f: `--ambient` output compiles: channels no longer import reused globals from `schemas`, which stays a module when every type is reused.
- d114640: Format with a project's prettier 2 instead of crashing; a prettier with no usable API leaves the output unformatted, with a warning.

## 2.1.2

### Patch Changes

- 91e6aa7: Point the repository, homepage and issue links at the chanx-dev org and the js.chanx.dev docs.

## 2.1.1

### Patch Changes

- e1abc6a: The package README says what the package is for, shows a working example, and links to the docs.

## 2.1.0

### Minor Changes

- f7c72a3: Generated channels and topics carry what answers each request, from the schema's `reply`, so `request()` is typed by the action sent. The output needs `@chanx-js/client` 2.1 or later.

### Patch Changes

- 3e777a3: Generated relative imports carry the `.js` extension, so the output compiles under TypeScript's `NodeNext` resolution and runs on Node's ESM.
- 6f5857e: `channels.ts` imports `defineTopic` only when a channel has topics, so it compiles under `noUnusedLocals`, as in Vite's templates.
