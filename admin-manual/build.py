import pathlib, sys
here = pathlib.Path(__file__).parent
src = (here.parent / 'retreat-groups' / 'index.html').read_text(encoding='utf-8')
from tool_patch import patch  # 매뉴얼용으로 단계를 줄인 반편성 Tool
src = patch(src)
part = (here / 'manual.part.html').read_text(encoding='utf-8')
css = (here / 'extra.css').read_text(encoding='utf-8')
js = ''.join((here / f).read_text(encoding='utf-8') for f in ('bulletin.js', 'events.js', 'extra.js'))
def once(s, old, new):
    assert s.count(old) == 1, old
    return s.replace(old, new)
src = once(src, '<title>송청 수련회 반편성 Tool</title>', '<title>송청 행정 매뉴얼 &amp; 아카이브</title>\n<meta name="claude:search" content="송림청소년부(송청) 행정 업무 매뉴얼, 2026년 주보 소식 아카이브, 행사별 공지, 수련회 반편성 도구를 한 페이지에 담았습니다. 메인 메뉴에서 주일 현장 업무, 정기 행정, 비용, 행사 준비, 서식, 주보 아카이브(월별·행사별)로 들어갑니다. 매뉴얼은 역할 분담, 주간 흐름, 출석, 새친구, 재정·회계, 행사, 교사 행정, 문서 관리, 연간 일정, 서식을 녹색 패널로 보여 주고, 위쪽 전환 막대로 엑셀 명단을 올려 반·버스·숙소를 배정하는 도구로 넘어갑니다. 교회 청소년부 행정 핸드북, 수련회 조 편성기.">')
src = once(src, '</style>', css + '</style>')
src = once(src, '<div class="wrap">\n  <header class="top">', '<nav class="modes" id="modes" aria-label="화면 전환"><button type="button" data-mode="manual">행정 매뉴얼 &amp; 아카이브</button><button type="button" data-mode="tool">수련회 반편성 Tool</button></nav>\n' + part + '\n<div class="wrap" id="toolView">\n  <header class="top">')
head = '<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
# tool file: <title>... <style>...</style> then body markup; split at end of </style>
i = src.index('</style>') + len('</style>')
out = head + src[:i] + '\n</head>\n<body>\n' + src[i:] + '\n' + js + '</body>\n</html>\n'
out = out.replace('수련회 반편성 Tool', '반편성 Tool').replace('수련회 반편성 도구', '반편성 도구')
(here / 'index.html').write_text(out, encoding='utf-8')
print(len(out))
