import { useState, type FormEvent, type ReactNode } from 'react';
import type { Route } from './+types/start-project';
import { ui, type InquiryInput } from '../content/public';
import { PublicShell } from '../components/PublicShell';
import { pageMeta, requireLocale } from './common';
import type { Locale } from '../content/prototype';

export function loader({ params }: Route.LoaderArgs) { return { locale: requireLocale(params.locale) }; }
export function meta({ loaderData }: Route.MetaArgs) { const labels = ui[loaderData.locale]; return pageMeta(loaderData.locale, `${labels.stepNames[0]} — Moaz Dawalibi`, labels.inquiryIntro, '/start-a-project'); }

const initial: InquiryInput = {
  fullName: '', company: '', email: '', phone: '', contactMethod: 'email', category: '', title: '',
  description: '', objective: '', reference: '', services: [], budget: '', timeline: '',
  requirements: '', attachment: null, consent: false,
};
type FieldName = keyof InquiryInput;
type Errors = Partial<Record<FieldName, string>>;
function validateStep(step: number, value: InquiryInput, locale: Locale): Errors {
  const labels = ui[locale];
  const errors: Errors = {};
  if (step === 0) {
    if (!value.fullName.trim()) errors.fullName = labels.required;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())) errors.email = labels.invalidEmail;
    if (value.contactMethod === 'phone' && !value.phone.trim()) errors.phone = labels.contactError;
  }
  if (step === 1) {
    if (!value.category) errors.category = labels.required;
    if (!value.title.trim()) errors.title = labels.required;
    if (value.description.trim().length < 20) errors.description = labels.minDescription;
    if (!value.objective.trim()) errors.objective = labels.required;
    if (value.reference.trim()) {
      try { const url = new URL(value.reference); if (!['http:', 'https:'].includes(url.protocol)) errors.reference = labels.invalidUrl; }
      catch { errors.reference = labels.invalidUrl; }
    }
  }
  if (step === 2) {
    if (!value.services.length) errors.services = labels.required;
    if (!value.budget) errors.budget = labels.required;
    if (!value.timeline) errors.timeline = labels.required;
  }
  if (step === 3 && !value.consent) errors.consent = labels.consentError;
  return errors;
}
export default function StartProject({ loaderData: { locale } }: Route.ComponentProps) {
  const labels = ui[locale];
  const [step, setStep] = useState(0);
  const [value, setValue] = useState<InquiryInput>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const set = <K extends FieldName>(key: K, next: InquiryInput[K]) => { setValue(previous => ({ ...previous, [key]: next })); setErrors(previous => ({ ...previous, [key]: undefined })); };
  const goNext = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateStep(step, value, locale);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
      return;
    }
    if (step < 3) { setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  const field = (key: keyof InquiryInput, label: string, input: ReactNode) => <div className="form-field" key={key}><label htmlFor={key}>{label}</label>{input}{errors[key] && <p className="field-error" id={`${key}-error`} role="alert">{errors[key]}</p>}</div>;
  const input = (key: 'fullName' | 'company' | 'email' | 'phone' | 'title' | 'reference', type = 'text') =>
    <input id={key} name={key} type={type} value={value[key]} onChange={event => set(key, event.target.value)} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} autoComplete={key === 'fullName' ? 'name' : key === 'company' ? 'organization' : key === 'email' ? 'email' : key === 'phone' ? 'tel' : undefined} />;
  const textarea = (key: 'description' | 'objective' | 'requirements') =>
    <textarea id={key} name={key} rows={key === 'description' ? 6 : 3} value={value[key]} onChange={event => set(key, event.target.value)} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined} />;
  return <PublicShell locale={locale}><div className="inquiry-page section-frame">
    <header className="page-intro"><p className="eyebrow">{labels.contact}</p><h1>{labels.inquiryHeading}</h1><p>{labels.inquiryIntro}</p></header>
    <ol className="step-list" aria-label={labels.review}>{labels.stepNames.map((name, index) => <li key={name} aria-current={step === index ? 'step' : undefined}><span>0{index + 1}</span>{name}</li>)}</ol>
    <form className="inquiry-form" noValidate onSubmit={goNext}>
      {step === 0 && <fieldset><legend>{labels.stepNames[0]}</legend>
        {field('fullName', labels.fullName, input('fullName'))}
        {field('company', labels.companyName, input('company'))}
        {field('email', labels.email, input('email', 'email'))}
        {field('phone', labels.phone, input('phone', 'tel'))}
        {field('contactMethod', labels.contactMethod, <select id="contactMethod" value={value.contactMethod} onChange={event => set('contactMethod', event.target.value as InquiryInput['contactMethod'])}><option value="email">{labels.byEmail}</option><option value="phone">{labels.byPhone}</option></select>)}
      </fieldset>}
      {step === 1 && <fieldset><legend>{labels.stepNames[1]}</legend>
        {field('category', labels.projectCategory, <select id="category" value={value.category} onChange={event => set('category', event.target.value)} aria-invalid={!!errors.category} aria-describedby={errors.category ? 'category-error' : undefined}><option value="">{labels.allCategories}</option>{['Web application', 'Mobile application', 'Business system', 'Website', 'Custom software'].map((item, index) => <option value={item} key={item}>{locale === 'ar' ? ['تطبيق ويب', 'تطبيق جوال', 'نظام أعمال', 'موقع إلكتروني', 'برمجيات مخصصة'][index] : item}</option>)}</select>)}
        {field('title', labels.projectTitle, input('title'))}
        {field('description', labels.description, textarea('description'))}
        {field('objective', labels.objective, textarea('objective'))}
        {field('reference', labels.reference, input('reference', 'url'))}
      </fieldset>}
      {step === 2 && <fieldset><legend>{labels.stepNames[2]}</legend>
        <div className="form-field"><span className="form-label" id="services-label">{labels.services}</span><div className="check-options" role="group" aria-labelledby="services-label" aria-invalid={!!errors.services}>{['Design', 'Frontend', 'Backend', 'Mobile', 'Infrastructure'].map((service, index) => <label key={service}><input type="checkbox" checked={value.services.includes(service)} onChange={event => set('services', event.target.checked ? [...value.services, service] : value.services.filter(item => item !== service))} />{locale === 'ar' ? ['تصميم', 'واجهة', 'خلفية', 'جوال', 'بنية تحتية'][index] : service}</label>)}</div>{errors.services && <p className="field-error" role="alert">{errors.services}</p>}</div>
        {field('budget', labels.budget, <select id="budget" value={value.budget} onChange={event => set('budget', event.target.value)} aria-invalid={!!errors.budget}><option value="">—</option><option value="flexible">{labels.flexible}</option><option value="below-5k">{labels.lessThan5}</option><option value="5k-20k">{labels.fiveTo20}</option><option value="above-20k">{labels.above20}</option></select>)}
        {field('timeline', labels.timeline, <select id="timeline" value={value.timeline} onChange={event => set('timeline', event.target.value)} aria-invalid={!!errors.timeline}><option value="">—</option><option value="flexible">{labels.flexible}</option><option value="soon">{labels.soon}</option><option value="quarter">{labels.quarter}</option><option value="later">{labels.later}</option></select>)}
        {field('requirements', labels.requirements, textarea('requirements'))}
        {field('attachment', labels.attachment, <><input id="attachment" type="file" onChange={event => set('attachment', event.target.files?.[0] ?? null)} /><p className="field-hint">{labels.attachmentNote}</p></>)}
      </fieldset>}
      {step === 3 && <fieldset><legend>{labels.review}</legend><dl className="review-list">
        {[[labels.fullName, value.fullName], [labels.companyName, value.company], [labels.email, value.email], [labels.phone, value.phone], [labels.projectCategory, value.category], [labels.projectTitle, value.title], [labels.description, value.description], [labels.objective, value.objective], [labels.reference, value.reference], [labels.services, value.services.join(', ')], [labels.budget, value.budget], [labels.timeline, value.timeline], [labels.requirements, value.requirements], [labels.attachment, value.attachment?.name]].filter(([, answer]) => answer).map(([name, answer]) => <div key={name}><dt>{name}</dt><dd>{answer}</dd></div>)}
      </dl><label className="consent-line"><input id="consent" type="checkbox" checked={value.consent} onChange={event => set('consent', event.target.checked)} />{labels.consent}</label>{errors.consent && <p className="field-error" role="alert">{errors.consent}</p>}<p className="submission-note" role="status">{labels.unavailable}</p></fieldset>}
      <div className="form-actions">{step > 0 && <button className="button" type="button" onClick={() => { setStep(step - 1); setErrors({}); }}>{labels.previous}</button>}{step < 3 ? <button className="button button-primary" type="submit">{labels.next}</button> : <button className="button button-primary" type="button" disabled>{labels.submitUnavailable}</button>}</div>
    </form>
  </div></PublicShell>;
}
