import { setMotionPaused, useMotionPaused } from '../lib/motionPause';

/** Small pill in the bottom corner, inside the lit frame: stops or restarts all moving decoration. */
export default function MotionToggle() {
  const paused = useMotionPaused();
  return (
    <button
      type="button"
      className="motion-toggle"
      onClick={() => setMotionPaused(!paused)}
    >
      <span aria-hidden="true" className={paused ? 'motion-toggle-play' : 'motion-toggle-pause'} />
      <span className="motion-toggle-text">{paused ? 'Play motion' : 'Pause motion'}</span>
    </button>
  );
}
