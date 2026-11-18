// Step one of the journey: three phones over three real books, as a small pile of photographs. Only the photo on
// top plays; when its clip ends the next one comes to the top. One clip decoding at a time is kind to a phone.
import { useState } from 'react';
import { Icon } from '../Icon';
import { LoopClip } from './Clips';
import { Finder } from './Doodles';
import { useMotionOK } from './motion';

const ROOM = [
  { src: '/home/ar-desk.mp4', poster: '/home/ar-desk.jpg', tag: 'Stays on the page', label: 'Hands hold a phone over the pendulum page. On the screen, the pendulum swings on the printed picture.' },
  { src: '/home/ar-kitchen.mp4', poster: '/home/ar-kitchen.jpg', tag: 'Numbers change live', label: 'A phone over the page about a series circuit. On the screen, dots move along the printed wires and the numbers change.' },
  { src: '/home/ar-class.mp4', poster: '/home/ar-class.jpg', tag: 'Any table works', label: 'A phone over the page with a distance-time graph. On the screen, a dot moves along the printed graph.' },
];

export function PhotoStack() {
  const [front, setFront] = useState(0);
  const [taken, setTaken] = useState(false);   // the reader chose a photo: the pile stops turning by itself
  const motionOK = useMotionOK();
  const next = () => setFront((f) => (f + 1) % ROOM.length);
  return (
    <div className="hm-stack">
      <div className="hm-stack-cards">
        {ROOM.map((c, i) => {
          const pos = (i - front + ROOM.length) % ROOM.length; // 0: on top; 1 and 2: peeking out behind it
          return (
            <figure key={c.src} className={`hm-photo pos-${pos}`} aria-hidden={pos !== 0}
              onClick={pos !== 0 ? () => { setTaken(true); setFront(i); } : undefined}>
              <span className="tape" aria-hidden="true" />
              <div className="hm-photo-pic">
                <LoopClip src={c.src} poster={c.poster} label={c.label} active={pos === 0} loop={taken || !motionOK} onEnded={() => { if (!taken) next(); }} />
                {pos === 0 && <Finder />}
              </div>
              <figcaption className="postit">{c.tag}</figcaption>
            </figure>
          );
        })}
      </div>
      <div className="hm-stack-nav">
        <button type="button" className="secondary small" onClick={() => { setTaken(true); next(); }}>Another desk <Icon name="next" size={18} /></button>
        <span className="muted" aria-live={taken ? 'polite' : 'off'}>Photo {front + 1} of {ROOM.length}</span>
      </div>
      <p className="fineprint muted">The phone screen shows a real recording of the app. Gemini and Veo made the hands and the room.</p>
    </div>
  );
}
