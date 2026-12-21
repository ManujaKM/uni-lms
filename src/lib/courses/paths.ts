/** Where students enroll in (pay for) a course. */
export const enrollPath = (slug: string) => `/enroll/${slug}`;

/** Where enrolled students take the course. */
export const coursePlayerPath = (slug: string) => `/learn/${slug}`;
