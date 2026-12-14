import Marquee from '../components/Marquee';
import MenuSection from '../components/MenuSection';
import FlavorStation from '../components/FlavorStation';
import Guestbook from '../components/Guestbook';
import { SeasonGarland } from '../components/SeasonDecor';

export default function Home() {
  return (
    <>
      <Marquee />
      <SeasonGarland className="season-garland-block" />
      <MenuSection />
      <FlavorStation />
      <Guestbook id={undefined} />
    </>
  );
}