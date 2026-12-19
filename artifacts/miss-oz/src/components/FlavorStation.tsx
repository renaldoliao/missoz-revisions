import NewFlavor from './NewFlavor';
import FlavorVoting from './FlavorVoting';
import { useSiteText } from '../lib/siteText';

export default function FlavorStation() {
  // Millie can hide the voting section between rounds (dashboard: Website text, Flavor vote).
  const siteText = useSiteText();
  const showVote = !/^\s*hide/i.test(siteText('vote.visible', ''));
  return (
    <section
      id="new-flavor"
      className="relative overflow-hidden"
      style={{ background: 'var(--cream-hi)' }}
    >
      {/* Subtle top edge glow */}
      <div className="absolute inset-x-0 top-0 h-[1px]"
        style={{ background: 'linear-gradient(to right, transparent, rgba(115,32,62,0.18), transparent)' }}
        aria-hidden="true" />

      <div className="max-w-[1260px] mx-auto px-[var(--edge)] md:px-[6vw] py-0 md:py-[104px]">
        <div className={`grid grid-cols-1 ${showVote ? 'md:grid-cols-[1fr_360px]' : ''} gap-10 md:gap-[64px] items-stretch`}>
          <NewFlavor />
          {showVote && <FlavorVoting />}
        </div>
      </div>
    </section>
  );
}