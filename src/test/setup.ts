// Polyfill localStorage for jsdom/Node 26 environments where it's missing.
class MemStorage implements Storage {
  private data = new Map<string, string>();
  get length() { return this.data.size; }
  clear() { this.data.clear(); }
  getItem(key: string) { return this.data.has(key) ? this.data.get(key)! : null; }
  key(index: number) { return Array.from(this.data.keys())[index] ?? null; }
  removeItem(key: string) { this.data.delete(key); }
  setItem(key: string, value: string) { this.data.set(key, String(value)); }
}

if (typeof globalThis.localStorage === "undefined" || typeof (globalThis as { localStorage?: Storage }).localStorage?.clear !== "function") {
  const store = new MemStorage();
  Object.defineProperty(globalThis, "localStorage", { value: store, writable: true });
}
if (typeof window !== "undefined" && (typeof window.localStorage === "undefined" || typeof window.localStorage.clear !== "function")) {
  Object.defineProperty(window, "localStorage", { value: globalThis.localStorage, writable: true });
}