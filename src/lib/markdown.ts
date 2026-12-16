export function renderSimpleMarkdown(md: string): string {
  const escaped = md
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
