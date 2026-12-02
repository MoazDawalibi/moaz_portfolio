export type InquiryReceipt = { reference: string };
export type InquiryFailure = { code: 'validation' | 'unavailable' | 'network' | 'rate_limit' | 'conflict'; message: string };
export type InquiryResult = { ok: true; receipt: InquiryReceipt } | { ok: false; error: InquiryFailure };

export function inquiryFailure(status: number): InquiryFailure {
  if (status === 422) return { code: 'validation', message: 'Please review the form and attachment.' };
  if (status === 429) return { code: 'rate_limit', message: 'Too many requests. Please try again later.' };
  if (status === 409) return { code: 'conflict', message: 'The request changed during retry. Please submit again.' };
  return { code: 'unavailable', message: 'The request could not be saved. You can retry safely.' };
}
