"""Builds the final pitch deck on the organiser's template (their header, title style, cover and closing slide stay as
they are). The body of each slide is a panel drawn in our own look by booth/src/deck/render.mjs.

    node booth/src/deck/render.mjs && python3 booth/src/deck/assemble.py "<template.pptx>"
    -> booth/print/Living-Textbook-final-pitch.pptx
"""
import copy
import sys
from pathlib import Path

from pptx import Presentation
from pptx.util import Inches

ROOT = Path(__file__).resolve().parents[3]
PANELS = ROOT / 'booth/book/deck'
OUT = ROOT / 'booth/print/Living-Textbook-final-pitch.pptx'
TEMPLATE = Path(sys.argv[1] if len(sys.argv) > 1 else Path.home() / 'Downloads/Submission Template _ AI Builder Cup.pptx')

# template slide number -> (panel, title or None to keep theirs, picture description, speaker notes)
SLIDES = {
    3: ('brief', None, 'Living Textbook: point a phone at any page of any book and its printed drawing comes alive. AR on the real page, AI makes every lesson, interactive simulation of any theoretical topic. Pictures are frames from our phone recordings of the live app on paper.',
        'Open with the book in hand. Any printed page, any book: the phone sees it, Gemini reads it, and the drawing on the paper starts to move in seconds. Nothing is made in advance. A tutor explains it out loud and stops when you ask. Sliders let you change the numbers.'),
    4: ('opp', 'Opportunities', 'How Living Textbook is different, how it solves the problem, and its unique selling points, with a comparison to AR textbooks, AI tutors and video apps.',
        'Others need a publisher to prepare each page, or move the student away from the book into a chat or a video. We keep the book and make any page alive. Every number is checked against the page, so it can be trusted. And a lesson made once is shared, so the next reader opens it at once.'),
    5: ('features', None, 'Nine features with pictures from our phone recordings and the live site: AR lessons on the page, voice tutor, what-if sliders, a library of books, search in English and Hindi, interactive 3D models, story films, access for every learner, teachers and developers.',
        'Nine features, all live today. Point at the three that matter most for the judge in front of you.'),
    6: ('flow', None, 'Process flow: a photo of a page is matched against 19,425 page vectors. A known page opens its stored lesson at once. An unknown page gets a new lesson: read in 1.3 s, drawing moves at 6.7 s, voice at 8.0 s, checked at 11.2 s, then saved.',
        'Two paths. A page we know: found in about two seconds, its lesson opens at once. A page we have never seen: AI makes the lesson while you watch, and a second model checks it before it is saved for the next reader.'),
    7: ('wire', None, 'Five frames from our phone recordings of the live app: pointing at a page, the prism lesson alive on paper, dragging the slider, the 3D prism on a real table, and a story film asking the reader to choose.',
        'These are frames from our own recordings of the deployed app on a phone, on real paper. Not mock-ups.'),
    8: ('arch', None, 'Low-level architecture: the React client (MindAR tracking, PixiJS scene renderer, three.js and WebXR, Firebase Auth) talks over HTTPS, SSE and WSS to one Cloud Run service (Hono on Node 24) with its endpoints: lesson pipeline, book page match, story page match, search, the Gemini Live proxy, the /v1 REST API and Cloud Tasks jobs. It calls Gemini on Vertex AI and stores data in Firestore collections, Cloud Storage and BigQuery.',
        'Walk one request: a photo goes to POST /api/experiences, which streams events back over SSE while the pipeline reads, builds, voices and checks. A known page is found by POST /api/books/match through the page vectors. The tutor is a WebSocket to Gemini Live through our proxy.'),
    9: ('tech', None, 'Technologies: 18 AI jobs, each on the Gemini model that measured best, with the measurements, plus the Google Cloud and web technologies used.',
        'Every model choice is measured, not guessed. For example, Gemini 4 Hydrogen wrote 70 good quiz questions out of 72, against 65 for the next best. Every job has a fallback model.'),
    10: ('cost', None, 'Cost: about $0.07 for a new lesson, $0 for a page made before, under $0.001 to recognise a page.',
        'A new lesson costs about seven cents. Because lessons are stored and shared, a class of forty pays once for a page.'),
    11: ('snaps', None, 'Four frames from our phone recordings (the spectrum, the raindrop, the 3D prism on a desk, a story film) and four screenshots of the live site (the 3D library, search in Hindi, every learner, developers).',
        'Every picture is from the deployed prototype; the phone frames are from our own recordings.'),
    12: ('perf', None, 'Evaluation on 30 November 2026: 100% of numbers read right (27/27), 100% of worked answers, 100% of 234 planted mistakes caught, 100% of 34 stored lessons pass the page check, 0 wrong pages in 283 photos, 99.2% of pages recognised, 100% of other books refused, 100% of lessons drawn without error. Medians: 1.3 s, 6.7 s, 11.2 s; page found in 2.2 s; search 94% top 5.',
        'We test with known answers and with mistakes planted on purpose. Every result here can be run again from the repository.'),
    13: ('future', None, 'Future development and business model: classroom mode, more Indian languages, low bandwidth, every lesson shared, publishers; free for students, schools per seat, apps per lesson, publisher films. Evaluation sets: 10 pages with 27 known numbers, 234 planted mistakes, 283 phone photos, 70 labelled search questions, 475 automated tests.',
        'Next: classrooms, more Indian languages, and sharing every lesson. Students are free; schools, apps and publishers pay.'),
    14: ('links', 'Provide links to your:', 'Links to the GitHub repository, the demo video, the live product, the scanner and the developer docs, with a QR code to the product.',
        'Scan the code to try it now.'),
    15: ('gcp', 'How we use Gemini, Cloud Run, Firestore and Firebase', 'How the solution uses Gemini on Vertex AI, Cloud Run, Firestore and Firebase.',
        'This answers the four platforms the brief asks about.'),
}
BODY = dict(left=Inches(0.4), top=Inches(1.28), width=Inches(9.2), height=Inches(3.95))


