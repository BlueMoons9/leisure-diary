// 나만의 레저활동 — 화면 시안 (예시 데이터 사용, Supabase 연결 전)
(() => {
  const D = window.SAMPLE;
  const JAWOL = [37.252, 126.312]; // 자월도
  const TODAY = new Date();
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const korDate = s => { const d = new Date(s + 'T00:00'); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`; };
  const daysUntil = s => Math.round((new Date(s + 'T00:00') - new Date(ymd(TODAY) + 'T00:00')) / 864e5);

  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800);
  }

  // 일정 합치기: 시클(구글 캘린더) + 시크릿호 예약
  function allEvents() {
    return [
      ...D.sikl.map(e => ({ date: e.date, kind: 'sikl', label: e.title, sub: '구글 캘린더' })),
      ...D.secret.map(e => ({ date: e.date, kind: 'secret', label: `시크릿호 · 황*태 ${e.people}명`, sub: `좌석 ${e.seats} · ${e.status}`, status: e.status }))
    ].sort((a, b) => a.date.localeCompare(b.date));
  }

  /* ---------------- 로그인 ---------------- */
  // 시안: 아무 암호나 들어감. 실제로는 Supabase 로그인으로 확인.
  const isIn = () => sessionStorage.getItem('ld_in') === '1';
  function showApp(on) {
    $('#login').hidden = on; $('#app').hidden = !on;
    if (on) route();
  }
  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('#pw').value.trim()) { $('#loginMsg').textContent = '암호를 입력하세요.'; return; }
    sessionStorage.setItem('ld_in', '1');
    if (!location.hash) location.hash = '#home';
    showApp(true);
  });
  $('#logout').addEventListener('click', () => { sessionStorage.removeItem('ld_in'); $('#pw').value = ''; showApp(false); });

  /* ---------------- 화면 이동 ---------------- */
  let map = null, editor = null;
  function cleanup() {
    if (map) { map.remove(); map = null; }
    editor = null;
  }
  function route() {
    if (!isIn()) return showApp(false);
    cleanup();
    const [page, arg] = (location.hash.slice(1) || 'home').split('/');
    document.querySelectorAll('#nav a, #tabbar a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + page));
    const pages = { home, schedule, diary, species, settings };
    (pages[page] || home)(arg);
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------------- 홈 ---------------- */
  function home() {
    const next = allEvents().find(e => daysUntil(e.date) >= 0);
    const dd = next ? daysUntil(next.date) : null;
    const year = String(TODAY.getFullYear());
    const yearTrips = D.trips.filter(t => t.date.startsWith(year));
    const upcoming = allEvents().filter(e => daysUntil(e.date) >= 0).slice(0, 4);

    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head"><p class="eyebrow">다음 출조까지</p><span class="sheet-no">01</span></div>
        <div class="split">
          <div>
            <h1 class="title">${next ? esc(next.label) : '예정된 출조가 없습니다'}</h1>
            <p class="lead">${next ? korDate(next.date) + ' · ' + esc(next.sub) : '일정 화면에서 확인하세요.'}</p>
          </div>
          <p class="big-num" style="text-align:right">${dd === null ? '—' : dd === 0 ? 'D·Day' : pad(dd)}</p>
        </div>
      </section>

      <section class="sheet">
        <div class="sheet-head"><h2 class="title">다가오는 일정</h2><span class="sheet-no">02</span></div>
        <div class="rows">
          ${upcoming.map(e => `<a class="row" href="#schedule"><span class="k">${korDate(e.date)}</span><span class="v">${esc(e.label)} · ${esc(e.sub)}</span><span class="n"><span class="tag ${e.kind}">${e.kind === 'secret' ? '시크릿호' : '시클'}</span></span></a>`).join('') || '<p class="hint">일정 없음</p>'}
        </div>
      </section>

      <section class="sheet">
        <div class="sheet-head"><h2 class="title">올해의 기록</h2><span class="sheet-no">03</span></div>
        <div class="grid-3">
          <div><p class="big-pct">${yearTrips.length}<small>회</small></p><p class="hint">${year}년 출조</p></div>
          <div><p class="big-pct">${new Set(yearTrips.map(t => t.species)).size}<small>종</small></p><p class="hint">잡은 어종</p></div>
          <div><p class="big-pct">${D.secret.length}<small>건</small></p><p class="hint">시크릿호 예약</p></div>
        </div>
      </section>

      <section class="sheet">
        <div class="sheet-head"><h2 class="title">최근 출조일지</h2><a class="pill small" href="#diary">전체 보기</a></div>
        <div class="grid-3">${D.trips.slice(0, 3).map(tripCard).join('')}</div>
      </section>`;
  }

  function tripCard(t, i) {
    return `<a href="#diary/${t.id}">
      <div class="tile ${['', 'v2', 'v3'][i % 3]}"><span class="t-date">${korDate(t.date)}</span><span class="t-title">${esc(t.result)}</span></div>
      <div class="card-cap"><span>${esc(t.place)}</span><span>${esc(t.tide.mul)}</span></div>
    </a>`;
  }

  /* ---------------- 일정 (달력) ---------------- */
  let calMonth = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
  function schedule() {
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const start = new Date(y, m, 1 - new Date(y, m, 1).getDay());
    const evs = allEvents();
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const key = ymd(d);
      const list = evs.filter(e => e.date === key);
      cells += `<div class="day ${d.getMonth() !== m ? 'out' : ''} ${key === ymd(TODAY) ? 'today' : ''} ${d.getDay() === 0 ? 'sun' : ''}">
        <span class="d">${d.getDate()}</span>
        ${list.map(e => `<span class="ev ${e.kind}" title="${esc(e.label)}">${esc(e.label)}</span>`).join('')}
      </div>`;
    }
    const monthEvs = evs.filter(e => e.date.startsWith(`${y}-${pad(m + 1)}`));

    view.innerHTML = `
      <section class="sheet">
        <div class="cal-bar">
          <button class="pill small ghost" id="prev">‹</button>
          <h1 class="title">${y}년 ${m + 1}월</h1>
          <button class="pill small ghost" id="next">›</button>
        </div>
        <div class="cal-bar">
          <div class="cal-legend"><span class="tag sikl">시클 (구글 캘린더)</span><span class="tag secret">시크릿호 예약</span></div>
          <button class="pill small" id="refresh">새로 고침</button>
        </div>
        <div class="cal">${[...'일월화수목금토'].map(w => `<div class="dow">${w}</div>`).join('')}${cells}</div>
      </section>
      <section class="sheet">
        <div class="sheet-head"><h2 class="title">이번 달 목록</h2><span class="sheet-no">${pad(monthEvs.length)}</span></div>
        <div class="rows">
          ${monthEvs.map(e => `<div class="row"><span class="k">${korDate(e.date)}</span><span class="v">${esc(e.label)} · ${esc(e.sub)}</span><span class="n">${e.status ? `<span class="tag ${e.status === '입금자' ? 'paid' : 'wait'}">${esc(e.status)}</span>` : '<span class="tag sikl">시클</span>'}</span></div>`).join('') || '<p class="hint">이번 달 일정이 없습니다.</p>'}
        </div>
      </section>`;
    $('#prev').onclick = () => { calMonth = new Date(y, m - 1, 1); schedule(); };
    $('#next').onclick = () => { calMonth = new Date(y, m + 1, 1); schedule(); };
    $('#refresh').onclick = () => toast('시안: 실제로는 구글 캘린더·시크릿호를 다시 불러옵니다');
  }

  /* ---------------- 출조일지 ---------------- */
  function diary(arg) {
    if (arg === 'new') return diaryForm();
    if (arg) return diaryDetail(arg);
    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head">
          <div><p class="eyebrow">출조일지</p><h1 class="title">바다에서 보낸 날들</h1></div>
          <a class="pill dark" href="#diary/new">+ 새 일지</a>
        </div>
        <div class="field" style="max-width:240px"><select id="filter"><option value="">모든 어종</option>${D.species.map(s => `<option>${esc(s.name)}</option>`).join('')}</select></div>
      </section>
      <section class="sheet"><div class="grid-3" id="tripGrid"></div></section>
      <section class="sheet">
        <div class="sheet-head"><h2 class="title">다녀온 곳</h2><span class="sheet-no">MAP</span></div>
        <div id="map" class="map"></div>
      </section>`;
    const draw = f => { $('#tripGrid').innerHTML = D.trips.filter(t => !f || t.species === f).map(tripCard).join('') || '<p class="hint">기록이 없습니다.</p>'; };
    draw('');
    $('#filter').onchange = e => draw(e.target.value);
    map = makeMap('map', JAWOL, 11);
    D.trips.forEach(t => L.marker([t.lat, t.lng]).addTo(map).bindPopup(`<b>${korDate(t.date)}</b><br>${esc(t.result)}`));
  }

  function diaryDetail(id) {
    const t = D.trips.find(x => x.id === id);
    if (!t) { location.hash = '#diary'; return; }
    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head"><a class="pill small ghost" href="#diary">‹ 목록</a><span class="tag">${esc(t.species)}</span></div>
        <div class="split">
          <div><p class="eyebrow">${korDate(t.date)}</p><h1 class="title">${esc(t.result)}</h1><p class="lead">${esc(t.place)}</p></div>
          <p class="big-num" style="text-align:right">${t.date.slice(8)}</p>
        </div>
      </section>
      <section class="sheet">
        <div class="sheet-head"><h2 class="title">날씨 · 물때</h2><span class="sheet-no">자동 기록</span></div>
        ${wxBox(t)}
      </section>
      <section class="sheet">
        <div class="sheet-head"><h2 class="title">조과와 느낌</h2></div>
        <div class="rows">
          <div class="row"><span class="k">조과</span><span class="v">${esc(t.result)}</span><span class="n">01</span></div>
          <div class="row"><span class="k">느낌</span><span class="v">${esc(t.feeling)}</span><span class="n">02</span></div>
        </div>
      </section>
      <section class="sheet"><div id="map" class="map small"></div></section>`;
    map = makeMap('map', [t.lat, t.lng], 13);
    L.marker([t.lat, t.lng]).addTo(map);
  }

  function wxBox(t) {
    return `<div class="wx">
      <div><span>날씨</span><b>${esc(t.weather.sky)}</b></div>
      <div><span>기온</span><b>${esc(t.weather.temp)}</b></div>
      <div><span>바람</span><b>${esc(t.weather.wind)}</b></div>
      <div><span>파도</span><b>${esc(t.weather.wave)}</b></div>
      <div><span>물때</span><b>${esc(t.tide.mul)}</b></div>
      <div><span>만조</span><b>${esc(t.tide.high)}</b></div>
      <div><span>간조</span><b>${esc(t.tide.low)}</b></div>
      <div><span>지역</span><b>자월도</b></div>
    </div>`;
  }

  function diaryForm() {
    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head"><a class="pill small ghost" href="#diary">‹ 목록</a><span class="sheet-no">NEW</span></div>
        <h1 class="title">새 출조일지</h1>
      </section>
      <form class="sheet form" id="tripForm">
        <div class="grid-2">
          <label class="field"><span>날짜</span><input type="date" name="date" value="${ymd(TODAY)}" required></label>
          <label class="field"><span>어종</span><select name="species">${D.species.map(s => `<option>${esc(s.name)}</option>`).join('')}</select></label>
        </div>
        <label class="field"><span>장소 이름</span><input name="place" placeholder="예: 자월도 북쪽 큰말 앞" required></label>
        <div class="field"><span>지도에서 장소 찍기</span><div id="map" class="map"></div><p class="hint" id="pos">지도를 눌러 위치를 찍으세요.</p></div>
        <div class="field">
          <span>날씨 · 물때 (자월도, 날짜 기준 자동)</span>
          <div id="wx"><p class="hint">날짜를 고르면 자동으로 채워집니다.</p></div>
        </div>
        <label class="field"><span>조과</span><input name="result" placeholder="예: 주꾸미 40마리" required></label>
        <label class="field"><span>느낌</span><textarea name="feeling" placeholder="그날의 물색, 입질, 채비, 배운 점…"></textarea></label>
        <div class="actions"><a class="pill ghost" href="#diary">취소</a><button class="pill dark" type="submit">저장</button></div>
      </form>`;
    let pos = null, marker = null;
    map = makeMap('map', JAWOL, 12);
    map.on('click', e => {
      pos = e.latlng;
      if (marker) marker.setLatLng(pos); else marker = L.marker(pos).addTo(map);
      $('#pos').textContent = `위도 ${pos.lat.toFixed(4)}, 경도 ${pos.lng.toFixed(4)}`;
    });
    // 시안: 실제로는 Supabase 함수가 기상청·국립해양조사원 정보를 불러온다
    const fakeWx = () => ({ weather: { sky: '맑음', temp: '8°C', wind: '북서 5m/s', wave: '0.6m' }, tide: { mul: '6물', high: '04:50 · 17:15', low: '10:58 · 23:30' } });
    const fillWx = () => { $('#wx').innerHTML = wxBox(fakeWx()) + '<p class="hint">시안용 예시 값입니다.</p>'; };
    fillWx();
    $('#tripForm [name=date]').onchange = fillWx;
    $('#tripForm').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      if (!pos) { toast('지도에서 장소를 찍어 주세요'); return; }
      const t = { id: 't' + Date.now(), date: f.get('date'), species: f.get('species'), place: f.get('place'), lat: pos.lat, lng: pos.lng, result: f.get('result'), feeling: f.get('feeling'), ...fakeWx() };
      D.trips.unshift(t);
      D.trips.sort((a, b) => b.date.localeCompare(a.date));
      toast('저장했습니다 (시안: 새로 고치면 사라짐)');
      location.hash = '#diary/' + t.id;
    };
  }

  function makeMap(id, center, zoom) {
    const m = L.map(id, { scrollWheelZoom: false }).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(m);
    return m;
  }

  /* ---------------- 어종 ---------------- */
  function species(arg) {
    if (arg) return speciesPage(arg);
    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head"><p class="eyebrow">어종별 정보</p><span class="sheet-no">${pad(D.species.length)}</span></div>
        <div class="index-list">
          ${D.species.map((s, i) => `<a href="#species/${s.id}"><span>${pad(i + 1)}</span>${esc(s.name)}</a>`).join('')}
        </div>
        <div class="actions" style="margin-top:18px"><button class="pill" id="addSp">+ 어종 추가</button></div>
      </section>`;
    $('#addSp').onclick = () => {
      const name = prompt('어종 이름');
      if (!name) return;
      D.species.push({ id: 's' + Date.now(), name: name.trim(), season: '', html: '' });
      species();
    };
  }

  function speciesPage(id) {
    const i = D.species.findIndex(s => s.id === id);
    const s = D.species[i];
    if (!s) { location.hash = '#species'; return; }
    const trips = D.trips.filter(t => t.species === s.name);
    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head"><a class="pill small ghost" href="#species">‹ 어종</a><span class="sheet-no">${esc(s.season)}</span></div>
        <div class="split">
          <div><p class="eyebrow">어종별 정보</p><h1 class="title">${esc(s.name)}</h1><p class="lead">내 기록 ${trips.length}회</p></div>
          <p class="big-num" style="text-align:right">${pad(i + 1)}</p>
        </div>
      </section>
      <section class="sheet">
        <div class="sheet-head"><h2 class="title">정리 노트</h2><button class="pill small" id="edit">편집</button></div>
        <div id="body" class="prose">${s.html || '<p class="hint">아직 정리한 내용이 없습니다. 편집을 눌러 작성하세요.</p>'}</div>
      </section>
      ${trips.length ? `<section class="sheet"><div class="sheet-head"><h2 class="title">이 어종 출조일지</h2></div><div class="grid-3">${trips.map(tripCard).join('')}</div></section>` : ''}`;

    $('#edit').onclick = () => {
      const box = $('#body');
      box.className = 'editor-wrap';
      box.innerHTML = `<div id="ed">${s.html}</div><div class="actions" style="margin-top:12px"><button class="pill ghost" id="cancel">취소</button><button class="pill dark" id="save">저장</button></div>`;
      $('#edit').hidden = true;
      editor = new Quill('#ed', {
        theme: 'snow',
        modules: { toolbar: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline'], [{ color: [] }], [{ list: 'ordered' }, { list: 'bullet' }], ['link', 'image'], ['clean']] }
      });
      $('#cancel').onclick = () => speciesPage(id);
      $('#save').onclick = () => { s.html = editor.root.innerHTML; toast('저장했습니다'); speciesPage(id); };
    };
  }

  /* ---------------- 설정 ---------------- */
  function settings() {
    view.innerHTML = `
      <section class="sheet">
        <div class="sheet-head"><h1 class="title">설정</h1><span class="sheet-no">05</span></div>
        <div class="rows">
          <div class="row"><span class="k">구글 캘린더</span><span class="v">제목에 "시클"이 들어간 일정만 가져옵니다 (읽기만)</span><span class="n"><span class="tag">연결 전</span></span></div>
          <div class="row"><span class="k">시크릿호 예약</span><span class="v">2027년 예약 중 "황*태" 를 하루 한 번 확인합니다</span><span class="n"><span class="tag">연결 전</span></span></div>
          <div class="row"><span class="k">날씨 · 물때</span><span class="v">자월도 기준 · 기상청 / 국립해양조사원</span><span class="n"><span class="tag">연결 전</span></span></div>
          <div class="row"><span class="k">암호 바꾸기</span><span class="v">Supabase 연결 후 사용할 수 있습니다</span><span class="n">—</span></div>
        </div>
      </section>`;
  }

  showApp(isIn());
})();
