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

/** A few books from each class's NCERT shelf (titles as NCERT prints them), for the drawn shelf on the homepage.
 *  The full list, with every book and chapter, is on /books. */
export type ShelfBook = { subject: string; title: string };
export const SHELVES: Record<number, ShelfBook[]> = {
  1: [{ subject: 'Maths', title: 'Joyful Mathematics' }, { subject: 'English', title: 'Mridang' }, { subject: 'Hindi', title: 'Sarangi' }],
  2: [{ subject: 'Maths', title: 'Joyful Mathematics' }, { subject: 'English', title: 'Mridang' }, { subject: 'Hindi', title: 'Sarangi' }],
  3: [{ subject: 'Maths', title: 'Maths Mela' }, { subject: 'World Around Us', title: 'Our Wondrous World' }, { subject: 'English', title: 'Santoor' }, { subject: 'Hindi', title: 'Veena' }],
  4: [{ subject: 'Maths', title: 'Maths Mela' }, { subject: 'EVS', title: 'Looking Around' }, { subject: 'World Around Us', title: 'Our Wondrous World' }, { subject: 'English', title: 'Santoor' }, { subject: 'Hindi', title: 'Veena' }],
  5: [{ subject: 'Maths', title: 'Maths Mela' }, { subject: 'EVS', title: 'Looking Around' }, { subject: 'World Around Us', title: 'Our Wondrous World' }, { subject: 'English', title: 'Santoor' }, { subject: 'Hindi', title: 'Rimjhim' }],
  6: [{ subject: 'Science', title: 'Curiosity' }, { subject: 'Maths', title: 'Ganita Prakash' }, { subject: 'Social Science', title: 'Exploring Society' }, { subject: 'English', title: 'Poorvi' }, { subject: 'Hindi', title: 'Malhar' }],
  7: [{ subject: 'Science', title: 'Curiosity' }, { subject: 'Maths', title: 'Ganita Prakash' }, { subject: 'Social Science', title: 'Exploring Society' }, { subject: 'English', title: 'Poorvi' }, { subject: 'Hindi', title: 'Malhar' }],
  8: [{ subject: 'Science', title: 'Curiosity' }, { subject: 'Maths', title: 'Ganita Prakash' }, { subject: 'Social Science', title: 'Exploring Society' }, { subject: 'English', title: 'Honeydew' }, { subject: 'Hindi', title: 'Vasant' }, { subject: 'Geography', title: 'Resources and Development' }],
  9: [{ subject: 'Science', title: 'Exploration' }, { subject: 'Maths', title: 'Ganita Manjari' }, { subject: 'Social Science', title: 'Understanding Society' }, { subject: 'English', title: 'Kaveri' }, { subject: 'Hindi', title: 'Ganga' }],
  10: [{ subject: 'Science', title: 'Science' }, { subject: 'Maths', title: 'Mathematics' }, { subject: 'Geography', title: 'Contemporary India' }, { subject: 'Politics', title: 'Democratic Politics' }, { subject: 'English', title: 'First Flight' }, { subject: 'Hindi', title: 'Kshitij' }],
  11: [{ subject: 'Physics', title: 'Physics' }, { subject: 'Chemistry', title: 'Chemistry' }, { subject: 'Biology', title: 'Biology' }, { subject: 'Maths', title: 'Mathematics' }, { subject: 'English', title: 'Hornbill' }, { subject: 'Hindi', title: 'Aroh' }],
  12: [{ subject: 'Physics', title: 'Physics' }, { subject: 'Chemistry', title: 'Chemistry' }, { subject: 'Biology', title: 'Biology' }, { subject: 'Maths', title: 'Mathematics' }, { subject: 'English', title: 'Flamingo' }, { subject: 'History', title: 'Themes in Indian History' }],
};
/** How many NCERT books each class has in the library (from the NCERT list we take in). */
export const SHELF_COUNT: Record<number, number> = { 1: 3, 2: 3, 3: 4, 4: 5, 5: 8, 6: 5, 7: 7, 8: 18, 9: 7, 10: 13, 11: 21, 12: 24 };

/** What the search box types by itself: English, Hinglish and a question, the way students really search. */
export const SEARCH_EXAMPLES = ['hawa ka diagram', 'distance-time graph', 'why does a pendulum swing', 'series circuit', 'prakash ka paravartan', 'parts of a flower'];
