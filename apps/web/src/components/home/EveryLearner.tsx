// The homepage section "for every learner": it shows how a page looks to a colour-blind or a dyslexic student, and
// how Living Textbook changes it for them. The homepage mounts it as one self-contained <section>.
// Placeholder until the accessibility work lands.
export function EveryLearner() {
  return (
    <section className="every-learner" aria-labelledby="every-learner-title">
      <h2 id="every-learner-title" className="reveal">For every learner</h2>
    </section>
  );
}
