// What the homepage shows before the server answers. /api/showcase replaces it when it arrives, so nothing on the page
// waits for it and nothing moves when it lands.

export type StoryItem = { id: string; title: string; book?: string; poster?: string; score?: number };
export type Showcase = { stories: StoryItem[]; lessons?: number };

export const FALLBACK: Showcase = {
  stories: [
    { id: '1c80f669-d6ff-470f-8a9d-8843b57ad02c', title: 'The Ashes That Made Trees Bloom', book: 'Honeycomb' },
    { id: '1bdf54fc-5f20-4ff2-b24f-d481675c0a60', title: 'The Tiger, the Brahman, and the Jackal', book: 'Indian Fairy Tales' },
    { id: '9c405f17-094a-41cc-96e0-81c4468afc39', title: 'Stag by the Side of a Pond', book: 'Honeycomb' },
    { id: '2d34f1b6-6f43-4ffc-b6e6-8ac88c836a04', title: 'Gopal and the Hilsa-fish', book: 'Honeycomb' },
    { id: 'f19b0659-9163-4f1a-b4eb-5bd5331fb03f', title: 'Three Questions', book: 'Honeycomb' },
  ].map((s) => ({ ...s, poster: `/api/files/${s.id}/kf-s1.png` })),
};

/** Library pages whose lesson is ready, until the server says (GET /api/showcase `lessons`, counted from the store):
 *  4,592 were counted on 2026-11-19, when the library's lessons were made ahead of time. */
export const LESSONS_READY_FALLBACK = 4592;

/** How many desk models there are: one build file each (counted at build time, without loading any). */
export const MODEL_COUNT = Object.keys(import.meta.glob(['../../desk/models/*.ts', '!../../desk/models/*.meta.ts'])).length;
