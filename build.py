"""Joins src/ into one page: python3 build.py -> index.html"""
import pathlib
d = pathlib.Path(__file__).parent; r = lambda n: (d / 'src' / n).read_text()
js = '\n'.join(r(n) for n in ('gen.js', 'bank.js', 'papers.js', 'art.js', 'app.js')).replace('/*VIEWER*/', r('viewer.js')).replace('/*HABITS*/', r('habits.js'))
(d / 'index.html').write_text(r('page.html').replace('/*CSS*/', r('style.css')).replace('/*JS*/', js))
