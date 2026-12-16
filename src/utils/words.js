export const countWords = (paras = []) =>
  paras.reduce((n, p) => n + (p.trim() ? p.trim().split(/\s+/).length : 0), 0);
