/** Accessibility statement. Plain and honest: what works, what is not ours to fix, and how to reach a person. */
const sans = { fontFamily: 'var(--font-sans)' } as const;

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-[44px]">
      <h2 className="text-[var(--berry-deep)]" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px,2.6vw,32px)', lineHeight: 1.1, overflowWrap: 'normal', wordBreak: 'normal' }}>
        {title}
      </h2>
      <div className="mt-[14px] text-[var(--cocoa)] text-[16px] md:text-[17px] leading-[1.6]" style={sans}>
        {children}
      </div>
    </section>
  );
}

export default function Accessibility() {
  return (
    <article className="accessibility-page parlour-paper relative bg-[var(--cream)] px-0 md:px-[6vw] py-[56px] md:py-[110px]">
      {/* The heading is sized to the column (12cqw), so "Accessibility" always fits on one line and never splits mid-word. */}
      <div className="max-w-[720px] mx-auto" style={{ containerType: 'inline-size' }}>
        <h1 className="text-[var(--berry-deep)]" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px,12cqw,72px)', lineHeight: 0.95, overflowWrap: 'normal', wordBreak: 'normal', whiteSpace: 'nowrap' }}>
          Accessibility
        </h1>
        <p className="mt-[22px] text-[var(--cocoa)] text-[17px] md:text-[19px] leading-[1.55]" style={sans}>
          We want everyone to be able to browse our flavors, order a cake and get in touch with us, whatever device or tools you use.
          We use the Web Content Accessibility Guidelines (WCAG) 2.1, level AA, as our guide.
        </p>

        <Block title="What we have done">
          <ul className="list-disc pl-[22px] space-y-[8px]">
            <li>Every part of the site can be used with a keyboard, including the order menu, the flavor photos and the cake order form.</li>
            <li>A &ldquo;Skip to content&rdquo; link appears when you press Tab.</li>
            <li>The &ldquo;Pause motion&rdquo; button in the corner of every page stops the slideshow, the snow, the lights and the videos. This device remembers your choice.</li>
            <li>Photos have text descriptions, and form errors are read out by screen readers.</li>
            <li>We check our text colors against the WCAG contrast levels.</li>
          </ul>
        </Block>

        <Block title="What we know is not perfect">
          <ul className="list-disc pl-[22px] space-y-[8px]">
            <li>Delivery orders and gift cards are handled on Grubhub, Uber Eats and Clover. Those sites are run by those companies, not by us.</li>
            <li>We have not tested every page with every screen reader yet.</li>
          </ul>
        </Block>

        <Block title="Tell us">
          <p>
            If anything on this site is hard to use, please tell us. We will help you directly and work on a fix.
            Email <a className="underline underline-offset-[3px] text-[var(--berry-deep)]" href="mailto:behappy@missozicecream.com">behappy@missozicecream.com</a>
            {' '}or call <a className="underline underline-offset-[3px] text-[var(--berry-deep)]" href="tel:+15032242021">(503) 224-2021</a>.
          </p>
        </Block>

        <p className="mt-[44px] text-[14px] tracking-[0.02em] text-[var(--cocoa)]" style={sans}>Last reviewed: December 2026.</p>
      </div>
    </article>
  );
}
