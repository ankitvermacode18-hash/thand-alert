import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BellOff,
  BellRing,
  Check,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { useFetch } from '../hooks/useFetch';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useToast } from '../context/ToastContext';
import { useServices } from '../context/ServicesContext';
import { LANGUAGE_OPTIONS } from '../utils/constants';
import { hasErrors, normalizePhone, validateSubscribeForm } from '../utils/validation';
import Alert from '../components/ui/Alert';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import SectionHeading from '../components/ui/SectionHeading';
import Skeleton from '../components/ui/Skeleton';
import { Field, Input } from '../components/ui/Field';

const FIELD_ORDER = ['name', 'phone', 'language', 'consent'];
const INITIAL_VALUES = {
  name: '',
  phone: '',
  language: 'hi',
  consent: false,
};

function languageLabel(value) {
  return LANGUAGE_OPTIONS.find((l) => l.value === value)?.english || value;
}

export default function Alerts() {
  useDocumentTitle('SMS Cold-Wave Alerts');
  const { toast } = useToast();
  const { health } = useServices();

  const snsLabel = health?.services?.sns || '';
  const snsIsLive = Boolean(health) && snsLabel !== '' && !snsLabel.includes('Simulated');

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState('form');
  const [pending, setPending] = useState(null);
  const [active, setActive] = useState(null);
  const [rawPhone, setRawPhone] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [previewLang, setPreviewLang] = useState('hi');

  const [unsubPhone, setUnsubPhone] = useState('');
  const [unsubError, setUnsubError] = useState('');
  const [unsubMessage, setUnsubMessage] = useState('');
  const [unsubLoading, setUnsubLoading] = useState(false);

  const {
    data: sampleData,
    loading: sampleLoading,
    error: sampleError,
    refresh: refreshSample,
  } = useFetch(() => api.sampleAlert(previewLang), [previewLang]);

  useEffect(() => {
    setUnsubError('');
  }, [unsubPhone]);

  const subscription = active?.subscription || null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    if (name === 'language') setPreviewLang(nextValue);
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === 'name' || name === 'language') return;
    const fieldErrors = validateSubscribeForm(values);
    setErrors((prev) => {
      const next = { ...prev };
      if (fieldErrors[name]) next[name] = fieldErrors[name];
      else delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateSubscribeForm(values);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) {
      toast({
        title: 'Please check the highlighted fields',
        description: 'We need a valid mobile number, a language and your consent before subscribing.',
        tone: 'error',
      });
      const first = FIELD_ORDER.find((f) => fieldErrors[f]);
      const domId = first === 'language' ? 'alert-lang-hi' : `alert-${first}`;
      if (first) requestAnimationFrame(() => document.getElementById(domId)?.focus());
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.subscribe({
        name: values.name.trim(),
        phone: values.phone,
        language: values.language,
        consent: true,
      });
      setRawPhone(normalizePhone(values.phone) || '');
      if (res.status === 'active') {
        setActive(res);
        setPending(null);
        setPhase('active');
        toast({
          title: res.alreadySubscribed ? 'Already subscribed' : 'Subscription active',
          description: res.message,
          tone: res.alreadySubscribed ? 'info' : 'success',
        });
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      } else {
        setPending({
          token: res.confirmation?.token,
          mode: res.confirmation?.mode || 'demo',
          message: res.confirmation?.message || '',
          subscription: res.subscription,
        });
        setActive(null);
        setPhase('pending');
        toast({
          title: 'One more step',
          description: 'Confirm your subscription to start receiving cold-wave alerts.',
          tone: 'info',
        });
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      }
    } catch (err) {
      if (err?.fields && Object.keys(err.fields).length) {
        setErrors(err.fields);
        const first = FIELD_ORDER.find((f) => err.fields[f]);
        if (first) {
          const domId = first === 'language' ? 'alert-lang-hi' : `alert-${first}`;
          requestAnimationFrame(() => document.getElementById(domId)?.focus());
        }
      }
      toast({
        title: 'Subscription not started',
        description: err?.message || 'Please try again in a moment.',
        tone: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async () => {
    if (!pending?.token) return;
    setConfirming(true);
    try {
      const res = await api.confirmSubscription(pending.token);
      if (res.status === 'active') {
        setActive(res);
        setPending(null);
        setPhase('active');
        toast({
          title: res.demo ? 'Demo subscription confirmed' : 'Subscription confirmed',
          description: res.message || 'You are now subscribed to cold-wave alerts.',
          tone: 'success',
        });
      } else {
        setPending((prev) =>
          prev ? { ...prev, mode: 'aws-sns', message: res.message || prev.message } : prev
        );
        toast({
          title: 'Still awaiting confirmation',
          description: res.message || 'Follow the instructions in the message from AWS SNS.',
          tone: 'info',
        });
      }
    } catch (err) {
      toast({
        title: 'Could not confirm subscription',
        description: err?.message || 'Please start again and try once more.',
        tone: 'error',
      });
      if (err?.status === 404 || err?.status === 400) {
        setPending(null);
        setPhase('form');
      }
    } finally {
      setConfirming(false);
    }
  };

  const resetFlow = () => {
    setPending(null);
    setActive(null);
    setErrors({});
    setPhase('form');
    setValues((prev) => ({ ...INITIAL_VALUES, language: prev.language }));
    setPreviewLang(values.language);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };

  const runUnsubscribe = async (phoneValue) => {
    const normalized = normalizePhone(phoneValue);
    if (!normalized) {
      setUnsubError('Enter the same 10-digit mobile number you subscribed with.');
      return;
    }
    setUnsubLoading(true);
    setUnsubError('');
    setUnsubMessage('');
    try {
      const res = await api.unsubscribe(phoneValue);
      setUnsubMessage(res.message || 'This number has been unsubscribed.');
      setUnsubPhone('');
      toast({
        title: res.alreadyUnsubscribed ? 'Already unsubscribed' : 'Unsubscribed',
        description: res.message,
        tone: 'success',
      });
      if (phase === 'active') {
        setActive(null);
        setPending(null);
        setPhase('form');
      }
    } catch (err) {
      const msg = err?.message || 'Could not unsubscribe right now. Please try again.';
      setUnsubError(msg);
      toast({ title: 'Could not unsubscribe', description: msg, tone: 'error' });
    } finally {
      setUnsubLoading(false);
    }
  };

  const handleUnsubSubmit = (e) => {
    e.preventDefault();
    runUnsubscribe(unsubPhone);
  };

  const maskedPhone = useMemo(() => {
    if (rawPhone.length >= 4) return `+91 ••••••${rawPhone.slice(-4)}`;
    return subscription?.phone || '';
  }, [rawPhone, subscription]);

  const pendingSub = pending?.subscription || null;

  return (
    <div>
      <section className="border-b border-slate-200/70 bg-gradient-to-b from-ice-50/70 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-14">
          <SectionHeading
            eyebrow="SMS alerts"
            title="Get cold-wave alerts in Hindi or English."
            description="Subscribe to cold-wave safety alerts on your mobile. Consent comes first: you choose your language, confirm your subscription and can unsubscribe at any time."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {snsIsLive ? (
          <Alert tone="info" title="Amazon SNS SMS is active">
            Subscriptions use a real double opt-in: after you submit, AWS SNS sends a confirmation
            message to your phone if required. Message and data rates from your mobile operator may
            apply. You can unsubscribe at any time below.
          </Alert>
        ) : (
          <Alert tone="demo" title="Demo SMS mode — no real text messages are sent">
            Subscribing simulates the full double opt-in flow so you can try it end to end. Nothing is
            sent to your phone, and no real emergency alert is ever delivered in demo mode.
          </Alert>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {phase === 'form' ? (
              <Card className="overflow-hidden">
                <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-50 text-ice-700">
                    <BellRing className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-navy-950">Subscribe to cold-wave alerts</h2>
                    <p className="text-xs text-slate-500">
                      Fields marked <span className="text-ember-600">*</span> are required
                    </p>
                  </div>
                </div>

                <form noValidate onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Your name (optional)"
                      htmlFor="alert-name"
                      error={errors.name}
                      hint="Used only to personalise messages."
                    >
                      <Input
                        id="alert-name"
                        name="name"
                        type="text"
                        value={values.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={errors.name}
                        placeholder="e.g. Ramesh"
                        autoComplete="name"
                        maxLength={60}
                      />
                    </Field>

                    <Field
                      label="Mobile number"
                      htmlFor="alert-phone"
                      required
                      error={errors.phone}
                      hint="Indian mobile numbers only (10 digits, starting 6–9)."
                    >
                      <Input
                        id="alert-phone"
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
                  </div>

                  <fieldset>
                    <legend className="mb-1.5 block text-sm font-medium text-navy-800">
                      Preferred language
                      <span className="ml-0.5 text-ember-600" aria-hidden="true">
                        *
                      </span>
                    </legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const selected = values.language === opt.value;
                        return (
                          <label
                            key={opt.value}
                            htmlFor={`alert-lang-${opt.value}`}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all focus-within:ring-2 focus-within:ring-ice-400 focus-within:ring-offset-2 ${
                              selected
                                ? 'border-ice-400 bg-ice-50/70 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-ice-200 hover:bg-ice-50/30'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              <input
                                id={`alert-lang-${opt.value}`}
                                type="radio"
                                name="language"
                                value={opt.value}
                                checked={selected}
                                onChange={handleChange}
                                className="sr-only"
                              />
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                                  selected ? 'border-ice-600' : 'border-slate-300'
                                }`}
                                aria-hidden="true"
                              >
                                {selected ? (
                                  <span className="h-2.5 w-2.5 rounded-full bg-ice-600" />
                                ) : null}
                              </span>
                              <span>
                                <span className="block text-[15px] font-bold text-navy-950">
                                  {opt.label}
                                </span>
                                <span className="mt-0.5 block text-xs text-slate-500">
                                  {opt.value === 'hi'
                                    ? 'Cold-wave alerts in Hindi'
                                    : 'Cold-wave alerts in English'}
                                </span>
                              </span>
                            </span>
                            {selected ? (
                              <Check className="h-4 w-4 shrink-0 text-ice-600" aria-hidden="true" />
                            ) : null}
                          </label>
                        );
                      })}
                    </div>
                    {errors.language ? (
                      <p
                        id="alert-language-error"
                        role="alert"
                        className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600"
                      >
                        <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.language}</span>
                      </p>
                    ) : null}
                  </fieldset>

                  <div>
                    <label
                      htmlFor="alert-consent"
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        errors.consent
                          ? 'border-red-300 bg-red-50/40'
                          : values.consent
                            ? 'border-ice-300 bg-ice-50/50'
                            : 'border-slate-200 bg-slate-50/60 hover:border-ice-200'
                      }`}
                    >
                      <input
                        id="alert-consent"
                        name="consent"
                        type="checkbox"
                        checked={values.consent}
                        onChange={handleChange}
                        aria-invalid={errors.consent ? 'true' : undefined}
                        aria-describedby={errors.consent ? 'alert-consent-error' : undefined}
                        className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded border-slate-300 accent-ice-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400"
                      />
                      <span className="text-[13px] leading-relaxed text-slate-700">
                        I agree to receive cold-wave safety SMS alerts from ThandAlert on this number in
                        my chosen language. I understand these are informational alerts, consent is
                        voluntary, and I can unsubscribe at any time. Consent is never pre-ticked.
                      </span>
                    </label>
                    {errors.consent ? (
                      <p
                        id="alert-consent-error"
                        role="alert"
                        className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600"
                      >
                        <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.consent}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-relaxed text-slate-500 sm:max-w-xs">
                      Next step: a double opt-in confirmation, just like a real SMS subscription.
                    </p>
                    <Button
                      type="submit"
                      size="lg"
                      loading={submitting}
                      loadingText="Starting subscription…"
                      className="shrink-0"
                    >
                      Subscribe to alerts
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              </Card>
            ) : null}

            {phase === 'pending' && pending ? (
              <Card className="overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-ice-500 to-blue-600" aria-hidden="true" />
                <div className="p-6 sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                    <BellRing className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone="amber" dot pulse>
                      Pending confirmation
                    </Badge>
                    <Badge tone={pending.mode === 'demo' ? 'amber' : 'blue'}>
                      {pending.mode === 'demo' ? 'Demo double opt-in' : 'AWS SNS confirmation'}
                    </Badge>
                  </div>
                  <h2 className="mt-2.5 font-display text-2xl font-extrabold text-navy-950">
                    Confirm your subscription
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pending.message ||
                      'Your subscription is registered but not active yet. Confirm it to start receiving alerts.'}
                  </p>

                  <dl className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Mobile number</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {pendingSub?.phone || maskedPhone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Language</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {languageLabel(pendingSub?.language || values.language)}
                      </dd>
                    </div>
                  </dl>

                  {pending.mode === 'demo' ? (
                    <>
                      <div className="mt-5 rounded-2xl border border-dashed border-ice-300 bg-ice-50/60 p-4 sm:p-5">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-ice-700">
                          Demo confirmation
                        </p>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
                          In a live deployment, Amazon SNS sends a confirmation message to your phone and
                          you confirm by following its instructions. Here, use the button below to
                          simulate that confirmation step. No real SMS is sent.
                        </p>
                        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                          <Button
                            size="md"
                            onClick={handleConfirm}
                            loading={confirming}
                            loadingText="Confirming…"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Confirm subscription (demo)
                          </Button>
                          <Button variant="ghost" size="md" onClick={resetFlow} disabled={confirming}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>
                          This simulated confirmation token is single-use and expires when you start a new
                          subscription.
                        </span>
                      </p>
                    </>
                  ) : (
                    <>
                      <Alert tone="info" title="Check your phone" className="mt-5">
                        AWS SNS has registered your subscription as pending. If SNS sends you a
                        confirmation message, follow its instructions. After confirming, submit this form
                        again with the same number to see your active status.
                      </Alert>
                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <Button variant="secondary" size="md" onClick={handleConfirm} loading={confirming} loadingText="Checking…">
                          <RefreshCw className="h-4 w-4" aria-hidden="true" />
                          Check confirmation status
                        </Button>
                        <Button variant="ghost" size="md" onClick={resetFlow}>
                          Start over
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </Card>
            ) : null}

            {phase === 'active' ? (
              <Card className="overflow-hidden">
                <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-ice-500 to-blue-600" aria-hidden="true" />
                <div className="p-6 sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge tone="emerald" dot>
                      Subscribed
                    </Badge>
                    {active?.alreadySubscribed ? (
                      <Badge tone="slate">Already subscribed</Badge>
                    ) : null}
                    {active?.demo ? (
                      <Badge tone="amber">Demo mode</Badge>
                    ) : (
                      <Badge tone="blue">Amazon SNS</Badge>
                    )}
                  </div>
                  <h2 className="mt-2.5 font-display text-2xl font-extrabold text-navy-950">
                    {active?.alreadySubscribed
                      ? 'This number is already subscribed'
                      : 'You’re subscribed to cold-wave alerts'}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {active?.message ||
                      'Your subscription is confirmed. You will receive cold-wave safety alerts in your chosen language.'}
                    {active?.demo && !/no real sms/i.test(active?.message || '')
                      ? ' This is a demo subscription — no real SMS has been sent or will be sent.'
                      : ''}
                  </p>

                  <dl className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Mobile number</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {subscription?.phone || maskedPhone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Language</dt>
                      <dd className="mt-0.5 font-semibold text-navy-950">
                        {languageLabel(subscription?.language || values.language)}
                      </dd>
                    </div>
                    {subscription?.confirmedAt ? (
                      <div>
                        <dt className="text-xs font-medium text-slate-500">Confirmed</dt>
                        <dd className="mt-0.5 font-semibold text-navy-950">
                          {new Intl.DateTimeFormat('en-IN', {
                            timeZone: 'Asia/Kolkata',
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true,
                          }).format(new Date(subscription.confirmedAt))}
                        </dd>
                      </div>
                    ) : null}
                    <div>
                      <dt className="text-xs font-medium text-slate-500">Status</dt>
                      <dd className="mt-0.5">
                        <Badge tone="emerald" dot>
                          Active
                        </Badge>
                      </dd>
                    </div>
                  </dl>

                  {active?.sampleMessage ? (
                    <div className="mt-5">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-ice-700">
                        Example alert message
                      </p>
                      <div className="mt-2 rounded-2xl rounded-tl-md border border-slate-200 bg-white p-4 text-[13px] leading-relaxed text-navy-900 shadow-soft">
                        <p className="whitespace-pre-line">{active.sampleMessage}</p>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        Demo preview only — this is the kind of cold-wave safety message you would receive.
                      </p>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                      See the SMS preview on the right for an example of the alerts you would receive.
                    </p>
                  )}

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <Button variant="secondary" size="md" onClick={resetFlow}>
                      Subscribe another number
                    </Button>
                    <Button
                      variant="danger"
                      size="md"
                      onClick={() => runUnsubscribe(rawPhone)}
                      loading={unsubLoading}
                      loadingText="Unsubscribing…"
                    >
                      <BellOff className="h-4 w-4" aria-hidden="true" />
                      Unsubscribe this number
                    </Button>
                  </div>
                </div>
              </Card>
            ) : null}

            <Card className="mt-5 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-navy-700">
                  <BellOff className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-navy-950">Unsubscribe from alerts</h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                    Enter the mobile number you subscribed with. Opting out takes effect immediately.
                  </p>
                  <form onSubmit={handleUnsubSubmit} noValidate className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                    <div className="flex-1">
                      <label htmlFor="unsub-phone" className="sr-only">
                        Mobile number to unsubscribe
                      </label>
                      <Input
                        id="unsub-phone"
                        type="tel"
                        inputMode="numeric"
                        leading="+91"
                        value={unsubPhone}
                        onChange={(e) => setUnsubPhone(e.target.value)}
                        error={unsubError}
                        placeholder="98765 43210"
                        autoComplete="tel"
                        maxLength={14}
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="secondary"
                      loading={unsubLoading}
                      loadingText="Unsubscribing…"
                      className="shrink-0"
                    >
                      Unsubscribe
                    </Button>
                  </form>
                  {unsubError ? (
                    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600">
                      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{unsubError}</span>
                    </p>
                  ) : null}
                  {unsubMessage ? (
                    <p role="status" className="mt-2 text-xs font-medium text-emerald-700">
                      {unsubMessage}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>
          </div>

          <aside className="space-y-5 lg:col-span-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-50 text-ice-700">
                    <MessageSquare className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-bold text-navy-950">SMS preview</h2>
                </div>
                <div
                  className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
                  role="group"
                  aria-label="Preview language"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = previewLang === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPreviewLang(opt.value)}
                        aria-pressed={selected}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ice-400 ${
                          selected ? 'bg-white text-navy-950 shadow-sm' : 'text-slate-500 hover:text-navy-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                {sampleLoading ? (
                  <div aria-hidden="true">
                    <Skeleton className="h-[132px] w-full rounded-2xl" />
                    <Skeleton className="mt-3 h-3 w-2/3" />
                  </div>
                ) : sampleError ? (
                  <div className="rounded-xl border border-red-200 bg-red-50/60 px-4 py-3 text-sm text-red-800">
                    <p className="font-medium">Could not load the preview message.</p>
                    <button
                      type="button"
                      onClick={refreshSample}
                      className="mt-1.5 text-xs font-semibold underline underline-offset-2 hover:text-red-950"
                    >
                      Try again
                    </button>
                  </div>
                ) : sampleData?.message ? (
                  <>
                    <div className="relative rounded-2xl rounded-tl-md border border-slate-200 bg-slate-50 p-4 shadow-soft">
                      <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                        <span>THANDALERT · SMS</span>
                        <Badge tone="amber">Demo preview</Badge>
                      </div>
                      <p className="whitespace-pre-line text-[13px] leading-relaxed text-navy-900">
                        {sampleData.message}
                      </p>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-500">
                      {sampleData.disclaimer ||
                        'Demo notification preview. This is not a real emergency alert.'}
                    </p>
                  </>
                ) : null}
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <h2 className="text-base font-bold text-navy-950">How subscription works</h2>
              <ol className="mt-4 space-y-4">
                {[
                  {
                    title: 'You enter your number and give consent',
                    body: 'Only a valid Indian mobile number is accepted. Consent is voluntary and never pre-ticked.',
                  },
                  {
                    title: 'Double opt-in confirmation',
                    body: snsIsLive
                      ? 'AWS SNS may send a confirmation message. Your subscription becomes active only after confirmation.'
                      : 'In demo mode you simulate the confirmation step. No real SMS is sent.',
                  },
                  {
                    title: 'Alerts in your language',
                    body: 'Confirmed subscribers receive cold-wave safety messages in Hindi or English.',
                  },
                ].map((step, idx) => (
                  <li key={step.title} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-ice-200 bg-white text-xs font-bold text-ice-700 shadow-sm">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-navy-950">{step.title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-slate-600">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-navy-950">Your number stays private</h2>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    We use your number only to send the cold-wave alerts you asked for. It is masked in
                    the interface and never sold or shared. Alerts are informational and never replace
                    emergency services — for emergencies call 112 or 108.
                  </p>
                </div>
              </div>
              <Button to="/dashboard" variant="secondary" size="sm" className="mt-4">
                View today’s cold-wave risk
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
