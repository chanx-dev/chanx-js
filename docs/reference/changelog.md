---
outline: [2, 3]
---

<script setup>
import { data as changelogs } from './changelog.data.ts';
</script>

# Changelog

Each package has its own version and changelog. The hundreds of a major are the chanx
contract: every 2xx package, and every 2.x one before it, speaks contract 2, so any of
those clients works with any of those servers. See [Versions](/design#versions). Releases are
also on [GitHub](https://github.com/chanx-dev/chanx-js/releases).

## @chanx-js/server

<div v-html="changelogs.server" />

## @chanx-js/client

<div v-html="changelogs.client" />

## @chanx-js/codegen

<div v-html="changelogs.codegen" />

## @chanx-js/layers

<div v-html="changelogs.layers" />

## @chanx-js/nestjs

<div v-html="changelogs.nestjs" />

## Up to 2.0.0

Until 2.0.0, every package was released together, from one changelog.

<div v-html="changelogs.lockstep" />
