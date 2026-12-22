import { ArrowLeft, Cookie, FileText, Mail, ShieldCheck, Wine } from 'lucide-react';
import { ContactSettings, PageRoute } from '../data/catalog';

interface LegalViewProps {
  page:
    | 'privacy-policy'
    | 'cookie-policy'
    | 'terms'
    | 'disclaimer'
    | 'responsible-drinking';
  contact: ContactSettings;
  onNavigate: (page: PageRoute) => void;
  onOpenCookiePreferences: () => void;
}

const LEGAL_TABS: { id: LegalViewProps['page']; label: string }[] = [
  { id: 'privacy-policy', label: 'Privacy Policy' },
  { id: 'cookie-policy', label: 'Cookie Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'disclaimer', label: 'Disclaimer' },
  { id: 'responsible-drinking', label: 'Responsible Drinking' },
];

export function LegalView({
  page,
  contact,
  onNavigate,
  onOpenCookiePreferences,
}: LegalViewProps) {
  const lastUpdated = 'December 22, 2026';

  return (
    <div className="min-h-screen bg-[#130D09] pb-24 pt-32 text-[#F5EFE6]">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="slr-btn-glass inline-flex cursor-pointer items-center gap-2 px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em]"
        >
          <ArrowLeft size={14} />
          Back to Home
        </button>

        {/* Policy Tab Pills */}
        <div className="mt-8 flex flex-wrap gap-2.5 border-b border-[#C9A25B]/20 pb-6">
          {LEGAL_TABS.map((tab) => {
            const active = page === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`cursor-pointer px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                  active ? 'slr-btn-gold' : 'slr-btn-glass'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Policy Content Card */}
        <article className="mt-10 rounded-3xl border border-[#C9A25B]/25 bg-[#1A120C] p-7 sm:p-11">
          {page === 'privacy-policy' && (
            <>
              <div className="flex items-center gap-3 text-[#C9A25B]">
                <ShieldCheck size={22} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
                  Legal &amp; Privacy
                </span>
              </div>
              <h1 className="slr-gold-text mt-3 font-display text-3xl font-semibold uppercase sm:text-5xl">
                Privacy Policy
              </h1>
              <p className="mt-2 text-xs text-[#9E8E7B]">
                Last updated: {lastUpdated} · Applies to {contact.domain}
              </p>

              <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#C9B9A3]">
                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    1. Information We Collect
                  </h2>
                  <p className="mt-2">
                    When you browse SLR Spirits ({contact.domain}), submit a booking or hold request, or contact our concierge desk, we may collect your name, phone number, email address, preferred delivery or boutique address, requested event date, and selected bottle details. We also store essential browser preferences such as age-verification confirmation, shopping bag items, and cookie choices.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    2. How We Use Your Information
                  </h2>
                  <p className="mt-2">
                    Information is used strictly to fulfill and confirm booking inquiries, coordinate WhatsApp communication requested by you, provide customer support, prevent fraudulent requests, remember your cellar bag, and improve storefront usability. We never sell your personal contact details.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    3. Cookies &amp; Third-Party Services
                  </h2>
                  <p className="mt-2">
                    Our website uses essential cookies and local storage to operate core features (age gate, cart persistence, and theme preferences). If optional analytics or third-party advertising services (such as Google services) are enabled in the future, those partners may use cookies to measure performance or serve relevant content in accordance with their respective privacy policies. You can manage your consent anytime via{' '}
                    <button
                      type="button"
                      onClick={onOpenCookiePreferences}
                      className="cursor-pointer font-semibold text-[#E3C180] underline underline-offset-4"
                    >
                      Cookie Preferences
                    </button>
                    .
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    4. Data Security &amp; Retention
                  </h2>
                  <p className="mt-2">
                    Order and hold records are stored in protected cloud infrastructure with restricted administrative access. We retain inquiry records only as long as reasonably required for fulfillment, legal compliance, and customer service.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    5. Your Rights &amp; Contact
                  </h2>
                  <p className="mt-2">
                    You may request access to, correction of, or deletion of your personal information by writing to{' '}
                    <a
                      href={`mailto:${contact.email}`}
                      className="font-semibold text-[#E3C180] underline underline-offset-4"
                    >
                      {contact.email}
                    </a>{' '}
                    or calling {contact.phone}.
                  </p>
                </section>
              </div>
            </>
          )}

          {page === 'cookie-policy' && (
            <>
              <div className="flex items-center gap-3 text-[#C9A25B]">
                <Cookie size={22} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
                  Cookie Disclosure
                </span>
              </div>
              <h1 className="slr-gold-text mt-3 font-display text-3xl font-semibold uppercase sm:text-5xl">
                Cookie Policy
              </h1>
              <p className="mt-2 text-xs text-[#9E8E7B]">
                Last updated: {lastUpdated} · Applies to {contact.domain}
              </p>

              <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#C9B9A3]">
                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    What Are Cookies?
                  </h2>
                  <p className="mt-2">
                    Cookies and browser local storage are small data entries saved on your device to keep essential storefront features working smoothly and remember your preferences across visits.
                  </p>
                </section>

                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#C9A25B]/20 bg-[#130D09] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3C180]">
                      Strictly Necessary
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#B8A896]">
                      Always active. Used for age-gate confirmation, multi-product cellar bag persistence, event RSVP tracking, and storing your cookie consent choice.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#C9A25B]/20 bg-[#130D09] p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E3C180]">
                      Preferences &amp; Optional Analytics
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#B8A896]">
                      Helps us understand popular bottles and enhance site speed and discovery. You may accept or decline optional cookies at any time.
                    </p>
                  </div>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    Managing Your Consent
                  </h2>
                  <p className="mt-2">
                    You can update your cookie settings on SLR Spirits at any time without affecting your ability to browse our collection, or disable cookies inside your browser settings.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenCookiePreferences}
                    className="slr-btn-gold mt-4 cursor-pointer px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    Open Cookie Preferences
                  </button>
                </section>
              </div>
            </>
          )}

          {page === 'terms' && (
            <>
              <div className="flex items-center gap-3 text-[#C9A25B]">
                <FileText size={22} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
                  Terms of Service
                </span>
              </div>
              <h1 className="slr-gold-text mt-3 font-display text-3xl font-semibold uppercase sm:text-5xl">
                Terms &amp; Conditions
              </h1>
              <p className="mt-2 text-xs text-[#9E8E7B]">
                Last updated: {lastUpdated} · SLR Spirits ({contact.domain})
              </p>

              <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#C9B9A3]">
                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    1. Legal Drinking Age Requirement
                  </h2>
                  <p className="mt-2">
                    By accessing {contact.domain}, you affirm that you are of the legal drinking age applicable in your state or jurisdiction. Valid government-issued photo ID is mandatory during pickup or delivery handover.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    2. Pricing &amp; Availability
                  </h2>
                  <p className="mt-2">
                    Displayed prices are indicative retail estimates in INR and may vary by state excise policies, vintage allocation, or boutique location. All WhatsApp booking and pickup hold requests are confirmed by our concierge desk before payment or dispatch.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    3. Payments, Holds &amp; Cancellations
                  </h2>
                  <p className="mt-2">
                    Customers may select Cash on Delivery (where locally permitted) or online UPI confirmation shared directly through our verified WhatsApp desk. Unclaimed boutique holds automatically release after 48 hours unless extended with our team.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-lg font-medium text-[#E3C180]">
                    4. Intellectual Property
                  </h2>
                  <p className="mt-2">
                    All original layout designs, photography, logos, and editorial descriptions on {contact.domain} belong to SLR Spirits and may not be reproduced without written permission.
                  </p>
                </section>
              </div>
            </>
          )}

          {page === 'disclaimer' && (
            <>
              <div className="flex items-center gap-3 text-[#C9A25B]">
                <FileText size={22} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
                  Legal Notice
                </span>
              </div>
              <h1 className="slr-gold-text mt-3 font-display text-3xl font-semibold uppercase sm:text-5xl">
                Disclaimer
              </h1>
              <p className="mt-2 text-xs text-[#9E8E7B]">
                Last updated: {lastUpdated} · SLR Spirits
              </p>

              <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#C9B9A3]">
                <p>
                  All catalog content, tasting notes, vintage details, and pricing displayed on {contact.domain} are provided in good faith for informational and browsing purposes only.
                </p>
                <p>
                  Sale, pickup, and lawful delivery of alcoholic beverages are strictly governed by local state excise regulations. SLR Spirits reserves the right to refuse or cancel any request that cannot be fulfilled lawfully or lacks valid age verification.
                </p>
                <p>
                  External links (such as Google Maps directions or WhatsApp chat) lead to third-party services governed by their own terms and privacy policies.
                </p>
              </div>
            </>
          )}

          {page === 'responsible-drinking' && (
            <>
              <div className="flex items-center gap-3 text-[#C9A25B]">
                <Wine size={22} />
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">
                  Safety &amp; Ethics
                </span>
              </div>
              <h1 className="slr-gold-text mt-3 font-display text-3xl font-semibold uppercase sm:text-5xl">
                Responsible Drinking
              </h1>
              <p className="mt-2 text-xs text-[#9E8E7B]">
                Our commitment across every SLR Spirits cellar
              </p>

              <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#C9B9A3]">
                <p>
                  At SLR Spirits, fine wines and rare spirits are meant to be savored thoughtfully, moderately, and strictly by adults who meet the legal drinking age.
                </p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>Never drink and drive — always arrange a designated driver or safe ride.</li>
                  <li>We strictly verify government-issued age ID for in-store pickups and deliveries.</li>
                  <li>Pace your tasting with water and food, and enjoy quality over quantity.</li>
                  <li>Avoid alcohol consumption during pregnancy or when advised against by a physician.</li>
                </ul>
                <p className="flex items-center gap-2 pt-2 text-[#E3C180]">
                  <Mail size={15} />
                  Questions? Contact {contact.email}
                </p>
              </div>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
