# SSC CGL practice

A static practice site for the SSC CGL exam: topic practice, links to previous papers, timed Tier 1 mocks with marking, and a mistake log. Progress is saved in the visitor's browser. Not connected with the Staff Selection Commission.

- `src/gen.js`: maths and reasoning question generators
- `src/bank.js`: General Awareness and English questions
- `src/papers.js`: links to previous papers hosted elsewhere, with an answer key for each
- `src/viewer.js`: the in-site paper viewer and answer sheet
- `src/art.js`: illustrations
- `src/habits.js`: break reminders and daily habits
- `src/app.js`, `src/style.css`, `src/page.html`: the site

After a change, run `python3 build.py` to rebuild `index.html`, then `node test.js` and `node test_papers.js` to check the questions and answer keys. Pushing to `main` updates the site.
