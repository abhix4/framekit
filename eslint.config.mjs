import next from "eslint-config-next";
export default [
  ...next,
  {
    rules: {
      "react-hooks/set-state-in-effect": "off",
    },
  },
  { ignores: ["src/catalog.ts", "public/**", "test-results/**"] },
];
