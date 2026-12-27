import { createCn } from "cn/config";

/**
 * clsx + tailwind-merge. Knows our custom type scale (text-display/title/h3/lead)
 * so they are treated as font sizes, not colours (otherwise `cn("text-title
 * text-white")` would drop the size).
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "title", "h3", "lead"] }],
    },
  },
});
