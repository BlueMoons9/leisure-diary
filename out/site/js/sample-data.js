// 시안용 예시 데이터. 나중에 Supabase(데이터 보관소)에서 불러오는 것으로 바뀐다.
window.SAMPLE = {
  // 구글 캘린더 중 제목에 "시클"이 들어간 일정
  sikl: [
    { date: '2026-12-19', title: '시클 · 자월도 주꾸미' },
    { date: '2026-12-27', title: '시클 · 선상 우럭' },
    { date: '2027-01-16', title: '시클 · 정기 출조' }
  ],
  // 시크릿호 예약 중 "황*태" 로 된 것
  secret: [
    { date: '2026-12-19', people: 1, seats: '11', status: '입금대기' },
    { date: '2027-01-09', people: 1, seats: '7', status: '입금자' },
    { date: '2027-02-13', people: 2, seats: '3,4', status: '입금대기' }
  ],
  trips: [
    {
      id: 't3', date: '2026-11-23', species: '주꾸미', place: '자월도 북쪽 큰말 앞', lat: 37.262, lng: 126.305,
      weather: { temp: '9°C', wind: '북서 4m/s', wave: '0.5m', sky: '맑음' },
      tide: { mul: '7물', high: '05:12 · 17:40', low: '11:20 · 23:51' },
      result: '주꾸미 62마리', feeling: '오전 들물에 입질 집중. 에기는 주황색이 잘 먹었다.'
    },
    {
      id: 't2', date: '2026-10-18', species: '갑오징어', place: '자월도 남쪽 암초대', lat: 37.235, lng: 126.318,
      weather: { temp: '16°C', wind: '남 3m/s', wave: '0.3m', sky: '구름조금' },
      tide: { mul: '조금', high: '09:40 · 22:05', low: '03:22 · 15:58' },
      result: '갑오징어 9마리 · 주꾸미 20마리', feeling: '물흐름이 약해 바닥 읽기가 쉬웠다.'
    },
    {
      id: 't1', date: '2026-09-27', species: '광어', place: '승봉도 사이 수로', lat: 37.17, lng: 126.29,
      weather: { temp: '22°C', wind: '서 5m/s', wave: '0.8m', sky: '흐림' },
      tide: { mul: '4물', high: '02:10 · 14:31', low: '08:15 · 20:44' },
      result: '광어 3마리 (최대 52cm)', feeling: '바람이 세서 채비 무게를 올렸다.'
    }
  ],
  // 어종 (예시 — 사용자 목록으로 바꿀 예정)
  species: [
    { id: 'jukkumi', name: '주꾸미', season: '9–11월', html: '<h2>채비</h2><p>에기 2~3개, 봉돌 15~20호.</p><h2>요령</h2><p>바닥을 찍고 살짝 들었다 놓기. 무게감이 오면 챔질.</p>' },
    { id: 'gapo', name: '갑오징어', season: '4–6월 · 9–11월', html: '<p>주꾸미와 같은 채비. 에기를 조금 더 오래 머물게.</p>' },
    { id: 'gwangeo', name: '광어', season: '5–11월', html: '<p>다운샷 채비, 웜은 흰색·연두색.</p>' },
    { id: 'ureok', name: '우럭', season: '연중', html: '<p>외수질·생미끼. 암초대 근처.</p>' }
  ]
};
