// Shared by the upload form and the server. Vercel refuses request bodies
// over 4.5 MB, so files are capped at 4 MB and uploaded one per request.
export const MAX_FILE_SIZE_MB = 4;
export const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024;
export const FILE_TOO_LARGE = `Files must be ${MAX_FILE_SIZE_MB} MB or smaller.`;
