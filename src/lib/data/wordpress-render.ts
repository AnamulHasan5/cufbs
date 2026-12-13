import "server-only";
import { createElement, type ReactNode } from "react";
import { parseDocument } from "htmlparser2";

type HtmlNodes = ReturnType<typeof parseDocument>["children"];

const tags = new Set("a article b blockquote br caption code dd del details div dl dt em figcaption figure h2 h3 h4 h5 h6 hr i li mark ol p pre s small span strong sub summary sup table tbody td tfoot th thead tr u ul".split(" "));
const skip = new Set(["script", "style", "iframe", "svg", "math", "template", "object", "form"]);
const maxDepth = 64;

export function approvedUrl(value: unknown, base: string, allowedOrigins?: readonly string[]): URL | null {
  const url = typeof value === "string" && value.trim() ? URL.parse(value, base) : null;
  if (!url || url.protocol !== "https:" || url.username || url.password) return null;
  return !allowedOrigins || allowedOrigins.includes(url.origin) ? url : null;
}

const articleAnchor = /^[\p{L}\p{M}\p{N}_-]{1,128}$/u;

function localAnchor(fragment: string): string | null {
  try {
    const value = decodeURIComponent(fragment);
    return articleAnchor.test(value) ? value : null;
  } catch {
    return null;
  }
}

export function renderEditorialHtml(html: string, base: string, imageOrigins: readonly string[]): ReactNode {
  const root = parseDocument(html).children;
  const anchors = new Map<string, object>();
  function collect(nodes: HtmlNodes, depth: number): void {
    if (depth > maxDepth) return;
    for (const node of nodes) {
      if (node.type !== "tag" || skip.has(node.name)) continue;
      const id = node.attribs.id;
      if (id && articleAnchor.test(id) && (tags.has(node.name) || node.name === "h1") && !anchors.has(id)) anchors.set(id, node);
      collect(node.children, depth + 1);
    }
  }
  collect(root, 0);

  function render(nodes: HtmlNodes, depth: number): ReactNode[] {
    if (depth > maxDepth) return [];
    return nodes.map((node, key) => {
      if (node.type === "text") return node.data;
      if (node.type !== "tag" || skip.has(node.name)) return null;
      if (node.name === "img") {
        const url = approvedUrl(node.attribs.src, base, imageOrigins);
        return url ? createElement("img", {
          key, src: url.href, alt: node.attribs.alt ?? "", loading: "lazy", referrerPolicy: "no-referrer",
          style: { maxWidth: "100%", height: "auto" },
        }) : null;
      }
      const children = render(node.children, depth + 1);
      const id = anchors.get(node.attribs.id) === node ? `editorial-${node.attribs.id}` : undefined;
      if (node.name === "a") {
        const raw = node.attribs.href?.trim();
        if (raw?.startsWith("#")) {
          const target = localAnchor(raw.slice(1));
          return target && anchors.has(target) ? createElement("a", { key, id, href: `#editorial-${target}` }, children) : createElement("span", { key, id }, children);
        }
        const url = approvedUrl(raw, base);
        return url ? createElement("a", { key, id, href: url.href, rel: "noopener noreferrer" }, children) : id ? createElement("span", { key, id }, children) : children;
      }
      const tag = node.name === "h1" ? "h2" : node.name;
      if (!tags.has(tag)) return children;
      return createElement(tag, { key, id }, tag === "br" || tag === "hr" ? undefined : children);
    });
  }
  return render(root, 0);
}
