import specPreset from "./.remarkrc-specs.js";
import lintPreset from "../.remarkrc-lint.js";
import remarkLintJsonExamples from "../remark/remark-lint-json-examples.js";


export default {
  plugins: [
    remarkLintJsonExamples,
    specPreset,
    lintPreset
  ]
};
