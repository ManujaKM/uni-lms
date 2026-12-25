/**
 * Background and campus photos, with the credits shown on /credits.
 *
 * Every photo is from Wikimedia Commons under a licence that allows reuse
 * (CC0, public domain, CC BY or CC BY-SA). Never use university logos or
 * crests, and never use photos from Google Images, university websites or
 * social media. Files: public/images/bg/ (hero 2400px wide, others 1600px)
 * and public/images/campuses/ (960x1200, 4:5).
 *
 * To change a photo: replace the file, update its entry exactly as the source
 * credits it, and regenerate blurDataURL (a 16px-wide WebP as a data URL).
 * A slot set to null falls back to a navy gradient with a line drawing.
 */

export type Photo = {
  src: string;
  width: number;
  height: number;
  /** Tiny blurred preview shown while the photo loads. */
  blurDataURL: string;
  /** What the photo is used for, on the credits page. */
  usedFor: string;
  /** File title on the source (null for photos supplied by Modulo). */
  title: string | null;
  /** null = supplied by Modulo, credit not added yet (see TODO below). */
  author: string | null;
  licence: string | null;
  licenceUrl: string | null;
  sourceUrl: string | null;
  /** What we changed (CC BY-SA asks us to say so). */
  changes: string | null;
  /** Optional portrait crop for phones (art direction, under 768px). */
  mobile?: { src: string; width: number; height: number; blurDataURL: string };
};

const CHANGED = "Cropped and resized.";
const BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";

