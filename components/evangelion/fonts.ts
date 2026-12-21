import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/share-tech-mono/latin-400.css";
import "@fontsource/league-gothic/latin-400.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
// Full CJK faces, split by unicode-range so a page only fetches the glyph
// chunks its copy actually uses. Shippori Mincho B1 ExtraBold stands in for
// the show's title-card face; Noto Serif TC covers Traditional glyphs that a
// Japanese font lacks.
import "@fontsource/shippori-mincho-b1/500.css";
import "@fontsource/shippori-mincho-b1/800.css";
import "@fontsource/noto-serif-tc/900.css";
// Simplified Chinese headings (zh-CN pages)
import "@fontsource/noto-serif-sc/900.css";

/** Class that sets the EVA font tokens (see .eva-fonts in evangelion.css). */
export const evaFontVariables = "eva-fonts";
