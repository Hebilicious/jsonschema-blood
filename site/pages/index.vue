<script setup lang="ts" vapor>
import Playground from "../src/components/Playground.vue";
import Stamp from "../src/components/Stamp.vue";
import { repository } from "../src/nav.ts";
import { data } from "../src/home.data.ts";

defineOptions({
  __page: {
    title: "jsonschema for Blood",
    description: "A JSON Schema Draft 2020-12 validator written in Blood, with regex as its only dependency.",
    frontmatter: {},
    headings: [],
  },
});
</script>

<template>
  <section class="hero">
    <div>
      <h1>jsonschema<span class="sr"> for Blood</span></h1>
      <p>A JSON Schema <mark>Draft 2020-12</mark> validator written in Blood. It passes all 1,300 required tests of the official suite, and <code>regex</code> is its only dependency.</p>
      <div class="actions">
        <a class="primary" href="/docs/">Get started <span aria-hidden="true">→</span></a>
        <a :href="repository">GitHub <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <Stamp />
  </section>
  <section id="playground" class="try">
    <h2>Try it</h2>
    <p>This is the package itself, compiled from Blood to WebAssembly. It runs in your browser, and what you type stays there.</p>
    <Playground />
  </section>
  <section class="row">
    <h2>Install</h2>
    <div>
      <p>Add the dependency to <code>package.blood</code>, then run <code>blood pkg lock &amp;&amp; blood pkg fetch</code>.</p>
      <div v-html="data.install"></div>
    </div>
  </section>
  <section class="row">
    <h2>Validate an order</h2>
    <div>
      <p><code>validate</code> checks the whole value and returns every error it finds, each with a JSON Pointer to the value that failed.</p>
      <div v-html="data.example"></div>
      <p>It prints</p>
      <div class="output" v-html="data.output"></div>
    </div>
  </section>
  <section class="row">
    <h2>Test results</h2>
    <div>
      <dl>
        <div><dt>1,300 / 1,300</dt><dd>required Draft 2020-12 tests, from all 46 files</dd></div>
        <div><dt>661 / 661</dt><dd>optional format tests, for the 14 formats it implements</dd></div>
        <div><dt>1</dt><dd>dependency, <code>regex</code> from the Blood package set</dd></div>
      </dl>
      <p>CI runs both suites on every pull request. <a href="/docs/compliance/">What is covered, and what is not</a></p>
    </div>
  </section>
  <section class="row">
    <h2>Decimal numbers stay decimal</h2>
    <p>Numbers are compared digit by digit, never as floats. <code>19.99</code> is a multiple of <code>0.01</code>, and <code>9007199254740993</code> is greater than <code>9007199254740992</code>.</p>
  </section>
  <section class="row">
    <h2>Bad input returns an error</h2>
    <p>A malformed schema fails to compile with a <code>SchemaError</code> that points at the keyword. A reference cycle fails validation, and the program keeps running.</p>
  </section>
</template>
