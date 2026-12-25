import { defineVaporAsyncComponent, onUnmounted, type VaporComponent } from "vue";

export function exhibit(id: string, load: () => Promise<{ default: VaporComponent }>) {
  let observer: IntersectionObserver | undefined;
  onUnmounted(() => observer?.disconnect());
  return defineVaporAsyncComponent(async () => {
    if (!import.meta.env.SSR) {
      const section = document.getElementById(id);
      if (section?.querySelector("[role], button")) {
        await new Promise<void>(resolve => {
          observer = new IntersectionObserver(([entry]) => {
            if (entry?.isIntersecting) {
              observer?.disconnect();
              resolve();
            }
          }, { rootMargin: "400px" });
          observer.observe(section);
        });
      }
    }
    return load();
  });
}
