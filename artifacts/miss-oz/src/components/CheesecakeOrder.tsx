import { useEffect, useRef, useState } from 'react';
import { sendToSheet } from '../lib/sheetSync';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useMobileForm, MOBILE_FORM_SUCCESS, MOBILE_FORM_FAILURE } from '../hooks/useMobileForm';

type OrderStatus = 'idle' | 'sending' | 'sent' | 'error';

// Pickup follows the shop's weekly schedule, on Portland time:
// orders Monday 11:00 AM to Friday 8:00 PM, made the following Monday, picked up that Wednesday by noon.
// Orders placed outside that window (Friday night to Monday morning) join the next week's batch.
export function getPickupWednesday(now: Date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(now).map((p) => [p.type, p.value]),
  );
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  const inWindow = (day === 1 && minutes >= 11 * 60) || (day >= 2 && day <= 4) || (day === 5 && minutes < 20 * 60);
  const daysToNextMonday = (8 - day) % 7 || 7;
  const daysToOpening = day === 1 ? 0 : daysToNextMonday;
  const daysToMaking = inWindow ? daysToNextMonday : daysToOpening + 7;
  const pickup = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) + daysToMaking + 2));
  return pickup.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export default function CheesecakeOrder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const validation = useMobileForm();
  const [status, setStatus] = useState<OrderStatus>('idle');
  const [showSuccessCheck, setShowSuccessCheck] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const followingWednesday = getPickupWednesday();

  useEffect(() => {
    if (!open) return;
    setStatus('idle');
    setShowSuccessCheck(false);
    validation.reset();
    // Keyboard users start inside the form, stay inside it, and return to the button that opened it.
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea')];
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === panelRef.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first?.focus(); }
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', closeOnEscape);
      opener?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending' || (validation.mobile && status === 'sent')) return;
    if (!validation.validate(e.currentTarget)) return;
    setStatus('sending');
    const form = e.currentTarget;
    const values = new FormData(form);
    const message = [
      'Whole Basque Cheesecake pre-order',
      `Cake size: ${values.get('cakeSize')}`,
      `Quantity: ${values.get('quantity')}`,
      `Pickup date: ${values.get('pickupDate')}`,
      `Order notes: ${values.get('notes') || 'None'}`,
    ].join('\n');
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    const saving = sendToSheet({
      type: 'cake',
      name: String(values.get('name') ?? ''),
      email: String(values.get('email') ?? ''),
      phone: String(values.get('phone') ?? ''),
      detail: `${values.get('cakeSize')}, qty ${values.get('quantity')}, pickup ${values.get('pickupDate')}`,
      note: String(values.get('notes') || ''),
    });
    try {
      // saved to the Sheet = the order is in; the email is a bonus (stops re-sends and duplicates)
      const sheetSaved = await saving;
      const response = await fetch(`${base}/api/inquire`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.get('name'),
          email: values.get('email'),
          phone: values.get('phone'),
          type: 'general',
          orderType: 'cake',
          message,
        }),
      }).catch(() => null);
      let emailOk = !!response && response.ok;
      if (emailOk && validation.mobile) {
        const result = await response!.json().catch(() => ({}));
        emailOk = result.ok === true && !result.note;
      }
      if (!sheetSaved && !emailOk) throw new Error('Order request failed');
      form.reset();
      setStatus('sent');
      setShowSuccessCheck(true);
      window.setTimeout(() => setShowSuccessCheck(false), 2000);
    } catch {
      setStatus('error');
    }
  }

  if (!open) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="whole-cake-order-title"
        className="cake-order-dialog fixed inset-0 z-[2000] flex items-start justify-center overflow-y-auto p-[14px] sm:p-[28px]"
        style={{ background: 'rgba(28,13,12,0.72)', backdropFilter: 'blur(5px)' }}
        onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          ref={panelRef}
          tabIndex={-1}
          className="outline-none relative my-auto w-full max-w-[720px] rounded-[12px] p-[clamp(18px,3vw,34px)]"
          style={{ background: 'var(--cream-hi)', boxShadow: '0 20px 70px rgba(0,0,0,0.4)', border: '2px solid var(--gold)' }}
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.2 }}
        >
          <button type="button" aria-label="Close whole cheesecake order form" onClick={onClose} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-[22px] text-[var(--berry-deep)] hover:bg-[rgba(94,23,53,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--berry)]">×</button>
          <div className="pr-10">
            <div className="text-[var(--marionberry)]" style={{ fontFamily: 'var(--font-script)', fontSize: 'clamp(25px,3vw,34px)', lineHeight: 1.1 }}>Whole Basque Cheesecake</div>
            <h2 id="whole-cake-order-title" className="mt-1 text-[#3B1E2B]" style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(20px,2.4vw,28px)' }}>Place a Pre-Order</h2>
          </div>
          <div className="mt-5 grid gap-5 text-[#6E5A54] leading-relaxed" style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(12px,1vw,14px)' }}>
            <div className="rounded-[9px] p-[clamp(14px,2vw,22px)]" style={{ background: 'rgba(94,23,53,0.05)', border: '1px dashed rgba(94,23,53,0.25)' }}>
              <div className="text-[var(--marionberry)]" style={{ fontFamily: 'var(--font-script)', fontSize: 'clamp(22px,2.4vw,29px)', lineHeight: 1.1 }}>How to Order</div>
              <ol className="mt-3 list-decimal space-y-2 pl-5">
                <li>Choose your cake size and quantity.</li>
                <li>Enter your contact details and any order notes.</li>
                <li>Submit your request and we’ll follow up to confirm it.</li>
              </ol>
            </div>
            <div className="rounded-[9px] p-[clamp(14px,2vw,22px)]" style={{ background: 'rgba(94,23,53,0.05)', border: '1px dashed rgba(94,23,53,0.25)' }}>
              <div className="font-bold text-[#3B1E2B]">Weekly Schedule</div>
              <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3">
                <div><strong>Orders open:</strong> Monday 11:00 AM–Friday 8:00 PM</div>
                <div><strong>Production:</strong> The following Monday</div>
                <div><strong>Cooling &amp; aging:</strong> Monday–Tuesday</div>
                <div><strong>Pickup:</strong> Following Wednesday by noon</div>
              </div>
              <p className="mt-3"><strong>Important:</strong> Your pickup is the following Wednesday, not the Wednesday of the same week.</p>
            </div>
            <form onSubmit={handleSubmit} noValidate={validation.mobile} onInput={(event) => { validation.clear(event); if (validation.mobile && status === 'sent') setStatus('idle'); }} className="mobile-form rounded-[9px] p-[clamp(14px,2vw,22px)]" style={{ background: 'rgba(227,180,76,0.12)', border: '1px solid rgba(94,23,53,0.18)' }}>
              <div className="font-bold text-[#3B1E2B]" style={{ fontFamily: 'var(--font-sans)', fontSize: 'clamp(18px,2vw,23px)' }}>Your Order Details</div>
              <div className="mt-4 grid gap-3 text-[#3B1E2B]" style={{ fontFamily: 'var(--font-sans)', fontSize: '12px' }}>
                <label htmlFor="cake-size">Cake size
                  <select {...validation.field('cake-size')} name="cakeSize" required className="mt-1 w-full rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.9)', border: '1px solid rgba(94,23,53,0.22)' }}>
                    <option value="">Choose a size</option><option>6-inch</option><option>8-inch</option><option>10-inch</option>
                  </select>
                  {validation.error('cake-size')}
                </label>
                <label htmlFor="cake-quantity">Quantity<input {...validation.field('cake-quantity')} name="quantity" type="number" inputMode="numeric" min="1" defaultValue="1" required className="mt-1 w-full rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.9)', border: '1px solid rgba(94,23,53,0.22)' }} />{validation.error('cake-quantity')}</label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label htmlFor="cake-name">Customer name<input {...validation.field('cake-name')} name="name" autoComplete="name" required className="mt-1 w-full rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.9)', border: '1px solid rgba(94,23,53,0.22)' }} />{validation.error('cake-name')}</label>
                  <label htmlFor="cake-phone">Phone number<input {...validation.field('cake-phone')} name="phone" type="tel" autoComplete="tel" inputMode="tel" required className="mt-1 w-full rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.9)', border: '1px solid rgba(94,23,53,0.22)' }} />{validation.error('cake-phone')}</label>
                </div>
                <label htmlFor="cake-email">Email address<input {...validation.field('cake-email')} name="email" type="email" autoComplete="email" inputMode="email" required className="mt-1 w-full rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.9)', border: '1px solid rgba(94,23,53,0.22)' }} />{validation.error('cake-email')}</label>
                <label htmlFor="cake-pickup">Pickup date<input id="cake-pickup" name="pickupDate" value={`${followingWednesday} by noon`} readOnly className="mt-1 w-full rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.6)', border: '1px solid rgba(94,23,53,0.22)' }} /></label>
                <label htmlFor="cake-notes">Order notes<textarea {...validation.field('cake-notes')} name="notes" rows={3} className="mt-1 w-full resize-y rounded-[6px] px-3 py-2.5" style={{ background: 'rgba(251,244,230,0.9)', border: '1px solid rgba(94,23,53,0.22)' }} />{validation.error('cake-notes')}</label>
              </div>
              <div className="mt-4 rounded-[7px] px-3 py-3 text-[#5B4540]" style={{ background: 'rgba(251,244,230,0.62)', border: '1px dashed rgba(94,23,53,0.24)', fontFamily: 'var(--font-sans)', fontSize: '12px' }}>
                <div className="font-bold text-[#3B1E2B]">Payment</div>
                <p className="mt-1">Payment in full will be required when placing your order because each cake is prepared specifically for you.</p>
                <p className="mt-1 font-bold text-[var(--berry-deep)]">Your order is confirmed only after payment has been completed.</p>
              </div>
              <button type="submit" disabled={!validation.mobile && status === 'sending'} aria-disabled={validation.mobile && (status === 'sending' || status === 'sent') || undefined} aria-busy={status === 'sending'} className="interaction-primary relative mt-4 w-full rounded-full bg-[var(--berry-deep)] px-5 py-3 font-bold uppercase tracking-[1.5px] text-[var(--cream-hi)] disabled:opacity-60" style={{ fontFamily: 'var(--font-sans)', fontSize: '12px' }}>
                <span aria-hidden={status === 'sending' || undefined} role={validation.mobile && status === 'sent' ? 'status' : undefined} className={`transition-opacity duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${status === 'sending' ? 'opacity-0' : 'opacity-100'}`}>{validation.mobile ? status === 'sent' ? `✓ ${MOBILE_FORM_SUCCESS}` : 'Submit pre-order' : 'Submit Pre-Order'}</span>
                {status === 'sending' && <span role="status" aria-label="Sending" className="interaction-spinner absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />}
              </button>
              {status === 'sent' && !validation.mobile && <p className="mt-3 text-center text-[#3B1E2B]"><AnimatePresence>{showSuccessCheck && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="mr-1 inline-block">✓</motion.span>}</AnimatePresence>Thank you. Your pre-order request has been sent.</p>}
              {status === 'error' && <p role="alert" className="mt-3 text-center text-[var(--berry-deep)]">{validation.mobile ? MOBILE_FORM_FAILURE : 'We couldn’t send your request. Please try again.'}</p>}
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}