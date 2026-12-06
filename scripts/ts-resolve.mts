/** Node resolver for Vite-style extensionless relative imports in tests. */
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith(".") && !/\.[cm]?[jt]sx?$/.test(specifier)) {
    try {
      return await nextResolve(`${specifier}.ts`, context);
    } catch { /* try the original specifier */ }
  }
  return nextResolve(specifier, context);
}
