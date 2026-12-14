# HANDOFF — 이 파일은 clear 전에 항상 최신으로 덮어쓴다 (이 줄 포함)

## 현재 상태
- 주제: 낚시 자료 정리 → 웹사이트 "나만의 레저활동"
- 설계: plan/phase-1/03-설계확정.md, 디자인: 04-화면디자인.md
- 화면 시안 완성: out/site/ (예시 데이터, Supabase 연결 전, 아무 암호로 들어가짐)
- Supabase 연결 정보: 루트 config.env (git 제외, 사용자가 채움, 견본 config.env.example) → node scripts/make-config.mjs 로 out/site/js/config.js 생성 (git 제외)
- 주의: GitHub Pages 올릴 때 GitHub Actions 에서 비밀값(환경변수)으로 make-config.mjs 실행해 config.js 생성
- 시크릿호 예약 사이트: 로그인 없이 보임, 시크릿호 PA_N_UID=5342, 이름 "황*태(1명/11)" 형태
- GitHub: 저장소 BlueMoons9/leisure-diary (공개) 만듦, 비밀값 SUPABASE_URL·SUPABASE_PUBLISHABLE_KEY 등록. 아직 못 올림: workflow 권한 필요 (gh auth refresh -s workflow) → git push -u origin dev → Pages 켜기(build_type workflow)
- 이 폴더 git 작성자 메일 don3don4@gmail.com (전역 설정은 회사 메일 그대로). 기본 가지 이름 dev

## 다음 할 일
- 사용자 시안 확인 → 고칠 점 반영
- 03 끝 "아직 받아야 할 것" 받기: 어종 목록, Supabase, GitHub 계정·공개 여부, iCal 주소, 공공데이터 인증키
- Supabase 연결(로그인·표 만들기) → 함수 3개(secret-booking, calendar-sikl, weather-tide) → GitHub Pages 올리기
