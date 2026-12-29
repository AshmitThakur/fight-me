/** Sexual posts that Bluesky didn't label. They turn up for innocent words such as "tipping", and nobody came here for them. */
const ADULT = /\b(cumm?(?:ing|ed|s)?(?! laude)|porn\w*|nudes|onlyfans|fansly|horny|blow ?jobs?|handjobs?|dick pics?|findom|paypigs?|goon(?:ing|ers?)|feet pics?|nsfw|sext(?:ing|s)?|camgirls?|orgasms?|masturbat\w*)\b/i;

export const isAdult = (text: string) => ADULT.test(text);
