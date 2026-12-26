# SSC CGL practice

A static practice site for the SSC CGL exam: topic practice, links to previous papers, timed Tier 1 mocks with marking, and a mistake log. Progress is saved in the visitor's browser. Not connected with the Staff Selection Commission.

- `src/gen.js`: maths and reasoning question generators
- `src/bank.js`: General Awareness and English questions
- `src/papers.js`: links to previous papers hosted elsewhere
- `src/app.js`, `src/style.css`, `src/page.html`: the site

After a change, run `python3 build.py` to rebuild `index.html`, then `node test.js` to check the questions. Pushing to `main` updates the site.
