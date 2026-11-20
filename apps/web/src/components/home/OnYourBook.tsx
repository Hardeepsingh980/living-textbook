// On your own book: the phone's camera over the printed page, the lesson locked on the paper. The pictures are the
// real recordings of the app (PhotoStack plays one at a time and moves on by itself).
import { PhotoStack } from './PhotoStack';

export function OnYourBook() {
  return (
    <section className="hm-section hm-book" id="on-your-book" aria-labelledby="hm-book-title">
      <div className="hm-book-words">
        <header className="hm-head reveal">
          <span className="postit hm-kicker">On your own book</span>
          <h2 id="hm-book-title">Hold your phone over the printed page<span className="marker-dot">.</span></h2>
          <p className="hm-head-line">The camera finds the page, and the lesson sits on the paper. Move the phone and it stays there, on any table.</p>
        </header>
        <ol className="hm-book-steps">
          <li><b>1</b> Open the camera here.</li>
          <li><b>2</b> Hold it over any page of your book.</li>
          <li><b>3</b> Watch, listen, and ask.</li>
        </ol>
      </div>
      <PhotoStack />
    </section>
  );
}
