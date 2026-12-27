import { z } from 'zod';

export const ENQUIRY_STATUSES = ['New', 'In review', 'Replied'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_LIMITS = {
  nameMax: 120,
  emailMax: 200,
  subjectMax: 160,
  messageMax: 2000,
} as const;

export const ENQUIRY_EMAIL_PATTERN = '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$';
const ENQUIRY_EMAIL_REGEX = new RegExp(ENQUIRY_EMAIL_PATTERN);

export const EnquiryInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Please enter your name.')
    .max(ENQUIRY_LIMITS.nameMax, `Name must be ${ENQUIRY_LIMITS.nameMax} characters or fewer.`),
  email: z
    .string()
    .trim()
    .min(4, 'Please enter your email address.')
    .max(ENQUIRY_LIMITS.emailMax, `Email must be ${ENQUIRY_LIMITS.emailMax} characters or fewer.`)
    .regex(ENQUIRY_EMAIL_REGEX, 'Please enter a valid email address.'),
  subject: z
    .string()
    .trim()
    .min(1, 'Please enter a subject.')
    .max(
      ENQUIRY_LIMITS.subjectMax,
      `Subject must be ${ENQUIRY_LIMITS.subjectMax} characters or fewer.`,
    ),
  message: z
    .string()
    .trim()
    .min(5, 'Please write a short message (at least 5 characters).')
    .max(
      ENQUIRY_LIMITS.messageMax,
      `Message must be ${ENQUIRY_LIMITS.messageMax} characters or fewer.`,
    ),
});

export type EnquiryInput = z.infer<typeof EnquiryInputSchema>;

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export function createEnquiryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `enq_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  return `enq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
