// The only Node global step files may use: the named base URLs reach them as
// APP_BASE_URL_<NAME> (ADR 0027). Declared here because the kit has no
// @types/node. Vendored by the Factory into .factory/e2e/; do not edit.
declare const process: { readonly env: Record<string, string | undefined> };
