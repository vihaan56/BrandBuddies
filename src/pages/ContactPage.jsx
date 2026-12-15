import { whatsappClick, enquiryReceived } from '../utils/analytics';
import { offers } from '../../shared/studio';
import { usePublicContent } from '../PublicContent';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import ArrowButton from '../components/ArrowButton';
import { buildBreadcrumbSchema, buildOrganizationSchema, composeGraphSchema } from '../utils/seoSchema';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const { SITE_CONFIG, getWhatsAppHref, SERVICES, studio, identity } = usePublicContent();
  const copy = studio.copyContact;
  const BUDGET_OPTIONS = identity.budgetRanges.split('\n').filter(Boolean);
  const SERVICE_OPTIONS = [
    ...new Set(
      [
        ...Object.keys(offers)
          .filter((key) => identity[key])
          .map((key) => offers[key]),
        ...studio.packages.map((p) => p.name),
        ...SERVICES.map((s) => s.title),
        identity.combinedOffer,
      ].filter(Boolean)
    ),
  ];
  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || '';
  const { hash } = useLocation();
  const formRef = useRef(null);
  const initialPackage = studio.packages.find((plan) => plan.name === initialService);
  const enquiryText = initialPackage
    ? 'Please send me more information about ' +
      initialPackage.name +
      ', including pricing and what’s included.'
    : '';
  useEffect(() => {
    if (hash !== '#enquiry') return;
    const frame = requestAnimationFrame(() => {
      formRef.current?.focus({ preventScroll: true });
      formRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, initialService]);
  const startedAtRef = useRef(Date.now());

  const [values, setValues] = useState({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    service: SERVICE_OPTIONS.includes(initialService) ? initialService : '',
    budget: '',
    description: enquiryText,
    slot: '',
    site: '',
    website: '', // Honeypot field (must stay empty)
  });

  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({
    state: 'idle', // idle | submitting | success | unconfigured | error
    message: '',
  });
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  useEffect(() => {
    if (SERVICE_OPTIONS.includes(initialService)) {
      setValues((prev) => ({
        ...prev,
        service: initialService,
        site: '',
        slot: '',
        description: prev.description || enquiryText,
      }));
    }
  }, [initialService]);

  const validateField = (name, val) => {
    const trimmed = String(val ?? '').trim();
    switch (name) {
      case 'fullName':
        return trimmed.length >= 2 ? '' : 'Please enter your full name.';
      case 'email':
        return EMAIL_PATTERN.test(trimmed)
          ? ''
          : 'Enter an email address in the format you@example.com.';
      case 'phone':
        if (!trimmed) return '';
        return /^[+\d\s()-]{7,20}$/.test(trimmed) ? '' : 'Enter a valid phone number or leave blank.';
      case 'service':
        return SERVICE_OPTIONS.includes(trimmed) ? '' : 'Please select a current service.';
      case 'site':
        return values.service === offers.audit && !/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(trimmed)
          ? 'Enter your website address including https://.'
          : '';
      case 'description':
        if (Object.values(offers).includes(values.service)) return '';
        return trimmed.length >= 15
          ? ''
          : 'Please share at least a short overview (15+ characters) of your project goals.';
      default:
        return '';
    }
  };

  const errors = {
    fullName: validateField('fullName', values.fullName),
    email: validateField('email', values.email),
    phone: validateField('phone', values.phone),
    service: validateField('service', values.service),
    site: validateField('site', values.site),
    description: validateField('description', values.description),
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      ...(name === 'service'
        ? { slot: '', site: '', description: prev.description === enquiryText ? '' : prev.description }
        : {}),
      [name]: value,
    }));
    if (status.state !== 'idle' && status.state !== 'submitting') {
      setStatus({ state: 'idle', message: '' });
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, values[name]);
    if (err) {
      window.setTimeout(() => setLiveAnnouncement(err), 350);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark required/validated fields touched
    const allTouched = {
      fullName: true,
      email: true,
      phone: true,
      service: true,
      site: true,
      description: true,
    };
    setTouched(allTouched);

    const firstInvalidKey = ['fullName', 'email', 'phone', 'service', 'site', 'description'].find((k) =>
      Boolean(errors[k])
    );

    if (values.slot && !studio.availability.some((item) => item.start === values.slot)) {
      setValues((v) => ({ ...v, slot: '' }));
      setStatus({
        state: 'error',
        message: 'This time was just taken. Please choose another time or arrange by email.',
      });
      return;
    }
    if (firstInvalidKey) {
      setStatus({ state: 'idle', message: '' });
      const targetEl = formRef.current?.querySelector(`[name="${firstInvalidKey}"]`);
      targetEl?.focus();
      setLiveAnnouncement(errors[firstInvalidKey]);
      return;
    }

    // Honeypot spam guard
    if (values.website.trim() !== '') {
      setStatus({
        state: 'error',
        message: 'Submission blocked by spam protection.',
      });
      return;
    }

    setStatus({ state: 'submitting', message: 'Sending your enquiry...' });

    try {
      const response = await fetch(SITE_CONFIG.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          formStartedAt: startedAtRef.current,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await response.json() : null;

      if (response.status === 409 || (response.ok && values.slot)) {
        window.dispatchEvent(new Event('bb:content-sync'));
        if (response.status === 409) setValues((v) => ({ ...v, slot: '' }));
      }
      if (response.ok && data?.ok) {
        enquiryReceived(values.service === offers.audit ? 'audit' :
          values.service === offers.consultation ? 'consultation' : 'project');
        setStatus({
          state: 'success',
          message: data.message || 'Thank you. Your request has been received.',
        });
        setValues({
          fullName: '',
          businessName: '',
          email: '',
          phone: '',
          service: '',
          budget: '',
          description: '',
          slot: '',
          site: '',
          website: '',
        });
        setTouched({});
        setLiveAnnouncement('');
        startedAtRef.current = Date.now();
        return;
      }

      // Honest unconfigured backend handling (e.g., 503 configured:false or local Vite dev without serverless runtime)
      if (response.status >= 500 || response.status === 404 || !data) {
        setStatus({
          state: 'unconfigured',
          message:
            'We couldn’t send your enquiry. Use the email link below to send your brief directly.',
        });
        return;
      }

      setStatus({
        state: 'error',
        message:
          data?.error || `Unable to send your enquiry. Please email ${SITE_CONFIG.email} directly.`,
      });
    } catch {
      setStatus({
        state: 'unconfigured',
        message: 'We couldn’t send your enquiry. Use the email link below to send your brief directly.',
      });
    }
  };

  const whatsappHref = getWhatsAppHref(
    `Hello ${SITE_CONFIG.brandName}, I would like to discuss ${values.service || 'a project'} for ${
      values.businessName || 'my business'
    }.`
  );

  const mailtoSubject = encodeURIComponent(
    `Project Enquiry: ${values.businessName || values.fullName || 'New Brief'} — ${
      values.service || 'Brand Buddies'
    }`
  );
  const mailtoBody = encodeURIComponent(
    [
      `Full Name: ${values.fullName || ''}`,
      `Business Name: ${values.businessName || ''}`,
      `Email: ${values.email || ''}`,
      `Phone: ${values.phone || ''}`,
      `Service Required: ${values.service || ''}`,
      `Approximate Budget: ${values.budget || ''}`,
      '',
      'Project Description:',
      values.site || '',
      values.description || '',
    ].join('\n')
  );

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Contact', to: '/contact' },
  ];

  const contactStructuredData = composeGraphSchema(
    buildOrganizationSchema(SITE_CONFIG),
    buildBreadcrumbSchema(breadcrumbItems)
  );

  return (
    <div>
      <SeoHead
        title={copy.metaTitle}
        rawTitle
        description={copy.metaDescription}
        path="/contact"
        structuredData={contactStructuredData}
      />

      <div aria-live="polite" className="visually-hidden">
        {liveAnnouncement}
      </div>

      <section className="border-b border-[#E5E5E5] bg-[#FFFFFF] pb-9 pt-4 sm:pb-20 sm:pt-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <Breadcrumbs items={breadcrumbItems} />

          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#595959]">
            {copy.startAConversation}
          </p>
          <h1 className="mt-5 max-w-4xl font-editorial text-4xl leading-[1.1] sm:leading-[1.02] tracking-editorial text-[#080808] sm:text-6xl lg:text-7xl">
            {values.service === offers.consultation
              ? identity.consultationLabel
              : values.service === offers.audit
                ? identity.auditTitle
                : 'Start your project with ' + SITE_CONFIG.brandName + '.'}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#595959] sm:text-lg">
            {copy.shareYourBusinessGoalsTimeline}
          </p>
        </div>
      </section>

      <section className="bg-[#FFFFFF] py-8 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-9 lg:grid-cols-12 lg:gap-10 xl:gap-16">
            {/* Direct Contact Sidebar */}
            <aside className="order-last min-w-0 space-y-6 lg:order-first lg:col-span-4">
              <div className="border border-[#E5E5E5] bg-[#F5F4F0] p-5 sm:p-8 lg:p-5 xl:p-8">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  {copy.directEmail}
                </h2>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-3 block font-editorial text-base text-[#080808] underline-offset-4 hover:underline sm:text-xl lg:text-base xl:text-xl"
                >
                  <span>{SITE_CONFIG.email}</span>
                </a>
                <p className="mt-3 text-sm leading-relaxed text-[#595959]">
                  {copy.preferWritingDirectlyEmailOur}
                </p>
              </div>

              {whatsappHref && (
                <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8">
                  <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                    {copy.whatsappConsultation}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#595959]">
                    {copy.startAQuickIntroductoryChat}
                  </p>
                  <a
                    href={whatsappHref}
                    onClick={() => whatsappClick('contact')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 border border-[#080808] bg-[#080808] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#080808]"
                  >
                    <MessageSquare aria-hidden="true" className="h-4 w-4" />
                    <span>Message on WhatsApp</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                  </a>
                </div>
              )}

              <div className="border-t border-[#E5E5E5] pt-6 text-xs leading-relaxed text-[#595959]">
                <p className="font-medium uppercase tracking-[0.16em] text-[#080808]">
                  Based in {SITE_CONFIG.location} &middot; Working Globally
                </p>
                <p className="mt-2">{copy.supportingAmbitiousSmallAndMediumsized}</p>
              </div>

              <div className="border border-[#E5E5E5] bg-[#FFFFFF] p-8">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#595959]">
                  {copy.exploreStudio}
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm text-[#080808]">
                  <li>
                    <Link to="/services" className="bb-link-underline inline-flex items-center gap-1.5">
                      <span>Explore Digital Services</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/work" className="bb-link-underline inline-flex items-center gap-1.5">
                      <span>View Concept Portfolio</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="bb-link-underline inline-flex items-center gap-1.5">
                      <span>About Brand Buddies &amp; Our Team</span>
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>

            {/* Project Enquiry Form */}
            <div className="min-w-0 lg:col-span-8">
              <form
                id="enquiry"
                tabIndex={-1}
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="enquiry-form-heading"
                className="scroll-mt-20 bg-[#FFFFFF] focus:outline-none sm:scroll-mt-24 sm:border sm:border-[#E5E5E5] sm:p-10 lg:p-12"
              >
                <h2 id="enquiry-form-heading" className="font-editorial text-3xl text-[#080808]">
                  {studio.packages.some((plan) => plan.name === values.service)
                    ? values.service
                    : copy.projectEnquiryForm}
                </h2>
                <p className="mt-2 text-sm text-[#595959]">
                  {identity.privacy}
                  <br />
                  Fields marked with <span aria-hidden="true">*</span>
                  <span className="visually-hidden">an asterisk</span> are required.
                </p>

                {/* Honeypot anti-spam field */}
                <div className="visually-hidden" aria-hidden="true" inert>
                  <label htmlFor="website">Leave this field blank</label>
                  <input
                    className="w-px"
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      Full Name <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      value={values.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.fullName && errors.fullName ? 'true' : 'false'}
                      aria-describedby={
                        touched.fullName && errors.fullName ? 'fullName-error' : undefined
                      }
                      className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                    />
                    {touched.fullName && errors.fullName && (
                      <p
                        id="fullName-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  {/* Business Name */}
                  <div>
                    <label
                      htmlFor="businessName"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      Business Name
                    </label>
                    <input
                      id="businessName"
                      name="businessName"
                      type="text"
                      autoComplete="organization"
                      value={values.businessName}
                      onChange={handleChange}
                      className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      Email Address <span aria-hidden="true">*</span>
                    </label>
                    <span id="email-hint" className="mt-1 block text-xs text-[#595959]">
                      Format: you@company.com
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.email && errors.email ? 'true' : 'false'}
                      aria-describedby={
                        touched.email && errors.email ? 'email-hint email-error' : 'email-hint'
                      }
                      className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                    />
                    {touched.email && errors.email && (
                      <p
                        id="email-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      Phone Number
                    </label>
                    <span id="phone-hint" className="mt-1 block text-xs text-[#595959]">
                      Include country code if outside India
                    </span>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.phone && errors.phone ? 'true' : 'false'}
                      aria-describedby={
                        touched.phone && errors.phone ? 'phone-hint phone-error' : 'phone-hint'
                      }
                      className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                    />
                    {touched.phone && errors.phone && (
                      <p
                        id="phone-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  {/* Service Required */}
                  <div>
                    <label
                      htmlFor="service"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      Service Required <span aria-hidden="true">*</span>
                    </label>
                    <select
                      id="service"
                      name="service"
                      required
                      value={values.service}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={touched.service && errors.service ? 'true' : 'false'}
                      aria-describedby={touched.service && errors.service ? 'service-error' : undefined}
                      className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                    >
                      <option value="">Select a service</option>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {touched.service && errors.service && (
                      <p
                        id="service-error"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]"
                      >
                        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                        <span>{errors.service}</span>
                      </p>
                    )}
                  </div>

                  {/* Approximate Budget */}
                  <div>
                    <label
                      htmlFor="budget"
                      className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                    >
                      Approximate Project Budget
                    </label>
                    <select
                      id="budget"
                      name="budget"
                      value={values.budget}
                      onChange={handleChange}
                      className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                    >
                      <option value="">Select approximate range</option>
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {values.service === offers.consultation && !studio.availability.length && (
                  <p className="mt-5 text-sm">
                    Send your preferred times below. We’ll arrange your free 20-minute consultation by
                    email.
                  </p>
                )}
                {values.service === offers.consultation && studio.availability.length > 0 && (
                  <fieldset className="mt-7">
                    <legend className="font-medium">Reserve a 20-minute call</legend>
                    <p className="mt-2 text-xs text-neutral-600">
                      Times shown in your local time zone (
                      {Intl.DateTimeFormat().resolvedOptions().timeZone}).
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[{ start: '' }, ...studio.availability].map(({ start }) => (
                        <button
                          key={start}
                          type="button"
                          aria-pressed={values.slot === start}
                          onClick={() => setValues((v) => ({ ...v, slot: start }))}
                          className={
                            'border px-3 py-3 text-sm ' +
                            (values.slot === start ? 'bg-black text-white' : 'border-neutral-300')
                          }
                        >
                          {start
                            ? new Date(start).toLocaleString(undefined, {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : 'Arrange by email'}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {values.service === offers.audit && (
                  <label className="mt-7 block text-sm">
                    Website to review *
                    <input
                      id="site"
                      name="site"
                      type="url"
                      required
                      aria-invalid={touched.site && errors.site ? 'true' : 'false'}
                      aria-describedby={touched.site && errors.site ? 'site-error' : undefined}
                      onBlur={handleBlur}
                      value={values.site}
                      onChange={handleChange}
                      placeholder="https://yourbusiness.com"
                      className="bb-field-control mt-2 block w-full border border-neutral-300 p-3"
                    />
                    {touched.site && errors.site && (
                      <span id="site-error" className="text-red-700">
                        {errors.site}
                      </span>
                    )}
                  </label>
                )}
                {/* Project Description */}
                <div className="mt-6">
                  <label
                    htmlFor="description"
                    className="block text-xs font-medium uppercase tracking-[0.16em] text-[#080808]"
                  >
                    Project description{' '}
                    {Object.values(offers).includes(values.service) ? (
                      '(optional)'
                    ) : (
                      <span aria-hidden="true">*</span>
                    )}
                  </label>
                  <span id="description-hint" className="mt-1 block text-xs text-[#595959]">
                    Tell us about your business, objectives, timeline, and any existing website URL.
                  </span>
                  <textarea
                    id="description"
                    name="description"
                    rows={5}
                    required={!Object.values(offers).includes(values.service)}
                    minLength={15}
                    value={values.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={touched.description && errors.description ? 'true' : 'false'}
                    aria-describedby={
                      touched.description && errors.description
                        ? 'description-hint description-error'
                        : 'description-hint'
                    }
                    className="bb-field-control mt-2 w-full border border-[#E5E5E5] bg-[#FFFFFF] px-4 py-3 text-[#080808] focus:border-[#080808] focus:outline-none"
                  />
                  {touched.description && errors.description && (
                    <p
                      id="description-error"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B91C1C]"
                    >
                      <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{errors.description}</span>
                    </p>
                  )}
                </div>

                {/* Honest Submission Feedback States */}
                {status.state === 'success' && (
                  <div
                    role="status"
                    className="mt-6 flex items-start gap-3 border border-[#080808] bg-[#F5F4F0] p-5 text-sm text-[#080808]"
                  >
                    <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="font-medium">{copy.requestReceived}</p>
                      <p className="mt-1 text-[#595959]">{status.message}</p>
                    </div>
                  </div>
                )}

                {status.state === 'unconfigured' && (
                  <div
                    role="status"
                    className="mt-6 border border-[#080808] bg-[#F5F4F0] p-5 text-sm text-[#080808]"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-medium">{copy.sendYourEnquiryByEmail}</p>
                        <p className="mt-1 leading-relaxed text-[#595959]">{status.message}</p>
                        <a
                          href={`mailto:${SITE_CONFIG.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                          className="mt-4 inline-flex min-h-[44px] items-center gap-2 border border-[#080808] bg-[#080808] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#080808]"
                        >
                          <Mail aria-hidden="true" className="h-4 w-4" />
                          <span>Send Pre-Filled Email Instead</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {status.state === 'error' && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 border border-[#B91C1C] bg-[#FEF2F2] p-5 text-sm text-[#991B1B]"
                  >
                    <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="font-medium">{copy.submissionIssue}</p>
                      <p className="mt-1">{status.message}</p>
                    </div>
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <ArrowButton
                    type="submit"
                    variant="primary"
                    disabled={status.state === 'submitting'}
                    className="w-full sm:w-auto"
                  >
                    {status.state === 'submitting' ? 'Sending Enquiry...' : 'Send request'}
                  </ArrowButton>

                  <p className="text-xs text-[#595959]">
                    Or write directly to{' '}
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="underline underline-offset-4 text-[#080808]"
                    >
                      {SITE_CONFIG.email}
                    </a>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
