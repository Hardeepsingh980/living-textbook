// The story pages of the demo book are pages of real books, not pages we drew: each one is a page of a story that
// already has its film in the app. Scanning the printed page plays that film on the page.
//   node booth/src/book/stories.mjs      fetch the page pictures from the live site into booth/book/stories/ (kept out of git)
// The picture we print is the very one the app knows (the story's own stored page), so the match is as close as it gets.
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
export const LIVE = process.env.LIVE_URL || 'https://living-book-945707801757.asia-south1.run.app';
export const storyDir = path.resolve(here, '../../book/stories');

/** n: the page number in the demo book. page: which page of the story (0 is the first). */
export const STORIES = [
  { n: 19, id: 'tiger-brahman-jackal', storyId: '1bdf54fc-5f20-4ff2-b24f-d481675c0a60', page: 0, title: 'The Tiger, the Brahman, and the Jackal', from: 'Indian Fairy Tales, by Joseph Jacobs, 1892', credit: 'Public domain' },
  { n: 20, id: 'ashes-trees-bloom', storyId: '1c80f669-d6ff-470f-8a9d-8843b57ad02c', page: 1, title: 'The Ashes That Made Trees Bloom', from: 'Honeycomb, English, class 7', credit: '© NCERT, shown with credit' },
  { n: 21, id: 'stag-pond', storyId: '9c405f17-094a-41cc-96e0-81c4468afc39', page: 1, title: 'Stag by the Side of a Pond', from: 'Honeycomb, English, class 7', credit: '© NCERT, shown with credit' },
  { n: 22, id: 'three-questions', storyId: 'f19b0659-9163-4f1a-b4eb-5bd5331fb03f', page: 0, title: 'Three Questions', from: 'a story by Leo Tolstoy, in Honeycomb, English, class 7', credit: '© NCERT, shown with credit' },
];
export const storyImage = (s) => path.join(storyDir, `${s.id}.jpg`);

if (process.argv[1] === new URL(import.meta.url).pathname) {
  fs.mkdirSync(storyDir, { recursive: true });
  for (const s of STORIES) {
    const r = await fetch(`${LIVE}/api/files/${s.storyId}/page-${s.page}.jpg`);
    if (!r.ok) { console.log(`FAIL ${s.id}: ${r.status}`); continue; }
    fs.writeFileSync(storyImage(s), Buffer.from(await r.arrayBuffer()));
    console.log(`${s.n} ${s.title}: ${path.relative(process.cwd(), storyImage(s))}`);
  }
}
