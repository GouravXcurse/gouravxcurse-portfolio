export type CertificateCategory =
  | "Embedded Systems"
  | "IoT"
  | "Python"
  | "Electronics"
  | "Robotics"
  | "Artificial Intelligence";

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  category: CertificateCategory;
  credentialId?: string;
  verifyUrl?: string;
  fileUrl?: string;
  previewImageUrl?: string;
  summary?: string;
}

/**
 * Add only authentic, user-provided certificates here.
 * Per portfolio guidelines, this array intentionally ships empty so
 * no fabricated credentials or badges appear in production.
 * When empty, the Certifications section is automatically hidden.
 */
export const certificates: CertificateItem[] = [];
