# 성경 인물 사전

성경 인물 209명을 이름, 장·절, 사건으로 찾는 단일 HTML 페이지입니다.

- `people.txt`: 이름|영문|시대(1–8)|분류|소개|이름의 뜻|설명|구절|관련 인물 (설명 안의 `¶`는 문단 나눔)
- `events.txt`: 사건|시대|구절|설명|인물
- `looks.txt`: 인물별 생김새·상징물·배경 (`art2.js`가 그림으로 조립)
- `art.js`: 전용 장면 그림, `template.html`: 화면

고친 뒤 `python3 bible-people/build.py`를 실행해 `web/index.html`을 만들고 함께 커밋하세요. Vercel이 `web` 폴더를 배포합니다.
