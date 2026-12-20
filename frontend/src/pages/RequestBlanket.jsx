import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HeartPulse,
  ListChecks,
  PhoneCall,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { FALLBACK_CITIES } from '../utils/constants';
import { hasErrors, validateRequestForm } from '../utils/validation';
import { REQUEST_STATUS_STEPS, formatDateTime, pluralize } from '../utils/format';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import CopyButton from '../components/ui/CopyButton';
import QuantityStepper from '../components/ui/QuantityStepper';
import SectionHeading from '../components/ui/SectionHeading';
import { Field, Input, Select, Textarea } from '../components/ui/Field';

const FIELD_ORDER = ['fullName', 'phone', 'city', 'area', 'blankets', 'notes'];
const INITIAL_VALUES = {
  fullName: '',
  phone: '',
  city: 'prayagraj',
  area: '',
  blankets: '1',
  notes: '',
};

export default function RequestBlanket() {
  useDocumentTitle('Request Blankets');
  const { toast } = useToast();

  const { data: cityData } = useFetch(() => api.cities(), []);
  const cities = cityData?.cities?.length ? cityData.cities : FALLBACK_CITIES;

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
    const fieldErrors = validateRequestForm(values);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldErrors[name]) next[name] = fieldErrors[name];
      else delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateRequestForm(values);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) {
      toast({
        title: 'Please check the highlighted fields',
        description: 'Some details are missing or need correction before we can submit your request.',
        tone: 'error',
      });
      const first = FIELD_ORDER.find((f) => fieldErrors[f]);
      if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const data = await api.createRequest({
        fullName: values.fullName.trim(),
        phone: values.phone,
        city: values.city,
        area: values.area.trim(),
        blankets: Number(values.blankets),
        notes: values.notes.trim(),
      });
      setResult(data.request);
      toast({
        title: 'Blanket request submitted',
        description: `Your tracking ID is ${data.request.id}. Save it to check the status.`,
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
        setSubmitError(err?.message || 'Something went wrong while submitting your request. Please try again.');
      }
      toast({
        title: 'Request not submitted',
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
      document.getElementById('fullName')?.focus({ preventScroll: true });
    });
  };

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-gradient-to-b from-ice-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Request blankets"
              title="Request warm blankets for someone in need."
              description="Ask for blankets for yourself, a neighbour or someone sleeping rough. It takes less than a minute and you will receive a tracking ID instantly."
            />
            <Button to="/track" variant="secondary" size="sm" className="self-start lg:self-auto">
              <Search className="h-4 w-4" aria-hidden="true" />
              Track an existing request
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {result ? (
              <Card
                as="section"
                aria-labelledby="request-success-title"
                className="overflow-hidden"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-ice-500 to-blue-600" aria-hidden="true" />
                <div className="p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <div>
                      <Badge tone="emerald" dot>
                        Status: Pending review
                      </Badge>
                      <h2
                        id="request-success-title"
                        className="mt-2.5 font-display text-2xl font-extrabold text-navy-950"
                      >
                        Request received
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        Your request has been saved to the pilot database. Keep the tracking ID below safe
                        so you can check its status at any time.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-2xl border border-dashed border-ice-300 bg-ice-50/60 p-4 sm:p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-ice-700">
                      Your tracking ID
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <p className="font-display text-2xl font-extrabold tracking-wide text-navy-950 sm:text-[28px]">
                        {result.id}
                      </p>
                      <CopyButton
                        value={result.id}
                        label="Copy ID"
                        copiedLabel="Copied"
                        toastTitle="Tracking ID copied"
                      />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Anyone with this ID can view your masked name, area and status.
                    </p>
                  </div>

                  <dl className="mt-5 grid gap-x-6 gap-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2 sm:p-5">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Name</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{result.name}</dd>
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
                      <dt className="text-xs font-medium text-slate-500">Area or address</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">{result.area}</dd>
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
                        <dt className="text-xs font-medium text-slate-500">Additional information</dt>
                        <dd className="mt-0.5 whitespace-pre-line font-medium text-navy-900">
                          {result.notes}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <Button to={`/track/${result.id}`} size="md">
                      Track this request
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button variant="secondary" size="md" onClick={handleAnother}>
                      Submit another request
                    </Button>
                  </div>

                  <div className="mt-6">
                    <Alert tone="info">
                      This is a volunteer coordination pilot, not an emergency service. Requests are
                      reviewed in the Volunteer Dashboard — it may take time for a volunteer to respond.
                      For urgent danger or medical emergencies call{' '}
                      <a href="tel:112" className="font-semibold underline underline-offset-2">
                        112
                      </a>{' '}
                      or{' '}
                      <a href="tel:108" className="font-semibold underline underline-offset-2">
                        108
                      </a>
                      .
                    </Alert>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-50 text-ice-700">
                    <ListChecks className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-navy-950">Blanket request form</h2>
                    <p className="text-xs text-slate-500">
                      Fields marked <span className="text-ember-600">*</span> are required
                    </p>
                  </div>
                </div>

                <form noValidate onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                  {submitError ? (
                    <Alert tone="danger" title="We could not submit your request">
                      {submitError}
                    </Alert>
                  ) : null}

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Full name"
                      htmlFor="fullName"
                      required
                      error={errors.fullName}
                      className="sm:col-span-2"
                    >
                      <Input
                        id="fullName"
                        name="fullName"
                        type="text"
                        value={values.fullName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.fullName}
                        placeholder="e.g. Sunita Devi"
                        autoComplete="name"
                        maxLength={80}
                      />
                    </Field>

                    <Field
                      label="Mobile number"
                      htmlFor="phone"
                      required
                      error={errors.phone}
                      hint="Used only to coordinate delivery. Never shown publicly."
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
                      label="Area or address"
                      htmlFor="area"
                      required
                      error={errors.area}
                      hint="House or street, nearest landmark and area so volunteers can find you."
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
                        placeholder="e.g. Kydganj, near Saraswati Ghat"
                        autoComplete="street-address"
                        maxLength={200}
                      />
                    </Field>

                    <Field
                      label="Number of blankets needed"
                      htmlFor="blankets"
                      required
                      error={errors.blankets}
                      hint="Between 1 and 20 blankets per request."
                    >
                      <QuantityStepper
                        id="blankets"
                        name="blankets"
                        value={values.blankets}
                        onChange={(v) => handleChange({ target: { name: 'blankets', value: v } })}
                        max={20}
                        error={errors.blankets}
                        ariaLabel="number of blankets"
                      />
                    </Field>

                    <div className="hidden sm:block" aria-hidden="true" />

                    <Field
                      label="Additional information (optional)"
                      htmlFor="notes"
                      error={errors.notes}
                      hint={`${values.notes.length}/400 characters — for example, elderly residents, children or how to reach you.`}
                      className="sm:col-span-2"
                    >
                      <Textarea
                        id="notes"
                        name="notes"
                        rows={3}
                        value={values.notes}
                        onChange={handleChange}
                        error={errors.notes}
                        placeholder="Anything that helps volunteers understand the need (optional)"
                        maxLength={400}
                      />
                    </Field>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-relaxed text-slate-500 sm:max-w-xs">
                      By submitting, you confirm the details are accurate and agree to be contacted about
                      this request.
                    </p>
                    <Button type="submit" size="lg" loading={submitting} loadingText="Submitting…" className="shrink-0">
                      Submit request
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
                  <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h2 className="text-base font-bold text-navy-950">What happens next</h2>
              </div>
              <ol className="mt-5 space-y-0">
                {REQUEST_STATUS_STEPS.map((step, idx) => (
                  <li key={step.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {idx < REQUEST_STATUS_STEPS.length - 1 ? (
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
              <div className="mt-5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-100">
                You can follow every stage using your tracking ID on the{' '}
                <Link to="/track" className="font-semibold text-ice-700 underline-offset-2 hover:underline">
                  Track a request
                </Link>{' '}
                page. No sign-in is needed.
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h2 className="text-base font-bold text-navy-950">Your privacy</h2>
              </div>
              <ul className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-slate-600">
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                  Your phone number is never shown publicly — only a masked version like +91 ••••••1234.
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                  Volunteers use your area and masked contact details only to coordinate delivery.
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                  Tracking a request shows your masked name, city, area, blanket count and status.
                </li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                In this pilot, requests are stored in the configured backend database. No data is sold
                or shared with third parties.
              </p>
            </Card>

            <Card className="border-amber-200/70 bg-amber-50/50 p-5 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ember-600 text-white shadow-sm">
                  <HeartPulse className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <h2 className="text-base font-bold text-navy-950">Is this an emergency?</h2>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-slate-700">
                ThandAlert connects people with volunteers — it is not a substitute for emergency
                services. If someone is in immediate danger or needs urgent medical help, call now.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button href="tel:112" variant="danger" size="sm">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Call 112 — Emergency
                </Button>
                <Button href="tel:108" variant="secondary" size="sm">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                  Call 108 — Ambulance
                </Button>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
