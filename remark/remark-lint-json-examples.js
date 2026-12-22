import { visit } from "unist-util-visit";


export default function remarkLintJsonExamples() {
  return (tree, file) => {
    visit(tree, "code", (node) => {
      if (node.lang !== "json" && node.lang !== "jsonschema") {
        return;
      }

      try {
        JSON.parse(node.value);
      } catch (error) {
        file.message(`Invalid JSON in ${node.lang} code block: ${error.message}`, {
          place: node.position?.start,
          source: "remark-lint-json-examples",
          ruleId: "invalid-json"
        });
      }
    });
  };
}
