# Final submission, AI Builder Cup 2026

| Field | What to submit |
| --- | --- |
| Pitch deck | `booth/print/Living-Textbook-final-pitch.pptx` and the same as `.pdf` (on the organiser's template; build: `node booth/src/deck/render.mjs && python3 booth/src/deck/assemble.py && node booth/src/deck/pdf.mjs`) |
| Video demonstration | https://drive.google.com/drive/folders/11KKeFsG7Gus8JYLqltRz_mbrdihxLl-Y?usp=sharing (3 min 35 s; file: booth/video/made/living-textbook-demo.mp4). Also on slide 13 of the deck. |
| Deployed prototype | https://living-book-945707801757.asia-south1.run.app |
| GitHub repository | https://github.com/Hardeepsingh980/living-textbook (push the latest commits first) |
| Brief description | Below. |

## Brief description

Living Textbook makes any page of any printed book come alive. Point a phone at a page: the printed drawing starts to move on the paper (AR in the browser, no app), a voice tutor explains it and stops for your questions, and sliders turn the idea into an interactive simulation. Nothing is made in advance: AI makes every lesson from the page in seconds, and a second model checks every number against the page before it is shown. A library of 121 school books (19,798 pages, 16,076 figures) can be searched in English, Hindi or Hindi typed in English letters; 54 diagrams stand on the desk as 3D models; story pages become films you can steer; and every lesson has modes for colour blindness, dyslexia, low vision and hearing. In our evaluation every key number on 10 test pages was read right (27 of 27), all 234 planted mistakes were caught, and no photo was ever matched to a wrong page (283 test photos).

**Gemini (Vertex AI):** Gemini 3.1 Flash-Lite reads a page and draws the first moving scene in about 7 seconds; Gemini 4 Hydrogen builds the richer scene and the quiz; Gemini 3.6 and 3.8 Flash read every printed number and check the lesson; Gemini 3.8 TTS voices it; Gemini 3.8 Live is the voice tutor you can interrupt; Gemini Embedding 2 and the Decisions API recognise a photographed page among 19,425 pages; Gemini 4 Argon, Nano Banana 2.1 and Omni plan, draw and film the story films. 18 jobs in all, each on the model that measured best, each with a fallback.

**Cloud Run:** one gen2 service in asia-south1 serves the web app and runs everything on the server: the lesson pipeline, page recognition, search, the story engine, the Gemini Live proxy for the tutor, and a REST API with an SDK for other learning apps. Long jobs run through Cloud Tasks.

**Firestore:** stores every lesson (and the stored lesson of each library page, so the next reader opens it at once), story films, jobs, the page index that gives every reader the same film, reading progress, daily limits, and developer keys and usage.

**Firebase:** Firebase Authentication gives Google sign-in to students, teachers and developers, and the server checks each sign-in token with the Firebase Admin SDK; Firebase Analytics shows how the app is used.

## Short description (for the form, 922 of 1,024 characters)

```text
Living Textbook makes any page of any printed book come alive. Point a phone at a page: its drawing moves on the paper (AR in the browser, no app), a voice tutor explains it and answers questions, and sliders make it an interactive simulation. AI makes every lesson in seconds; a second model checks every number against the page (27/27 right, 234/234 planted mistakes caught). Includes a 121-book library searchable in English and Hindi, 3D models, story films and modes for every learner.

Google services:
- Gemini on Vertex AI: Flash-Lite, Gemini 4 Hydrogen and Flash read, build and check lessons; Live is the voice tutor; TTS voices; Embedding 2 + Decisions API recognise pages; Argon, Nano Banana, Omni make films.
- Cloud Run: one service runs the app, lesson pipeline, search, tutor proxy and REST API.
- Firestore: lessons, films, page index, progress, API keys.
- Firebase: Auth (Google sign-in) and Analytics.
```