export const PHOTOS = {
  /*
   * Hero: graduates in blue gowns and caps at golden hour (seen from behind),
   * supplied by the site owner (613x350 original,
   * upscaled; source and licence still to be confirmed).
   * Previous hero, to swap back: "Peradeniya University Ground.jpg" by MediaJet,
   * CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Peradeniya_University_Ground.jpg
   * Before that: graduates throwing caps (owner-supplied, 600x400).
   * (Re-crop with a new file name; the old files were removed.)
   */
  hero: {
    src: "/images/bg/hero-graduation.webp",
    width: 1840,
    height: 1050,
    blurDataURL:
      "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAADwAQCdASoQAAkAA4BaJbACdAD2PRIpzzAA/kw+99Xc3ljvh6oTq8nF/q7vJW59Hv0mrtqSFwJbBTrvTFpEpccwhZ8mEkb0hj53q0kSDshsZWnZCV/EBE7wwIAAAA==",
    mobile: {
      src: "/images/bg/hero-graduation-mobile.webp",
      width: 675,
      height: 1001,
      blurDataURL:
        "data:image/webp;base64,UklGRroAAABXRUJQVlA4IK4AAACQBACdASoQABgAPu1iqU2ppaOiMAgBMB2JbACdH8AgvBL/RHSlk4ggNUgTEgAA/sj8aqBbiewElOTYIlM6e7X22s7Puq4gwyQpsvVItc1mlb2hcutZ0g0qgCbL/JL2Sl/vsc2MPyedSRrJmK9XGHK3tnOiLeguWg8nF4Sbg1NkyV3k5i8W9+7CyT9lutJiFBANcuynOrzSBPI0zJBtbj84RqOYLNL4CTBkf5JLAAA=",
    },
    usedFor: "Home page hero background",
    // TODO: add the photographer, licence and source link once known.
    title: null,
    author: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
  why: {
    src: "/images/bg/why.webp",
    width: 1600,
    height: 900,
    blurDataURL:
      "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADwAQCdASoQAAkAA4BaJYwCsAEQ4ILf0AAA/rIY/5ibxMZkLazGzzWewL+ZWOf/paje0LhFuTCKkjlt5TMk5gAA",
    usedFor: "“Why Modulo” background",
    title: "A Lecture Hall in SLIIT Campus Malabe.jpg",
    author: "MediaJet",
    licence: "CC BY-SA 4.0",
    licenceUrl: BY_SA_4,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:A_Lecture_Hall_in_SLIIT_Campus_Malabe.jpg",
    changes: CHANGED,
  },
  cta: {
    src: "/images/bg/cta.webp",
    width: 1600,
    height: 900,
    blurDataURL:
      "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAACQAQCdASoQAAkAA4BaJYgCdAB/TAAAzezLRydohJZjU+GgTDFOh4gFMQHEsbNJSOlaeO5RTAAAAA==",
    usedFor: "Free session band background",
    title: "Peradeniya campus.jpg",
    author: "Ruwan 14",
    licence: "CC BY-SA 4.0",
    licenceUrl: BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Peradeniya_campus.jpg",
    changes: CHANGED,
  },
  kelaniya: {
    src: "/images/campuses/kelaniya.webp",
    width: 960,
    height: 1200,
    blurDataURL:
      "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAAAwBACdASoQABQAPu1iqU2ppaOiMAgBMB2JYwAAXBqa/6aFlpOn/uJRHKgA/u/41YQRz5RoySlmANxAuwFQuvve2RMv6x1AExS2yrdmaamJtb7gBey62GuB+RjRpQ5XHYyMNwC/UeRgUADG6Xf6zV72NI3k3iAyRgtEAAAA",
    usedFor: "University of Kelaniya campus card",
    title: "Faculty of Science, University of Kelaniya.jpg",
    author: "Sandunruki at English Wikipedia",
    licence: "Public domain",
    licenceUrl: null,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Faculty_of_Science,_University_of_Kelaniya.jpg",
    changes: CHANGED,
  },
  sliit: {
    src: "/images/campuses/sliit.webp",
    width: 960,
    height: 1200,
    blurDataURL:
      "data:image/webp;base64,UklGRnYAAABXRUJQVlA4IGoAAABwAwCdASoQABQAPu1iqU2ppaOiMAgBMB2JYwCdABt7BZkXpwAA/uFd69PWmt1bfigeZqX5GBowp0kTRGR46E4BxqBD0R1VZ/Ue8tnMMvUBl1/xvcTos5zyI5wnq8W/hKtPPwImY3jLLgAA",
    usedFor: "SLIIT campus card",
    title: "SLIIT Engineering Department Building.jpg",
    author: "MediaJet",
    licence: "CC BY-SA 4.0",
    licenceUrl: BY_SA_4,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:SLIIT_Engineering_Department_Building.jpg",
    changes: CHANGED,
  },
  nsbm: {
    src: "/images/campuses/nsbm.webp",
    width: 960,
    height: 1200,
    blurDataURL:
      "data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAAAQBACdASoQABQAPu1iqU2ppaOiMAgBMB2JYwC/OCHQWtrjYpF4mGpggAD+7UNRVh4VOlCOhAC9w3YVfuJcPPMqifn6NALnpxYVNbRIdoyR+ZYYofwyjwS8x+D712rTSnHHTOIgoEwbBYQYI1SlbL523VMqy4AA",
    usedFor: "NSBM campus card",
    title: "NSBM Green University - FOC.jpg",
    author: "Osanda97",
    licence: "CC BY-SA 4.0",
    licenceUrl: BY_SA_4,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:NSBM_Green_University_-_FOC.jpg",
    changes: CHANGED,
  },
  /*
   * TODO: UCSC, Moratuwa and IIT photos were supplied by the site owner without
   * a source. Add the photographer, licence and source link here (or swap in
   * your own photos), so /credits shows a proper credit. Remove an entry (and
   * set its campus photo to null) to go back to the drawing card.
   */
  ucsc: {
    src: "/images/campuses/ucsc.webp",
    width: 480,
    height: 600,
    blurDataURL:
      "data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAAAwBACdASoQABQAPu1iqU2ppaOiMAgBMB2JQBadMY2dlwlhmoSUq9Lp7wAA/eIhnHmXQ+jPjQ76l1OqnZMSmYFAXSUE/2UTOidK3sdsWfIsm8w8/cYox8td5fDqyylhrTnbmq1jE43rj6H5ecEZAUtg8mzPEyrVlq3K656YMo4ker2euFu1JSU8toFRAAAA",
    usedFor: "UCSC campus card",
    title: null,
    author: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
  moratuwa: {
    src: "/images/campuses/moratuwa.webp",
    width: 310,
    height: 388,
    blurDataURL:
      "data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAAAQBACdASoQABQAPu1iqk2ppaQiMAgBMB2JaAC7ACFRJ9Da8Z18dEmCAAD+83UtGKgP3u3TxCJEFXB3T0FOCFMFtxN0zCOtHg2HwEe0CLkLsX/sZVEsI8/bNx68tuywhv7w5DMQz7rX4L2v9aamya5LvMTmBTbZM4nL4QE/woFzhZE89Z3FB/+/3oDMtYAA",
    usedFor: "University of Moratuwa campus card",
    title: null,
    author: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
  iit: {
    src: "/images/campuses/iit.webp",
    width: 303,
    height: 379,
    blurDataURL:
      "data:image/webp;base64,UklGRpIAAABXRUJQVlA4IIYAAABQBACdASoQABQAPu1iqU2ppaQiMAgBMB2JagCdMoR3AClmyxVm481MsEwAAP5Rs4zaO1mjScJuw0TF6ppcPGUW9BXUANyHX9VOkHi2PpU8jp66PDNZ3XMD0I4A7uNEG8faS7Qve39QOP5u6wSBOaO1ngzx51MoupYjGN7bP23WqZfnbkAAAA==",
    usedFor: "IIT campus card",
    title: null,
    author: null,
    licence: null,
    licenceUrl: null,
    sourceUrl: null,
    changes: null,
  },
} satisfies Record<string, Photo>;

/** Section backgrounds. Set one to null to use the navy fallback. */
export const BACKGROUNDS: Record<"hero" | "why" | "cta", Photo | null> = {
  hero: PHOTOS.hero,
  why: PHOTOS.why,
  cta: PHOTOS.cta,
};

/** Every photo in use, for the credits page. */
export const PHOTO_CREDITS: Photo[] = Object.values(PHOTOS);
