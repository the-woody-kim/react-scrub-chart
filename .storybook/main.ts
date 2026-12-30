import { defineMain } from "@storybook/react-vite/node";

export default defineMain({
  // Kept out of src/: everything there is compiled into the published package.
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
});
