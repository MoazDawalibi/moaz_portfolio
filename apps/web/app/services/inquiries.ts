import type { InquiryInput } from '../content/public';

export type InquiryReceipt = { reference: string };
export type InquiryFailure = { code: 'validation' | 'unavailable' | 'network'; message: string };
export type InquiryResult = { ok: true; receipt: InquiryReceipt } | { ok: false; error: InquiryFailure };
export interface InquiryService { submit(input: InquiryInput): Promise<InquiryResult> }

// Phase 3 must provide a server-validated implementation. A successful receipt
// may be returned only after durable persistence; this frontend has no adapter.
export const inquiryService: InquiryService = {
  async submit() { return { ok: false, error: { code: 'unavailable', message: 'Inquiry persistence is not connected.' } }; },
};
