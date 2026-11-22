const memory = new Map();
export function storage(namespace) {
  const prefix = `portfolio-demo-${namespace}-`;
  return {
    getItem(key) { try { return localStorage.getItem(prefix + key); } catch { return memory.get(prefix + key) ?? null; } },
    setItem(key, value) { try { localStorage.setItem(prefix + key, String(value)); } catch { memory.set(prefix + key, String(value)); } },
    removeItem(key) { try { localStorage.removeItem(prefix + key); } catch {} memory.delete(prefix + key); }
  };
}
