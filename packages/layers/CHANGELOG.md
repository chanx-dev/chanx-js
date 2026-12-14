# @chanx-js/layers

## 201.0.0

### Major Changes

- No code changes since 2.1.1. The version now carries the chanx contract in the hundreds of the major: 201 is contract 2, API 1. Any package whose major starts with 2 works with any other, in any language. See [chanx.dev](https://chanx.dev/#versions).

## 2.1.1

### Patch Changes

- 91e6aa7: Point the repository, homepage and issue links at the chanx-dev org and the js.chanx.dev docs.

## 2.1.0

### Minor Changes

- f56c7e1: `RedisPubSubChannelLayer` takes a Redis Sentinel host, `{ sentinels, masterName }` as in Python's `{"sentinels": [...], "master_name": ...}`, and follows the master through a failover.

## 2.0.1

### Patch Changes

- e1abc6a: The package README says what the package is for, shows a working example, and links to the docs.
