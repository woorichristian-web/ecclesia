"""자료(people/events/looks)와 그림(art)을 template.html에 넣어 web/index.html을 만든다."""
import pathlib
d = pathlib.Path(__file__).parent
r = lambda n: (d / n).read_text(encoding='utf-8')
t = r('template.html').replace('@@ART@@', r('art.js') + r('art2.js'))
for k, f in (('P', 'people.txt'), ('L', 'looks.txt'), ('E', 'events.txt')):
    t = t.replace(f'@@{k}@@', r(f))
(d / 'web').mkdir(exist_ok=True)
(d / 'web/index.html').write_text(t, encoding='utf-8')
