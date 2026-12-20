import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HandHeart,
  ListChecks,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { FALLBACK_CITIES, PICKUP_WINDOWS } from '../utils/constants';
import { hasErrors, validateDonationForm } from '../utils/validation';
import {
  DONATION_STATUS_STEPS,
  STATUS_LABELS,
  STATUS_TONES,
  formatDateTime,
  pluralize,
  timeAgo,
} from '../utils/format';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import CopyButton from '../components/ui/CopyButton';
import EmptyState from '../components/ui/EmptyState';
import QuantityStepper from '../components/ui/QuantityStepper';
import SectionHeading from '../components/ui/SectionHeading';
import Skeleton from '../components/ui/Skeleton';
import { Field, Input, Select, Textarea } from '../components/ui/Field';

const FIELD_ORDER = ['donorName', 'phone', 'city', 'area', 'blankets', 'pickupWindow', 'notes'];
const INITIAL_VALUES = {
  donorName: '',
  phone: '',
  city: 'prayagraj',
  area: '',
  blankets: '5',
  pickupWindow: '',
  notes: '',
};

function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'A';
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export default function Donate() {
  useDocumentTitle('Donate Blankets');
  const { toast } = useToast();

  const { data: cityData } = useFetch(() => api.cities(), []);
  const cities = cityData?.cities?.length ? cityData.cities : FALLBACK_CITIES;

  const {
    data: recentData,
    loading: recentLoading,
    error: recentError,
    refresh: refreshRecent,
  } = useFetch(() => api.recentDonations(), []);
  const recent = recentData?.donations || [];

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState(null);

  const cityName = useMemo(() => {
    const match = cities.find((c) => c.key === (result?.city || values.city));
    return match ? match.name : result?.city || values.city;
  }, [cities, result, values.city]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    if (submitError) setSubmitError('');
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === 'notes') return;
    const fieldErrors = validateDonationForm(values);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldErrors[name]) next[name] = fieldErrors[name];
      else delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateDonationForm(values);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) {
      toast({
        title: 'Please check the highlighted fields',
        description: 'Some details are missing or need correction before we can record your pledge.',
        tone: 'error',
      });
      const first = FIELD_ORDER.find((f) => fieldErrors[f]);
      if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const data = await api.createDonation({
        donorName: values.donorName.trim(),
        phone: values.phone,
        city: values.city,
        area: values.area.trim(),
        blankets: Number(values.blankets),
        pickupWindow: values.pickupWindow,
        notes: values.notes.trim(),
      });
      setResult(data.donation);
      refreshRecent();
      toast({
        title: 'Thank you for pledging blankets',
        description: `Your pledge reference is ${data.donation.id}. A volunteer will coordinate pickup with you.`,
        tone: 'success',
        duration: 6000,
      });
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    } catch (err) {
      if (err?.fields && Object.keys(err.fields).length) {
        setErrors(err.fields);
        setSubmitError(err.message || 'Please fix the highlighted fields and try again.');
        const first = FIELD_ORDER.find((f) => err.fields[f]);
        if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
      } else {
        setSubmitError(err?.message || 'Something went wrong while recording your pledge. Please try again.');
      }
      toast({
        title: 'Pledge not recorded',
        description: err?.message || 'Please try again in a moment.',
        tone: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnother = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitError('');
    setResult(null);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      document.getElementById('donorName')?.focus({ preventScroll: true });
    });
  };

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-gradient-to-b from-ember-50/60 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
          <SectionHeading
            eyebrow="Donate blankets"
            title="Donate warmth this winter."
            description="Pledge clean, usable blankets for people facing the cold in Prayagraj. A volunteer will coordinate pickup — this pilot never asks for money."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {result ? (
              <Card as="section" aria-labelledby="donation-success-title" className="overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-ice-500 to-blue-600" aria-hidden="true" />
                <div className="p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <Badge tone="cyan" dot>
                        Status: Pledged
                      </Badge>
                      <h2
                        id="donation-success-title"
                        className="mt-2.5 font-display text-2xl font-extrabold text-navy-950"
                      >
                        Thank you for pledging warmth
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        Your pledge has been saved. A volunteer will coordinate pickup using the number you
                        provided, during your chosen window.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-2xl border border-dashed border-ice-300 bg-ice-50/60 p-4 sm:p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-ice-700">
                      Your pledge reference
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <p className="font-display text-2xl font-extrabold tracking-wide text-navy-950 sm:text-[28px]">
                        {result.id}
                      </p>
                      <CopyButton
                        value={result.id}
                        label="Copy reference"
                        copiedLabel="Copied"
                        toastTitle="Pledge reference copied"
                      />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Keep this reference for your records. Donations are managed by volunteers — there is
                      nothing else you need to do right now.
                    </p>
                  </div>

                  <dl className="mt-5 grid gap-x-6 gap-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2 sm:p-5">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Donor name</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{result.donorName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Number of blankets</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {pluralize(result.blankets, 'blanket')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">City</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{cityName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Pickup area</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{result.area}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Pickup window</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{result.pickupWindow}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Submitted</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {formatDateTime(result.createdAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Phone (kept private)</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        +91 ••••••{String(result.phone || '').slice(-4)}
                      </dd>
                    </div>
                    {result.notes ? (
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-medium text-slate-500">Notes</dt>
                        <dd className="mt-0.5 whitespace-pre-line font-medium text-navy-900">
                          {result.notes}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <Button variant="secondary" size="md" onClick={handleAnother}>
                      Pledge more blankets
                    </Button>
                    <Button to="/request" variant="ghost" size="md">
                      Request blankets instead
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="mt-6">
                    <Alert tone="info">
                      Pickup is arranged by volunteers through the Volunteer Dashboard. Your phone number is
                      masked there, so the volunteer coordinating pickup will use the details you provided
                      here. If pickup becomes impossible, simply let the volunteer know when they call.
                    </Alert>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ember-50 text-ember-600">
                    <HandHeart className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-navy-950">Blanket pledge form</h2>
                    <p className="text-xs text-slate-500">
                      Fields marked <span className="text-ember-600">*</span> are required
                    </p>
                  </div>
                </div>

                <form noValidate onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                  {submitError ? (
                    <Alert tone="danger" title="We could not record your pledge">
                      {submitError}
                    </Alert>
                  ) : null}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Donor name"
                      htmlFor="donorName"
                      required
                      error={errors.donorName}
                      hint="Your name, or the name of your group or organisation."
                      className="sm:col-span-2"
                    >
                      <Input
                        id="donorName"
                        name="donorName"
                        type="text"
                        value={values.donorName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.donorName}
                        placeholder="e.g. Ananya Sharma"
                        autoComplete="name"
                        maxLength={80}
                      />
                    </Field>

                    <Field
                      label="Mobile number"
                      htmlFor="phone"
                      required
                      error={errors.phone}
                      hint="Used only to coordinate pickup. Never shown publicly."
                    >
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        leading="+91"
                        value={values.phone}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.phone}
                        placeholder="98765 43210"
                        autoComplete="tel"
                        maxLength={14}
                      />
                    </Field>

                    <Field label="City or district" htmlFor="city" required error={errors.city}>
                      <Select
                        id="city"
                        name="city"
                        value={values.city}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.city}
                      >
                        {cities.map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.name}
                            {c.state ? `, ${c.state}` : ''}
                          </option>
                        ))}
                      </Select>
                    </Field>

                    <Field
                      label="Pickup area or address"
                      htmlFor="area"
                      required
                      error={errors.area}
                      hint="Where should a volunteer collect the blankets? Include a landmark if helpful."
                      className="sm:col-span-2"
                    >
                      <Input
                        id="area"
                        name="area"
                        type="text"
                        value={values.area}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.area}
                        placeholder="e.g. George Town, near Company Bagh"
                        autoComplete="street-address"
                        maxLength={200}
                      />
                    </Field>

                    <Field
                      label="Number of blankets to donate"
                      htmlFor="blankets"
                      required
                      error={errors.blankets}
                      hint="Between 1 and 100 blankets per pledge."
                    >
                      <QuantityStepper
                        id="blankets"
                        name="blankets"
                        value={values.blankets}
                        onChange={(v) => handleChange({ target: { name: 'blankets', value: v } })}
                        max={100}
                        error={errors.blankets}
                        ariaLabel="number of blankets"
                      />
                    </Field>

                    <Field
                      label="Pickup availability"
                      htmlFor="pickupWindow"
                      required
                      error={errors.pickupWindow}
                    >
                      <Select
                        id="pickupWindow"
                        name="pickupWindow"
                        value={values.pickupWindow}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.pickupWindow}
                      >
                        <option value="">Select a pickup window</option>
                        {PICKUP_WINDOWS.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </Select>
                    </Field>

                    <Field
                      label="Notes for the volunteer (optional)"
                      htmlFor="notes"
                      error={errors.notes}
                      hint={`${values.notes.length}/400 characters — for example, blanket condition, gate details or a preferred call time.`}
                      className="sm:col-span-2"
                    >
                      <Textarea
                        id="notes"
                        name="notes"
                        rows={3}
                        value={values.notes}
                        onChange={handleChange}
                        error={errors.notes}
                        placeholder="Blankets are washed and packed, available at the main gate after 5 PM (optional)"
                        maxLength={400}
                      />
                    </Field>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-relaxed text-slate-500 sm:max-w-xs">
                      By pledging, you confirm the blankets are clean and usable and agree to be contacted
                      to arrange pickup.
                    </p>
                    <Button type="submit" size="lg" loading={submitting} loadingText="Recording pledge…" className="shrink-0">
                      Pledge blankets
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              </Card>
            )}
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <Card className="p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-50 text-ice-700">
                  <ListChecks className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h2 className="text-base font-bold text-navy-950">How your donation helps</h2>
              </div>
              <ol className="mt-5 space-y-0">
                {DONATION_STATUS_STEPS.map((step, idx) => (
                  <li key={step.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {idx < DONATION_STATUS_STEPS.length - 1 ? (
                      <span
                        className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-px bg-slate-200"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ice-200 bg-white text-xs font-bold text-ice-700 shadow-sm">
                      {idx + 1}
                    </span>
                    <div className="pt-0.5">
                      <p className="text-sm font-semibold text-navy-950">{step.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ember-50 text-ember-600">
                    <HandHeart className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-bold text-navy-950">Recent pledges</h2>
                </div>
                <button
                  type="button"
                  onClick={refreshRecent}
                  aria-label="Refresh recent pledges"
                  title="Refresh recent pledges"
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400"
                >
                  <RefreshCw className={`h-4 w-4 ${recentLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Latest pledges with masked donor details. Seeded pilot records are tagged{' '}
                <span className="font-semibold text-amber-700">Demo record</span>.
              </p>

              <div className="mt-4">
                {recentLoading && !recent.length ? (
                  <div className="space-y-4" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="flex gap-3">
                        <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-1/2" />
                          <Skeleton className="mt-1.5 h-3 w-2/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-red-800">
                    <p className="font-medium">Could not load recent pledges.</p>
                    <button
                      type="button"
                      onClick={refreshRecent}
                      className="mt-1.5 text-xs font-semibold underline underline-offset-2 hover:text-red-950"
                    >
                      Try again
                    </button>
                  </div>
                ) : recent.length === 0 ? (
                  <EmptyState
                    icon={HandHeart}
                    title="No pledges yet"
                    description="Be the first to pledge blankets — your contribution will appear here."
                  />
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {recent.map((d, idx) => (
                      <li key={`${d.id}-${idx}`} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ice-50 text-[11px] font-bold text-ice-700 ring-1 ring-ice-100">
                          {initials(d.donor)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-navy-950">{d.donor}</p>
                            <Badge tone={STATUS_TONES[d.status] || 'slate'} className="shrink-0">
                              {STATUS_LABELS[d.status] || d.status}
                            </Badge>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-600">
                            {pluralize(d.blankets, 'blanket')} · {String(d.area || '').split(',')[0]}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
                            <span>{timeAgo(d.createdAt)}</span>
                            {d.demo ? (
                              <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/15">
                                Demo record
                              </span>
                            ) : (
                              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
                                New pledge
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-navy-950">No money — only blankets</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    ThandAlert records blanket pledges only. This pilot never asks for cash, UPI transfers
                    or online payments. If anyone requests money in our name, please do not pay.
                  </p>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
