import pathlib, sys
here = pathlib.Path(__file__).parent
src = (here.parent / 'retreat-groups' / 'index.html').read_text(encoding='utf-8')
# 원본 Tool 파일에서는 <title>~</style>(글꼴·색·바둑알 스타일)만 가져다 씁니다. 반편성 Tool은 regroup.js로 새로 만듦
part = (here / 'manual.part.html').read_text(encoding='utf-8')
css = (here / 'extra.css').read_text(encoding='utf-8') + (here / 'regroup.css').read_text(encoding='utf-8')
js = ''.join((here / f).read_text(encoding='utf-8') for f in ('docs.js', 'bulletin.js', 'events.js', 'search.js', 'regroup.js', 'records.js', 'extra.js'))
def once(s, old, new):
    assert s.count(old) == 1, old
    return s.replace(old, new)
src = once(src, '<title>송청 수련회 반편성 Tool</title>', '<title>송청 행정 매뉴얼 &amp; 아카이브</title>\n<meta name="claude:search" content="송림청소년부(송청) 행정 업무 매뉴얼, 2026년 주보 소식 아카이브, 행사별 공지, 수련회 반편성 도구를 한 페이지에 담았습니다. 메인 메뉴에서 주일 현장 업무, 정기 행정, 비용, 행사 준비, 서식, 주보 아카이브(월별·행사별)로 들어갑니다. 매뉴얼은 역할 분담, 주간 흐름, 출석, 새친구, 재정·회계, 행사, 교사 행정, 문서 관리, 연간 일정, 서식을 녹색 패널로 보여 주고, 위쪽 전환 막대로 엑셀 명단을 올려 반·버스·숙소를 배정하는 도구로 넘어갑니다. 교회 청소년부 행정 핸드북, 수련회 조 편성기.">')
src = once(src, '</style>', css + '</style>')
src = src[:src.index('</style>') + len('</style>')] + '\n' + (here / 'header.part.html').read_text(encoding='utf-8') + part + '\n<div class="wrap" id="toolView" hidden></div>\n'
head = '<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
# tool file: <title>... <style>...</style> then body markup; split at end of </style>
i = src.index('</style>') + len('</style>')
out = head + src[:i] + '\n</head>\n<body>\n' + src[i:] + '\n' + js + '</body>\n</html>\n'
out = out.replace('수련회 반편성 Tool', '반편성 Tool').replace('수련회 반편성 도구', '반편성 도구')
(here / 'index.html').write_text(out, encoding='utf-8')
print(len(out))
# 학생 명단(roster.local.js)은 저장소에 올리지 않음: 있으면 공유 링크용 publish.local.html에만 넣음
roster = here / 'roster.local.js'
if roster.exists():
    pub = once(out, '<script>\n/* 반편성', roster.read_text(encoding='utf-8') + '\n<script>\n/* 반편성') if '<script>\n/* 반편성' in out else None
    if pub is None: sys.exit('regroup script marker not found')
    (here / 'publish.local.html').write_text(pub, encoding='utf-8')
    print('publish.local.html', len(pub))
