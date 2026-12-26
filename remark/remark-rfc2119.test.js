import { expect, test } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import remarkRfc2119 from "./remark-rfc2119.js";


const render = async (markdown) => String(await unified()
  .use(remarkParse)
  .use(remarkRfc2119)
  .use(remarkRehype)
  .use(rehypeStringify)
  .process(markdown));

test.each([
  ["MUST", "NOT", "must-not"],
  ["SHALL", "NOT", "shall-not"],
  ["SHOULD", "NOT", "should-not"],
  ["NOT", "REQUIRED", "not-required"],
  ["NOT", "RECOMMENDED", "not-recommended"]
])("preserves %s %s as one keyword across line endings", async (first, second, cssClass) => {
  for (const separator of [" ", "\n", "\r\n", "\t", "  "]) {
    const phrase = first + separator + second;
    const result = await render(`Before ${phrase} after.`);
    expect(result).toBe(`<p>Before <span class="rfc2119 ${cssClass}">${phrase}</span> after.</p>`);
  }
});

test("keeps keyword marking inside sentences but excludes code and links", async () => {
  const result = await render("MUSTARD SHOULD NOT fail; `MUST NOT` [SHALL NOT](https://example.com)");
  expect(result).toBe("<p>MUSTARD <span class=\"rfc2119 should-not\">SHOULD NOT</span> fail; <code>MUST NOT</code> <a href=\"https://example.com\">SHALL NOT</a></p>");
});

test("does not combine keywords across separate paragraphs", async () => {
  const result = await render("MUST\r\n\r\nNOT");
  expect(result).toBe("<p><span class=\"rfc2119 must\">MUST</span></p>\n<p>NOT</p>");
});
