import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h1","h2","h3","h4","h5","h6","p","br","hr",
  "strong","em","u","s","del","ins","mark","sub","sup","small","code","pre","kbd",
  "ul","ol","li","dl","dt","dd",
  "blockquote","figure","figcaption","cite",
  "a","img","picture","source",
  "table","thead","tbody","tfoot","tr","th","td","caption","colgroup","col",
  "div","span","article","section","aside","header","footer","nav","main",
];

const ALLOWED_ATTRS: sanitizeHtml.IOptions["allowedAttributes"] = {
  "*": ["class", "id", "style"],
  a: ["href", "title", "target", "rel", "aria-label"],
  img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
  source: ["src", "srcset", "type", "media"],
  picture: [],
  th: ["scope", "colspan", "rowspan"],
  td: ["colspan", "rowspan"],
  col: ["span"],
  colgroup: ["span"],
};

export function sanitizeCmsHtml(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRS,
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
    },
    disallowedTagsMode: "discard",
  });
}
