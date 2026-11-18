// What the homepage shows before the server answers. The samples are saved lessons and story films on the live
// site; /api/showcase replaces this list when it arrives, so nothing on the page waits for it and nothing moves
// when it lands.

export type Sample = { id: string; title: string; slider?: string };
export type GalleryItem = { id: string; title: string; subject?: string; pageImageUrl?: string; verification?: string; moving?: number };
export type StoryItem = { id: string; title: string; book?: string; poster?: string; score?: number };
export type Showcase = { hero: Sample; explore: Sample; ask: Sample; gallery: GalleryItem[]; stories: StoryItem[] };

const PENDULUM = '9aee2e9b-606b-4086-bb15-1f872b687149';
const SERIES = '26361c93-7794-401c-99a7-9c4c6c9d30c9';
const OHM = '376abcca-c784-459a-96d6-549b598a7314';
const GRAPH = '82071d9a-f9c4-449a-9ac4-0dc0e98f9db3';
const TRIANGLES = 'd9f920c7-a321-43dd-9410-57ae8c618b15';

export const FALLBACK: Showcase = {
  hero: { id: PENDULUM, title: 'Motion and Time', slider: 'L' },
  explore: { id: SERIES, title: 'Resistors in Series', slider: 'V' },
  ask: { id: PENDULUM, title: 'Motion and Time' },
  gallery: [
    { id: PENDULUM, title: 'Motion and Time' },
    { id: SERIES, title: 'Resistors in Series' },
    { id: OHM, title: "Ohm's Law" },
    { id: GRAPH, title: 'Distance-time graph of the bus' },
    { id: TRIANGLES, title: 'Triangles' },
  ],
  stories: [
    { id: '1c80f669-d6ff-470f-8a9d-8843b57ad02c', title: 'The Ashes That Made Trees Bloom', book: 'Honeycomb' },
    { id: '1bdf54fc-5f20-4ff2-b24f-d481675c0a60', title: 'The Tiger, the Brahman, and the Jackal', book: 'Indian Fairy Tales' },
    { id: '9c405f17-094a-41cc-96e0-81c4468afc39', title: 'Stag by the Side of a Pond', book: 'Honeycomb' },
    { id: '2d34f1b6-6f43-4ffc-b6e6-8ac88c836a04', title: 'Gopal and the Hilsa-fish', book: 'Honeycomb' },
    { id: 'f19b0659-9163-4f1a-b4eb-5bd5331fb03f', title: 'Three Questions', book: 'Honeycomb' },
  ].map((s) => ({ ...s, poster: `/api/files/${s.id}/kf-s1.png` })),
};

/** Short names for the sample pages, so the page picker fits on a phone. */
export const SHORT_TITLE: Record<string, string> = {
  [PENDULUM]: 'Pendulum',
  [SERIES]: 'Series circuit',
  [OHM]: "Ohm's law",
  [GRAPH]: 'Distance-time graph',
  [TRIANGLES]: 'Similar triangles',
};

/** The lesson whose checks the trust section shows: its numbers were compared with the page's worked example. */
export const CHECKED_LESSON = { id: SERIES, title: 'Resistors in Series' };

export type Audience = 'student' | 'teacher';
