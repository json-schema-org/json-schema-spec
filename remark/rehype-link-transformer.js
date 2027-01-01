import { existsSync } from "node:fs";
import { basename, isAbsolute, relative, resolve } from "node:path";
import { basename as posixBasename } from "node:path/posix";
import { fileURLToPath, pathToFileURL } from "node:url";
import { visit } from "unist-util-visit";


const repoRoot = resolve(import.meta.dirname, "..");
const specsDir = resolve(repoRoot, "specs");
const ietfDir = resolve(repoRoot, "ietf");

const EXTERNAL_OR_SCHEME_PATTERN = /^(?:[a-zA-Z][a-zA-Z\d+.-]*:|\/\/)/;

const isInsideDir = (dir, target) => {
  const rel = relative(dir, target);
  return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
};

const isBuiltMarkdownTarget = (targetPath) => {
  if (!existsSync(targetPath)) {
    return false;
  }
  if (basename(targetPath).toLowerCase() === "readme.md") {
    return false;
  }
  return isInsideDir(specsDir, targetPath) || isInsideDir(ietfDir, targetPath);
};

const rehypeLinkTransformer = () => (tree, vfile) => {
  const sourcePath = vfile.history?.[0];
  if (!sourcePath || !existsSync(sourcePath)) {
    return;
  }

  const baseUrl = pathToFileURL(sourcePath);

  visit(tree, "element", (node) => {
    if (node.tagName !== "a") {
      return;
    }

    const rawHref = node.properties?.href;
    if (typeof rawHref !== "string" || rawHref.startsWith("#") || rawHref.startsWith("/") || EXTERNAL_OR_SCHEME_PATTERN.test(rawHref)) {
      return;
    }

    let resolved;
    let targetPath;
    try {
      resolved = new URL(rawHref, baseUrl);

      if (resolved.protocol !== "file:" || resolved.host !== "" || !resolved.pathname.endsWith(".md")) {
        return;
      }

      targetPath = fileURLToPath(resolved);
    } catch {
      return;
    }

    if (!isBuiltMarkdownTarget(targetPath)) {
      return;
    }

    const htmlFile = posixBasename(resolved.pathname).replace(/\.md$/, ".html");
    node.properties.href = `${htmlFile}${resolved.search}${resolved.hash}`;
  });
};

export default rehypeLinkTransformer;