def title_box(slide):
    for sh in slide.shapes:
        if sh.has_text_frame and sh.text_frame.text.strip() and abs(sh.top - Inches(0.73)) < Inches(0.05):
            return sh
    return None


def keep_first_paragraph(shape, text=None):
    tf = shape.text_frame
    first = tf.paragraphs[0]
    for p in list(tf.paragraphs)[1:]:
        p._p.getparent().remove(p._p)
    runs = first.runs
    runs[0].text = (text if text is not None else runs[0].text).replace('\x0b', '')
    for r in runs[1:]:
        r._r.getparent().remove(r._r)
    for br in first._p.findall('{http://schemas.openxmlformats.org/drawingml/2006/main}br'):
        first._p.remove(br)


def main():
    prs = Presentation(str(TEMPLATE))
    slides = list(prs.slides)
    title_proto = title_box(slides[2])

    # cover: the team, and our picture in the white space on the right
    cover = slides[0]
    for sh in cover.shapes:
        if sh.has_text_frame and 'Team name' in sh.text_frame.text:
            sh.width = Inches(5.5)
            for p in sh.text_frame.paragraphs:
                t = p.text
                if t.startswith('Team name'):
                    p.runs[0].text = 'Team name: Team Malwa (India)'
                elif t.startswith('Team leader'):
                    p.runs[0].text = 'Team leader name: Hardeep Singh'
                elif t.startswith('Problem Statement'):
                    p.runs[0].text = 'Problem Statement: Theme 4, Media, Content & Digital Experiences'
    pic = cover.shapes.add_picture(str(PANELS / 'cover.png'), Inches(5.7), Inches(3.12), Inches(3.95), Inches(2.29))
    pic._element.nvPicPr.cNvPr.set('descr', 'Living Textbook by Team Malwa, India: a printed book page and a phone showing the same page alive.')
    cover.notes_slide.notes_text_frame.text = 'Team Malwa from India: Hardeep Singh and Ritul Dhadwal. Living Textbook makes any printed page come alive.'

    for num, (panel, title, alt, notes) in SLIDES.items():
        s = slides[num - 1]
        tb = title_box(s)
        if tb is None:
            el = copy.deepcopy(title_proto._element)
            s.shapes._spTree.append(el)
            tb = title_box(s)
        if title is not None or len(tb.text_frame.paragraphs) > 1:
            keep_first_paragraph(tb, title)
        pic = s.shapes.add_picture(str(PANELS / f'{panel}.png'), **BODY)
        pic._element.nvPicPr.cNvPr.set('descr', alt)
        pic.name = f'Panel: {panel}'
        s.notes_slide.notes_text_frame.text = notes
        lf = PANELS / f'{panel}.links.json'
        if lf.exists():
            import json
            from pptx.enum.shapes import MSO_SHAPE
            for k in json.loads(lf.read_text()):
                box = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.4 + k['x'] / 100), Inches(1.28 + k['y'] / 100), Inches(k['w'] / 100), Inches(k['h'] / 100))
                box.fill.background(); box.line.fill.background()
                box.click_action.hyperlink.address = k['href']
                box.name = f"Link: {k['href']}"

    # drop the template's own instruction slide (slide 2)
    ids = prs.slides._sldIdLst
    sld = list(ids)[1]
    prs.part.drop_rel(sld.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id'))
    ids.remove(sld)

    prs.core_properties.title = 'Living Textbook: final pitch, AI Builder Cup 2026'
    prs.core_properties.author = 'Team Malwa'
    OUT.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(OUT))
    print(f'wrote {OUT}: {len(prs.slides)} slides')


main()
