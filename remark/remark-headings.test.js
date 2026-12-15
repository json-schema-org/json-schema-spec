import { describe, expect, test } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkNumberHeadings from "./remark-headings.js";


const sectionsFor = (count) => {
  const markdown = Array.from({ length: count }, () => "# %appendix% Title").join("\n\n");
  const tree = unified().use(remarkParse).parse(markdown);
  const file = { data: {}, message() {} };
  remarkNumberHeadings()(tree, file);
  return tree.children.map((heading) => heading.data.section);
};

describe("appendix labels", () => {
  test("labels the first appendices A, B, C", () => {
    expect(sectionsFor(3)).toEqual(["Appendix A", "Appendix B", "Appendix C"]);
  });

  test("continues with AA after Z", () => {
    const sections = sectionsFor(28);
    expect(sections[25]).toBe("Appendix Z");
    expect(sections[26]).toBe("Appendix AA");
    expect(sections[27]).toBe("Appendix AB");
  });

  test("rolls over from AZ to BA", () => {
    expect(sectionsFor(53)[52]).toBe("Appendix BA");
  });
});
