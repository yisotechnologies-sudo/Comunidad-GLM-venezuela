<script setup lang="ts">
import { Head } from '@inertiajs/vue3';

defineProps<{
  title: string;
  subtitle: string;
  message: string;
  features: string[];
}>();
</script>

<template>
  <Head :title="title" />
  <main style="font-family: system-ui; max-width: 720px; margin: 3rem auto; padding: 0 1rem;">
    <h1>{{ title }}</h1>
    <h2>{{ subtitle }}</h2>
    <p>{{ message }}</p>
    <ul>
      <li v-for="f in features" :key="f">{{ f }}</li>
    </ul>
    <p><a href="/health">/health</a></p>
  </main>
</template>