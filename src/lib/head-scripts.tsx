import React from "react";

const ATTR_NAME_MAP: Record<string, string> = {
  charset: "charSet",
  crossorigin: "crossOrigin",
  "http-equiv": "httpEquiv",
  nomodule: "noModule",
  referrerpolicy: "referrerPolicy",
  fetchpriority: "fetchPriority",
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  contenteditable: "contentEditable",
  novalidate: "noValidate",
  readonly: "readOnly",
  srcset: "srcSet",
  imagesizes: "imageSizes",
  imagesrcset: "imageSrcSet",
  hreflang: "hrefLang",
  media: "media",
  as: "as",
  rel: "rel",
  href: "href",
  type: "type",
  name: "name",
  content: "content",
  property: "property",
  id: "id",
  src: "src",
  async: "async",
  defer: "defer",
  nonce: "nonce",
  integrity: "integrity",
  sizes: "sizes",
};

const BOOLEAN_ATTRS = new Set(["async", "defer", "noModule", "readOnly", "noValidate"]);

function parseAttributes(rawAttrs: string): Record<string, string | boolean> {
  const props: Record<string, string | boolean> = {};
  const attrRegex =
    /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const rawName = match[1];
    if (!rawName || rawName === "/") continue;
    const lower = rawName.toLowerCase();
    const mapped = ATTR_NAME_MAP[lower] || rawName;
    const val = match[2] ?? match[3] ?? match[4];

    if (val === undefined) {
      if (BOOLEAN_ATTRS.has(mapped) || lower === "async" || lower === "defer") {
        props[mapped] = true;
      } else {
        props[mapped] = "";
      }
    } else if (BOOLEAN_ATTRS.has(mapped)) {
      props[mapped] = val !== "false";
    } else {
      props[mapped] = val;
    }
  }
  return props;
}

/**
 * Parses admin-supplied HTML head tags (<meta>, <link>, <script>, <style>, <noscript>)
 * into genuine React elements so Next.js renders them cleanly inside <head> during SSR.
 */
export function renderHeadScriptNodes(rawInput?: string | null): React.ReactNode[] {
  const cleaned = String(rawInput || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
  if (!cleaned) return [];

  const nodes: React.ReactNode[] = [];
  const tagRegex =
    /<(script|style|noscript)([^>]*)>([\s\S]*?)<\/\1>|<(meta|link)([^>]*?)\/?\s*>/gi;

  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    idx += 1;
    if (match[1]) {
      const tag = match[1].toLowerCase();
      const props = parseAttributes(match[2] || "");
      const body = (match[3] || "").trim();

      if (tag === "script") {
        nodes.push(
          body ? (
            <script
              key={`head-script-${idx}`}
              {...props}
              dangerouslySetInnerHTML={{ __html: body }}
            />
          ) : (
            <script key={`head-script-${idx}`} {...props} />
          )
        );
      } else if (tag === "style") {
        nodes.push(
          <style
            key={`head-style-${idx}`}
            {...props}
            dangerouslySetInnerHTML={{ __html: body }}
          />
        );
      } else if (tag === "noscript") {
        nodes.push(
          <noscript
            key={`head-noscript-${idx}`}
            {...props}
            dangerouslySetInnerHTML={{ __html: body }}
          />
        );
      }
    } else if (match[4]) {
      const tag = match[4].toLowerCase();
      const props = parseAttributes(match[5] || "");
      if (tag === "meta") {
        nodes.push(<meta key={`head-meta-${idx}`} {...props} />);
      } else if (tag === "link") {
        nodes.push(<link key={`head-link-${idx}`} {...props} />);
      }
    }
  }

  // If the admin pasted bare JS without <script> tags, wrap it in an inline <script>
  if (nodes.length === 0 && !cleaned.startsWith("<")) {
    nodes.push(
      <script key="head-inline-js" dangerouslySetInnerHTML={{ __html: cleaned }} />
    );
  }

  return nodes;
}

/**
 * Parses admin-supplied footer script/HTML tags (<script>, <style>, <noscript>, or bare JS)
 * for placement directly before </body>.
 */
export function renderFooterScriptNodes(rawInput?: string | null): React.ReactNode {
  const cleaned = String(rawInput || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
  if (!cleaned) return null;

  const hasTags = /<\s*(script|style|noscript|link|meta|div|span|iframe)\b/i.test(cleaned);
  if (!hasTags) {
    return (
      <script
        key="footer-inline-js"
        dangerouslySetInnerHTML={{ __html: cleaned }}
      />
    );
  }

  // Parse <script>, <style>, <noscript> tags cleanly so inline scripts execute natively on SSR/navigation
  const nodes: React.ReactNode[] = [];
  const tagRegex = /<(script|style|noscript)([^>]*)>([\s\S]*?)<\/\1>/gi;
  let lastIndex = 0;
  let idx = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    const before = cleaned.slice(lastIndex, match.index).trim();
    if (before) {
      nodes.push(
        <div
          key={`footer-html-${idx++}`}
          dangerouslySetInnerHTML={{ __html: before }}
        />
      );
    }

    const tag = match[1].toLowerCase();
    const props = parseAttributes(match[2] || "");
    const body = (match[3] || "").trim();

    if (tag === "script") {
      nodes.push(
        body ? (
          <script
            key={`footer-script-${idx++}`}
            {...props}
            dangerouslySetInnerHTML={{ __html: body }}
          />
        ) : (
          <script key={`footer-script-${idx++}`} {...props} />
        )
      );
    } else if (tag === "style") {
      nodes.push(
        <style
          key={`footer-style-${idx++}`}
          {...props}
          dangerouslySetInnerHTML={{ __html: body }}
        />
      );
    } else if (tag === "noscript") {
      nodes.push(
        <noscript
          key={`footer-noscript-${idx++}`}
          {...props}
          dangerouslySetInnerHTML={{ __html: body }}
        />
      );
    }

    lastIndex = tagRegex.lastIndex;
  }

  const tail = cleaned.slice(lastIndex).trim();
  if (tail) {
    nodes.push(
      <div
        key={`footer-html-${idx++}`}
        dangerouslySetInnerHTML={{ __html: tail }}
      />
    );
  }

  return nodes;
}
