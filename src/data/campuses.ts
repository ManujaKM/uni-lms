/**
 * Campus cards on the home page ("Modules for students at") and the photo
 * credits page. Never use university logos or crests here.
 *
 * Photos live in /public/images/campuses/<slug>.webp: 4:5, about 600×750,
 * under 150 KB. A campus without a photo (imagePath null) shows a navy card
 * with a line drawing instead. To add one: drop the file in, set imagePath,
 * and fill in credit, licence and sourceUrl exactly as the source states them.
 * The cards also fall back to the drawing if a listed file fails to load.
 */

export type Campus = {
  slug: string;
  /** Shown on the card. */
  name: string;
  /** Matches the /courses ?university= filter (src/lib/auth/constants.ts). */
  filterValue: string;
  imagePath: string | null;
  /** Photographer / uploader, as the source credits them. */
  credit: string | null;
  licence: string | null;
  licenceUrl: string | null;
  sourceUrl: string | null;
  /** What we changed, for the credits page (required by CC BY-SA). */
  changes: string | null;
};

export const CAMPUSES: Campus[] = [
  {
    slug: "ucsc",
    name: "UCSC",
    filterValue: "UCSC",
    imagePath: null,
    credit: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
  {
    slug: "university-of-moratuwa",
    name: "University of Moratuwa",
    filterValue: "University of Moratuwa",
    imagePath: null,
    credit: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
  {
    slug: "university-of-kelaniya",
    name: "University of Kelaniya",
    filterValue: "University of Kelaniya",
    imagePath: "/images/campuses/university-of-kelaniya.webp",
    credit: "Sandunruki at English Wikipedia",
    licence: "Public domain",
    licenceUrl: null,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Faculty_of_Science,_University_of_Kelaniya.jpg",
    changes: "Cropped and resized.",
  },
  {
    slug: "sliit",
    name: "SLIIT",
    filterValue: "SLIIT",
    imagePath: "/images/campuses/sliit.webp",
    credit: "MediaJet",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:SLIIT_Faculty_of_Computing_Building.jpg",
    changes: "Cropped and resized.",
  },
  {
    slug: "nsbm",
    name: "NSBM",
    filterValue: "NSBM",
    imagePath: "/images/campuses/nsbm.webp",
    credit: "Osanda97",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:NSBM_Green_University_Sri_Lanka.jpg",
    changes: "Cropped and resized.",
  },
  {
    slug: "iit",
    name: "IIT",
    filterValue: "IIT",
    imagePath: null,
    credit: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
];

/**
 * Optional faint hero background (e.g. /images/campuses/hero.webp). Shown
 * under a 92% white overlay, so text contrast is unaffected. Add a credit
 * below when you set it.
 */
export const HERO_IMAGE: {
  path: string;
  credit: string;
  licence: string;
  licenceUrl: string | null;
  sourceUrl: string;
} | null = null;
