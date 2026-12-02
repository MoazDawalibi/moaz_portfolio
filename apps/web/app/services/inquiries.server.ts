import { apiBase } from '../data/public-content.server';
import { inquiryFailure, type InquiryResult } from './inquiries';

export async function forwardInquiry(form: FormData, key: string): Promise<InquiryResult> {
  const file = form.get('attachment');
  if (file instanceof File && file.size > 5 * 1024 * 1024) return { ok: false, error: inquiryFailure(422) };
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)) return { ok: false, error: inquiryFailure(422) };
  try {
    const response = await fetch(`${apiBase()}/v1/public/inquiries`, { method: 'POST', headers: { 'Idempotency-Key': key }, body: form, signal: AbortSignal.timeout(15000) });
    if (!response.ok) return { ok: false, error: inquiryFailure(response.status) };
    const result = await response.json() as { reference?: unknown };
    if (typeof result.reference !== 'string' || !/^MD-[A-Z0-9-]+$/.test(result.reference)) return { ok: false, error: inquiryFailure(503) };
    return { ok: true, receipt: { reference: result.reference } };
  } catch {
    return { ok: false, error: { code: 'network', message: 'Connection interrupted. Retry to check whether the request was saved.' } };
  }
}
