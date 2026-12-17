export function isHtmlContent(input: string): boolean {
  return /<\/?(p|h[1-6]|ul|ol|li|blockquote|figure|figcaption|table|thead|tbody|tr|th|td|strong|em|u|s|a|img|hr|div|br)\b/i.test(
    input
  );
}

function sanitizeRichHtml(html: string): string {
  return (
    html
      // Remove dangerous tags and their contents
      .replace(/<\s*(script|style|iframe|object|embed|svg|form|meta|link|base)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, "")
      .replace(/<\s*(script|style|iframe|object|embed|svg|form|meta|link|base|input)\b[^>]*\/?>/gi, "")
      // Strip inline JS event handlers (onclick=, onerror=, onload=, ...)
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      // Block javascript:, vbscript:, data:text/html URLs in href/src
      .replace(
        /\s(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"]*"|'\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^']*')/gi,
        ' $1="#"'
      )
  );
}

export function renderSimpleMarkdown(input: string): string {
  if (!input) return "";

  // Preserve & sanitize CKEditor rich HTML output directly
  if (isHtmlContent(input)) {
    return sanitizeRichHtml(input);
  }

  const escaped = input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const lines = escaped.split(/\r?\n/);
  const out: string[] = [];
  let inList = false;

  const formatInline = (text: string) =>
    text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>");

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      continue;
    }

    if (line.startsWith("### ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(
        `<h3 class="font-serif-display text-2xl font-bold text-[#111111] mt-8 mb-3">${formatInline(
          line.slice(4)
        )}</h3>`
      );
    } else if (line.startsWith("## ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(
        `<h2 class="font-serif-display text-3xl font-bold text-[#111111] mt-9 mb-4">${formatInline(
          line.slice(3)
        )}</h2>`
      );
    } else if (line.startsWith("- ") || /^\d+\.\s/.test(line)) {
      if (!inList) {
        out.push('<ul class="list-disc pl-6 space-y-2 my-4 text-[#333333]">');
        inList = true;
      }
      const itemText = line.replace(/^-\s+|^\d+\.\s+/, "");
      out.push(`<li>${formatInline(itemText)}</li>`);
    } else {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<p class="leading-relaxed text-[#333333] my-4">${formatInline(line)}</p>`);
    }
  }

  if (inList) out.push("</ul>");
  return out.join("\n");
}
