// JSON in an HTML script element must not contain a literal closing tag.
export function structuredData(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * Licensing fields Google uses for image metadata. They point at the
 * image-use terms (no blanket reuse license) and the contact page, where
 * those terms tell visitors to ask for permission beyond display and download.
 */
export function imageLicenseFields(siteUrl: string, copyrightNotice: string) {
  return {
    license: `${siteUrl}/image-use`,
    acquireLicensePage: `${siteUrl}/contact`,
    creditText: "Freelement Images",
    copyrightNotice,
  };
}
