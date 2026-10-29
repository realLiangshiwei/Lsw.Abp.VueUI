export class CmsKitProDownloadError extends Error {
  constructor() {
    super(
      'The CMS download endpoint returned no token. Reload the page and request a new download.',
    );
    this.name = 'CmsKitProDownloadError';
  }
}
export function requireDownloadToken(result: { token?: string | undefined }): string {
  if (!result.token) throw new CmsKitProDownloadError();
  return result.token;
}
