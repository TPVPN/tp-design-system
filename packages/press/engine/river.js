// Synced from tp-web/components/press/river.js by packages/press/sync.mjs. Do not edit here.
/** The river every camera follows: x of its middle at depth z. */
export const river = (z) => 7 * Math.sin(z * 0.042 + 0.4) + 3.5 * Math.sin(z * 0.1 + 1);
