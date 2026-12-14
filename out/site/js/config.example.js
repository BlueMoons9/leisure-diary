// Supabase 연결 정보 견본.
// 이 파일을 복사해서 같은 폴더에 config.js 로 만들고 값을 채운다.
// config.js 는 git 에 올라가지 않는다 (.gitignore 에 등록됨).
window.APP_CONFIG = {
  // Supabase > Project Settings > API (또는 Data API) 에 있는 "Project URL"
  SUPABASE_URL: 'https://여기에-프로젝트-주소.supabase.co',
  // Supabase > Project Settings > API Keys 에 있는 "Publishable key" (sb_publishable_ 로 시작)
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_여기에-키'
};
