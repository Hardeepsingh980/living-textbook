# Legal and trust: current state, gaps and questions

This folder holds the legal work for the public launch of Living Textbook for school students in India, classes 1 to 12.

- `ncert-permission-request.md`: the letter that asks NCERT for permission to show its textbook pages in the reader.
- The public pages `/privacy`, `/terms` and `/parents`. Their text is in `apps/web/src/content/legal.ts`. The text describes what the code does on 18 November 2026. If you change what the app collects, change that file in the same commit.

The public pages do not claim compliance with the law. They say what the app does today, including the gaps below. Each `[PLACEHOLDER]` in them needs a fact from the company: the legal entity name, the registered address, the contact email, the grievance officer, the storage region and the retention periods.

## Which law applies

The Digital Personal Data Protection Act, 2023 (DPDP Act) and the DPDP Rules apply to the app. They treat anyone under 18 as a child. For a child, a service must get verifiable consent from a parent before it handles the child's personal data. A service must not track a child, monitor a child's behaviour, or show a child targeted advertising. Living Textbook is made for children, so these duties apply to almost every reader.

## Gaps in the product

We found these gaps when we read the code. Each item names the code that it comes from.

1. No age question and no parental consent. Anyone can scan pages without an account (`apps/server/src/index.ts`, `POST /api/experiences`). Sign-in is Google only, with no age check and no consent step from a parent (`apps/web/src/lib/firebase.ts`).
2. Analytics run for children. When `FIREBASE_MEASUREMENT_ID` is set, Firebase Analytics loads for every reader and receives every learning event (`apps/web/src/lib/firebase.ts`, `apps/web/src/lib/progress.ts`). This can count as tracking a child.
3. Learning events are recorded for everyone, including readers who are not signed in. Each event keeps the anonymous device id, the browser description (user agent), and for questions and quiz answers the words of the question (`apps/server/src/progress.ts`, `bq.ts`). The progress page sends a summary to an AI model to write suggestions. A lawyer must say whether this is "behavioural monitoring" of a child.
4. The words of spoken questions are kept. The voice is not stored, but the app saves the transcript of each question that the reader asks the tutor, up to 300 characters, in BigQuery (`apps/web/src/views/ExperienceView.tsx`, `noteQuestion`). A child can say personal things in a question.
5. The microphone turns on by itself when a lesson starts, once the browser has the permission (`ExperienceView.tsx`). There is no notice on the screen that explains this before the first permission request.
6. Voice data leaves India. The Gemini Live tutor runs in `us-central1` (`apps/server/src/config.ts`, `liveLocation`). Other Gemini calls use the `global` location. The region of Firestore and of the Cloud Storage bucket is not in the code.
7. No self-serve deletion of the account or the learning record. The Library can delete a lesson, a job or a story. No button deletes the user document, the progress documents (`users/{uid}/lessons`), the BigQuery events, or the quota counts. `DELETE /api/library` exists on the server but no screen calls it, and it deletes only lessons.
8. Some deletes are partial. Deleting a story only renames its owner (`DELETE /api/stories/:id` sets `owner` to `deleted-...`): the film, its page index entry and its files stay, and other readers can still open it. Deleting a short video or a chapter film removes the job and the uploaded file, but not the video file (`reels.ts` saves `short.mp4` with the lesson, `chapters.ts` saves under `chapter-{id}/`). Deleting a lesson does not remove the reader's progress document for it.
9. Shared by link, with no access control. Anyone with a lesson link can read the lesson and the page photo (`GET /api/experiences/:id`, `GET /api/files/:id/:name`). Story films are public by id and shared across readers who scan the same page (`story/pages.ts`). A page photo can show a child's hand, face or name.
10. No retention periods. Nothing in the code expires lessons, photos, events, user documents or daily quota documents.
11. No named grievance officer and no contact address in the app. There is no in-app way to report a mistake or a safety problem.
12. No human review of AI output. Lessons and films pass automatic checks only (`pipeline.ts` verification, `story/review.ts`). The tutor's safety depends on its instructions (`live.ts`).
13. The voice socket `/api/live` needs no sign-in and has no rate limit in `index.ts`. This is a cost and abuse risk more than a privacy one.
14. Partner apps (embed and REST API) can send an `external_user_id` and `metadata` for a student (`devapi.ts`). We have no data processing agreement with partners, and the partner terms do not say who gets parental consent.
15. Request logs. The server logs AR metrics with a short user agent and story titles. We did not check what Cloud Run and Cloud Logging keep, or for how long.

## Questions for a lawyer

1. Can readers under 18 use the app without an account while we build consent? If not, what is the least that we must add before launch (for example an age gate and a parent's email confirmation)?
2. What counts as "verifiable" parental consent under the DPDP Rules for a free app with Google sign-in? Is a Google Family Link account enough for children under 13? What about children aged 13 to 17?
3. Is the learning-event record (lessons opened, time spent, quiz answers, AI suggestions on the progress page) "tracking or behavioural monitoring" of a child? Does an exemption apply to an educational service, and on what conditions?
4. Must we turn off Firebase Analytics for all readers, or only for readers who are or may be children?
5. Can we keep the text of a child's questions to the tutor? If yes, for how long, and with what notice?
6. Is the processing of voice in the United States (Gemini Live in us-central1) allowed under the DPDP Act and any list of restricted countries? Do we need a notice or a consent for it?
7. What retention periods should we set for page photos, lessons, learning events, accounts and daily counts?
8. Who must we appoint and name: a grievance officer, a contact for the Data Protection Board, a Data Protection Officer if we become a Significant Data Fiduciary?
9. When a partner app embeds Living Textbook, are we a Data Fiduciary or a Data Processor? What must the partner agreement say about parental consent and deletion?
10. A shared story film is made from one reader's photos and shown to other readers. Does that need a specific consent or a licence in the terms of use?
11. Copyright: is it lawful for a student to photograph a page of a commercial book (RD Sharma, HC Verma and others) and get our lesson about it? We store the photo. Must we delete page photos of commercial books after the lesson is made?
12. Copyright: the library catalogue lists titles and chapter names of commercial books, with no pages. Is that safe? Must we avoid the publishers' trade marks on the shelves?
13. Is the liability clause in the terms of use enforceable in India, and against a minor? Which courts should we name?
14. Do the IT Act, 2000 and the IT (Intermediary Guidelines) Rules, 2021 apply to us, for example for a grievance mechanism or for content that readers upload?
