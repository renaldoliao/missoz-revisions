import { useState } from 'react';
import { Txt, useSiteText } from '../lib/siteText';
import { parseCloseDate, portlandToday } from './FlavorVoting';
import { Bunting } from './Decor';
import { SeasonSnowCap } from './SeasonDecor';
import PawMark from './PawMark';
import { useMobileForm, MOBILE_FORM_SUCCESS, MOBILE_FORM_FAILURE } from '../hooks/useMobileForm';

/* Holiday hours under the regular hours. Millie edits them in the dashboard (Website text, Footer).
   They hide by themselves after the "show until" date (Portland time), so nobody has to remember to remove them. */
export const HOLIDAY_HOURS_DEFAULT = "HOLIDAY HOURS\nDec 24: 11AM–10PM\nDec 25: Closed\nDec 31: 11AM–10PM\nJan 1: Closed";
export const HOLIDAY_UNTIL_DEFAULT = '2027-01-01';

function HolidayHours() {
  const siteText = useSiteText();
  const until = parseCloseDate(siteText('footer.holidayUntil', HOLIDAY_UNTIL_DEFAULT));
  if (!until || portlandToday() > until) return null;
  if (!siteText('footer.holiday', HOLIDAY_HOURS_DEFAULT).trim()) return null;
  return (
    <p className="footer-holiday-hours mt-[12px] leading-[1.7] text-[14px] text-[var(--gold-hi)]">
      <Txt k="footer.holiday">{HOLIDAY_HOURS_DEFAULT}</Txt>
    </p>
  );
}

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const validation = useMobileForm();

  // Phones and computers both send the sign-up. Until Dec 2026 computers only showed
  // "Thanks for subscribing!" without sending anything, so those sign-ups were lost.
  const handleSubscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending' || status === 'success') return;
    const form = event.currentTarget;
    const valid = validation.mobile ? validation.validate(form) : form.reportValidity();
    if (!valid) return;
    setStatus('sending');
    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, '');
      const response = await fetch(`${base}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true || result.note) throw new Error('Subscription not confirmed');
      setStatus('success');
      setEmail('');
      if (!validation.mobile) setSubmitted(true);
    } catch {
      setStatus('error');
    }
  };


  return (
    <footer id="contact" className="miss-oz-footer bg-[var(--cocoa)] text-[var(--cream)] pt-[120px] pb-[64px] px-[var(--edge)] md:px-[6vw] max-[639px]:pt-[58px] max-[639px]:pb-[32px] relative mt-[80px] max-[767px]:mt-0">
      <div className="clip-scallop-top absolute top-[-1px] left-0 right-0 h-[46px]" aria-hidden="true" />
      <SeasonSnowCap className="footer-cap" />
      <Bunting className="footer-bunting absolute top-[54px] left-0 right-0" />

      {/* Tagline + Oz riding shotgun, side by side so they never overlap */}
      <div className="footer-intro flex flex-col sm:flex-row items-center sm:items-start justify-between gap-x-[40px] gap-y-[36px] max-[639px]:flex-row max-[639px]:items-start max-[639px]:gap-x-4 max-[639px]:gap-y-0">
        <div className="footer-intro-copy max-[639px]:min-w-0 max-[639px]:flex-1">
          {/* Big editorial tagline */}
          <div
            className="footer-tagline leading-[1.02] mb-[10px]"
            style={{
              fontFamily: 'var(--font-groovy)',
              fontWeight: 400,
              fontStyle: 'italic',
              fontSize: 'clamp(40px, 6.2vw, 92px)',
            }}
          >
            Sweet Memories<br />
            <em className="not-italic text-[var(--gold-hi)]">Begin Here.</em>
          </div>

          <span
            className="footer-subtitle text-[var(--pink)] mb-[60px] max-[639px]:mb-0 inline-block"
            style={{ fontFamily: 'var(--font-script)', fontSize: 30 }}
          >
            <Txt k="footer.sub">{"Miss Oz & the whole parlor."}</Txt>
          </span>
        </div>

        <figure
          className="footer-polaroid relative w-[clamp(160px,16vw,210px)] max-[639px]:w-[88px] rotate-[-3deg] bg-[var(--cream-hi)] p-[8px] pb-[10px] max-[639px]:p-1 max-[639px]:pb-[6px] rounded-[3px] mx-auto max-[639px]:mx-0 max-[639px]:self-start mb-[40px] max-[639px]:mb-0 sm:mx-0 sm:mb-0 shrink-0"
          style={{ boxShadow: '0 12px 32px rgba(0,0,0,0.4)' }}
        >
          <span aria-hidden="true" className="absolute -top-[11px] left-1/2 -translate-x-1/2 w-[64px] h-[20px] rotate-[3deg]" style={{ background: 'rgba(214,193,150,0.75)', boxShadow: '0 1px 3px rgba(28,13,12,0.2)' }} />
          <img loading="lazy" decoding="async" src="/images/oz-goggles.webp" alt="Oz the dog wearing driving goggles in the front seat of a car" width={388} height={486} className="w-full aspect-[4/5] object-cover rounded-[2px] sepia-[10%] saturate-[0.94]" />
          <figcaption className="font-script-alt text-[16px] text-[var(--berry-deep)] text-center mt-[6px] leading-tight"><Txt k="footer.photo">{"off to find the next flavor"}</Txt></figcaption>
        </figure>
      </div>

      {/* Four-column info + mailing list */}
      <div className="footer-details flex justify-between flex-wrap gap-[34px] border-t border-[rgba(242,225,194,0.3)] pt-[34px] text-[16px] max-[639px]:grid max-[639px]:grid-cols-2 max-[639px]:gap-x-4 max-[639px]:gap-y-6 max-[639px]:pt-6">
        {/* Address */}
        <div id="visit" className="max-[639px]:col-span-2" style={{ scrollMarginTop: '100px' }}>
          <h2 className="footer-label text-[var(--gold-hi)] tracking-[3px] font-semibold uppercase text-[13px] mb-[12px]">Address</h2>
          <p className="leading-[1.8] text-[#EFE2CE]"><a className="footer-text-link" href="https://www.google.com/maps/dir/?api=1&destination=1105+NW+Johnson+St%2C+Portland%2C+OR+97209" target="_blank" rel="noopener noreferrer">1105 NW Johnson St.<br />Portland, OR 97209</a></p>
          <p className="footer-dog-line mt-[10px] flex max-w-[230px] items-center gap-[7px] text-[13px] leading-snug text-[#EFE2CE]">
            <PawMark size={18} className="shrink-0 text-[var(--gold-hi)]" />
            <span><Txt k="footer.dogs">{"Well-behaved pups welcome inside!"}</Txt></span>
          </p>
        </div>

        {/* Contact */}
        <div className="max-[639px]:min-w-0">
          <h2 className="footer-label text-[var(--gold-hi)] tracking-[3px] font-semibold uppercase text-[13px] mb-[12px]">Contact</h2>
          <p className="leading-[1.8] max-[639px]:break-words text-[#EFE2CE]">
            <a className="footer-text-link" href="tel:+15032242021">Tel: (503) 224-2021</a><br /><a className="footer-text-link footer-instagram-link inline-flex items-center gap-[7px]" href="https://www.instagram.com/missozicecreamcafe/" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>@missozicecreamcafe</a>
            <br /><a className="footer-text-link" href="mailto:behappy@missozicecream.com">behappy@missozicecream.com</a>
          </p>
        </div>

        {/* Hours */}
        <div className="max-[639px]:min-w-0">
          <h2 className="footer-label text-[var(--gold-hi)] tracking-[3px] font-semibold uppercase text-[13px] mb-[12px]">Hours</h2>
          <p className="leading-[1.8] text-[#EFE2CE]"><Txt k="footer.hours">{"OPEN DAILY\n11AM–10PM"}</Txt></p>
          <HolidayHours />
        </div>

        {/* Mailing List */}
        <div className="footer-mailing-list min-w-[260px] flex-1 max-w-[340px] max-[639px]:col-span-2 max-[639px]:min-w-0 max-[639px]:max-w-none scissor-cut p-[20px] max-[639px]:p-3 mt-[-20px] max-[639px]:mt-0 rounded-[10px]">
          <h2 className="footer-label text-[var(--gold-hi)] tracking-[3px] font-semibold uppercase text-[13px] mb-[12px]">Mailing List</h2>
          {submitted ? (
            <p role="status" className="text-[#EFE2CE] text-[15px] mt-2 font-script-alt text-[22px]">Thanks for subscribing!</p>
          ) : (
            <form onSubmit={handleSubscribe} noValidate onInput={(event) => { validation.clear(event); if (status === 'success') setStatus('idle'); }} className="mobile-form footer-mailing-fields flex flex-col gap-3 max-[639px]:flex-row max-[639px]:gap-2">
              <label className="sr-only footer-email-label" htmlFor="footer-email">Your email</label>
              <input
                {...validation.field('footer-email')}
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                autoComplete="email"
                inputMode="email"
                aria-label="Your email"
                className="w-full py-[12px] px-[14px] max-[639px]:h-12 max-[639px]:py-0 bg-[rgba(255,255,255,0.03)] border-2 border-[var(--berry)] text-[var(--cream)] placeholder-[rgba(242,225,194,0.5)] text-[15px] focus:outline-none focus:border-[var(--gold-hi)] transition-colors rounded-sm"
                style={{ fontFamily: 'var(--font-sans)' }}
              />
              {validation.error('footer-email')}
              <button
                type="submit"
                aria-busy={status === 'sending'}
                aria-disabled={status === 'sending' || status === 'success' || undefined}
                className="interaction-primary clickable w-full py-[12px] px-[14px] max-[639px]:h-12 max-[639px]:py-0 bg-[var(--berry)] text-[var(--cream-hi)] text-[14px] tracking-[2px] uppercase font-semibold mech-btn hover:bg-[var(--berry-deep)] transition-colors rounded-sm"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                <span aria-hidden={status === 'sending' || undefined} role={status === 'success' ? 'status' : undefined} className={status === 'sending' ? 'opacity-0' : ''}>{validation.mobile && status === 'success' ? `✓ ${MOBILE_FORM_SUCCESS}` : 'Subscribe'}</span>
                {status === 'sending' && <span role="status" aria-label="Sending" className="interaction-spinner absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />}
              </button>
              {status === 'error' && (validation.mobile
                ? <p role="alert" className="mobile-field-error">{MOBILE_FORM_FAILURE}</p>
                : <p role="alert" className="footer-subscribe-error text-[14px] leading-[1.45] text-[var(--pink)]">{MOBILE_FORM_FAILURE}</p>)}
            </form>
          )}

          {/* The Instagram icon now sits in front of the handle in the Contact column. */}
        </div>
      </div>
      <p className="footer-legal mt-[34px] max-[639px]:mt-6 text-[13px] tracking-[0.04em] text-[#EFE2CE]">
        <a className="footer-text-link" href="/accessibility">Accessibility</a>
      </p>
    </footer>
  );
}
