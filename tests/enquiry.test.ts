import { describe, expect, it } from 'vitest';
import { createEnquiryId, ENQUIRY_LIMITS, EnquiryInputSchema } from '../shared/enquiry.ts';

describe('enquiry validation schema', () => {
  it('accepts valid enquiries and trims whitespace', () => {
    const result = EnquiryInputSchema.safeParse({
      name: '  Asha  ',
      email: '  asha@example.com ',
      subject: ' Collaboration ',
      message: '  Interested in contributing a cloud guide. ',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Asha');
      expect(result.data.email).toBe('asha@example.com');
    }
  });

  it('rejects invalid email and out-of-range fields', () => {
    expect(
      EnquiryInputSchema.safeParse({
        name: 'Test',
        email: 'not-an-email',
        subject: 'Hello',
        message: 'Valid message text.',
      }).success,
    ).toBe(false);

    expect(
      EnquiryInputSchema.safeParse({
        name: 'Test',
        email: 'ok@example.com',
        subject: 'Hello',
        message: 'x'.repeat(ENQUIRY_LIMITS.messageMax + 1),
      }).success,
    ).toBe(false);
  });

  it('generates safe Firestore document IDs', () => {
    const id = createEnquiryId();
    expect(id).toMatch(/^enq_[a-zA-Z0-9_-]+$/);
    expect(id.length).toBeLessThanOrEqual(128);
  });
});
