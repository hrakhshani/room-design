import type { DesignConfig, StylePreset, ColorScheme } from "../components/DesignControls";

const STYLE_DESCRIPTIONS: Record<StylePreset, string> = {
  scandinavian:
    "contemporary Scandinavian style — warm greige walls, light oak herringbone parquet, matte white flat-front built-ins with thin oak trim, woven rattan pendant light, layered linen bedding in white and sage green",
  modern:
    "sleek modern minimalist style — crisp white walls, polished concrete-look flooring, handle-less gloss cabinetry, recessed LED strip lighting, monochrome palette with a single bold accent",
  industrial:
    "urban industrial style — exposed brick-effect wall panel, dark steel frames, Edison bulb pendant lights, raw timber shelving, charcoal and warm amber palette",
  japandi:
    "Japandi (Japanese-Scandinavian fusion) style — warm off-white walls, natural bamboo and ash wood tones, low-profile platform furniture, wabi-sabi ceramic accents, muted sage and sand palette",
  bohemian:
    "eclectic bohemian style — warm terracotta walls, patterned vintage rug, macramé wall hanging, rattan furniture, layered textiles in rust, ochre, and deep teal",
  traditional:
    "classic traditional style — warm ivory walls with decorative crown molding, rich mahogany-stained wood furniture, tailored upholstered headboard, silk drapes, warm brass hardware",
};

const COLOR_DESCRIPTIONS: Record<ColorScheme, string> = {
  warm_neutral: "warm neutral palette — beige, linen, camel, and soft off-white tones",
  cool_grey: "cool grey palette — slate, silver, and crisp white tones",
  earthy: "earthy tone palette — burnt sienna, warm terracotta, forest green, and walnut brown",
  monochrome: "monochrome palette — pure white, mid grey, and near-black",
  sage_green: "sage green palette — dusty green, warm cream, and natural wood",
  terracotta: "terracotta palette — clay orange, warm sand, and deep rust",
};

const FURNITURE_PHRASES: Record<string, string> = {
  wardrobe:
    "floor-to-ceiling built-in wardrobe units along the back wall with flat-front push-to-open doors in a finish that matches the overall style",
  desk:
    "a designer work desk with a sleek task lamp and an ergonomic designer chair",
  plants:
    "one or two carefully placed potted plants (Monstera or Fiddle Leaf Fig) on the windowsill and floor",
  rug:
    "a soft area rug in a natural fiber (jute or wool) beneath the work area",
  curtains:
    "floor-length linen curtains framing the window in a complementary tone",
  bookshelf:
    "a wall-mounted floating bookshelf with curated books and small objects",
  pendant_light:
    "a designer pendant ceiling light replacing any existing ceiling fixture",
  armchair:
    "a comfortable upholstered armchair with a small side table in the corner",
};

export function buildPrompt(config: DesignConfig): string {
  const styleDesc = STYLE_DESCRIPTIONS[config.style];
  const colorDesc = COLOR_DESCRIPTIONS[config.colors];

  const furnitureParts = config.furniture
    .map((f) => FURNITURE_PHRASES[f])
    .filter(Boolean);

  const furnitureText =
    furnitureParts.length > 0
      ? `Include these specific elements: ${furnitureParts.join("; ")}.`
      : "";

  const customText = config.customPrompt.trim()
    ? `Additional requirements: ${config.customPrompt.trim()}.`
    : "";

  return `Redesign this bedroom as a professional interior designer specialising in ${styleDesc}. Use a ${colorDesc}.

${furnitureText}

STRICT LAYOUT PRESERVATION RULES — do NOT violate these under any circumstances:
- KEEP the window in the EXACT same position and size on the wall where it currently sits.
- KEEP any electric meter, fuse box, or utility panel EXACTLY where it is — it must remain fully visible.
- KEEP the same door frame position and proportions.
- KEEP the same room dimensions and camera perspective (wide-angle view from the doorway).
- Do NOT add or remove walls, windows, or structural elements.
- Do NOT block the window with furniture.

Only change: furniture, finishes, wall colors, flooring, lighting fixtures, textiles, and decorative objects.

${customText}

Shot in the style of an Architectural Digest interior feature — warm natural daylight through the window, soft warm ambient lighting from fixtures, wide-angle interior photography perspective.`.trim();
}
