// The SiteSetting row is a singleton: only id 1 is ever read or written.
// Imported by both the browser and the server, so it must stay dependency free.

export const SITE_SETTINGS_ID = 1;
