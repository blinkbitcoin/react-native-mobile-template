// The React, React Compiler and Expo rules, from the shared preset. Biome
// lints the rest. The ignores are this app's generated code, as they were
// under ESLint. AppText is this app's Text, so the accessible-name rule reads
// text inside it as a control's visible name.
import { createOxlintConfig } from '@blinkbitcoin/app-tooling/presets/oxlint';
import { defineConfig } from 'oxlint';

export default defineConfig(
  createOxlintConfig({
    ignores: ['src/graphql/generated/**', 'src/i18n/locales/**/messages.ts'],
    a11y: { textComponents: ['AppText'] },
  }),
);
