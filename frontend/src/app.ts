import { createApp, h } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';

createInertiaApp({
  resolve: (name: string) => {
    const pages = import.meta.glob('./pages/**/*.vue', { eager: true });
    const mod = (pages as Record<string, any>)[`./pages/${name}.vue`];
    if (!mod) {
      throw new Error(`Página de Inertia no encontrada: ${name}`);
    }
    return mod;
  },
  setup({ el, App, props, plugin }) {
    createApp({ render: () => h(App, props) })
      .use(plugin)
      .mount(el);
  },
});