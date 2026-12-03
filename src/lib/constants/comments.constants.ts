// Comment limits shared by the browser and the server, so this module must stay
// dependency free.

/** Depths 0, 1 and 2: three visual levels. */
export const COMMENT_MAX_DEPTH = 2;

export const COMMENT_BODY = { min: 2, max: 2000 } as const;

export const COMMENT_RATE_LIMIT = { max: 5, windowMinutes: 10 } as const;

export const COMMENTS_PAGE_SIZE = 20;

/** One page of the staff moderation queue. */
export const COMMENT_MODERATION_PAGE_SIZE = 20;
