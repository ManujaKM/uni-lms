import { PHOTOS, type Photo } from "./photoCredits";

/**
 * Campus cards on the home page ("Modules for students at"). Never use
 * university logos or crests here. Photos and their credits live in
 * src/data/photoCredits.ts; a campus without one (photo null) shows a navy
 * card with a line drawing instead. The cards also fall back to the drawing
 * if a listed file fails to load.
 */

export type Campus = {
  slug: string;
  /** Shown on the card. */
  name: string;
  /** Matches the /courses ?university= filter (src/lib/auth/constants.ts). */
  filterValue: string;
  photo: Photo | null;
};

export const CAMPUSES: Campus[] = [
  // No Commons photo of UCSC is large enough yet (the best one is 1280px wide).
  { slug: "ucsc", name: "UCSC", filterValue: "UCSC", photo: null },
  {
    slug: "moratuwa",
    name: "University of Moratuwa",
    filterValue: "University of Moratuwa",
    photo: null,
  },
  {
    slug: "kelaniya",
    name: "University of Kelaniya",
    filterValue: "University of Kelaniya",
    photo: PHOTOS.kelaniya,
  },
  { slug: "sliit", name: "SLIIT", filterValue: "SLIIT", photo: PHOTOS.sliit },
  { slug: "nsbm", name: "NSBM", filterValue: "NSBM", photo: PHOTOS.nsbm },
  { slug: "iit", name: "IIT", filterValue: "IIT", photo: null },
];
