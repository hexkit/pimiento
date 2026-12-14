const HTML_ESCAPES: Readonly<Record<string, string>> = {
  '"': '&quot;',
  '&': '&amp;',
  "'": '&#39;',
  '<': '&lt;',
  '>': '&gt;',
};
const HTML_SPECIAL_CHARACTERS: RegExp = /["&'<>]/g;

export function escapeHtml(value: string): string {
  return value.replaceAll(
    HTML_SPECIAL_CHARACTERS,
    (character: string): string => HTML_ESCAPES[character] ?? character,
  );
}
