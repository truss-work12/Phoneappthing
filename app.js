// Margaret's Phone - a simple phone home screen for an 82-year-old.
// Four things only: call family, read messages, see/send photos, see plans.
// Swap the sample data below for real family names, messages and plans.

// ---------- Sample data ----------
const FAMILY = ['Daughter', 'Son', 'Granddaughter', 'Grandson'];

const MESSAGES = [
  { from: 'Daughter', who: 0, text: 'Hi Mom! We are coming to visit on Sunday. Love you!' },
  { from: 'Grandson', who: 3, text: 'Thank you for the birthday card, Grandma!' },
  { from: 'Son', who: 1, text: 'Call me when you have a minute.' }
];

const PHOTOS = [
  { name: 'Garden', color: '#DCEBD7' },
  { name: 'Birthday', color: '#F6E3C9' },
  { name: 'Beach', color: '#D6E6F5' },
  { name: 'Grandkids', color: '#EADDF2' }
];

const PLANS = [
  { day: 'Today', what: 'Doctor visit', time: '2:00 PM' },
  { day: 'Friday', what: 'Lunch with Son', time: '12:00 PM' },
  { day: 'Sunday', what: 'Family visit', time: 'All day' }
];

// ---------- Icons (simple line drawings) ----------
const svg = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICON = {
  phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
  mail: svg('<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M22 6l-10 7L2 6"/>'),
  photo: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'),
  calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  close: svg('<path d="M18 6L6 18M6 6l12 12"/>'),
  send: svg('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>'),
  check: svg('<path d="M20 6L9 17l-5-5"/>')
};

// ---------- State ----------
const state = {
  screen: 'home',
  person: 0,
  msg: 0,
  pic: 0,
  hangUpTo: 'home',
  read: new Set()
};

function go(screen, extra = {}) {
  Object.assign(state, extra, { screen });
  render();
  window.scrollTo(0, 0);
}

// ---------- Small building blocks ----------
const backButton = (to, text) =>
  `<button type="button" class="back" data-go="${to}">${ICON.back}${text}</button>`;

const bigButton = (action, circle, label, sub) => `
  <button type="button" class="big" ${action}>
    <span class="circle">${circle}</span>
    <span class="words"><span class="label">${label}</span><span class="sub">${sub}</span></span>
  </button>`;

// ---------- Screens ----------
const screens = {
  home() {
    const now = new Date();
    const unread = MESSAGES.length - state.read.size;
    const msgSub = unread === 0 ? 'Read your messages'
      : unread === 1 ? '1 new message' : `${unread} new messages`;
    return `
      <section class="screen" style="padding-top:36px;gap:24px">
        <div class="header">
          <p class="hello">Hi, Margaret</p>
          <p class="clock">${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
          <p class="date">${now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div class="home-buttons">
          ${bigButton('data-go="family"', ICON.phone, 'Call Family', 'Talk to your family')}
          ${bigButton('data-go="messages"', ICON.mail, 'Messages', msgSub)}
          ${bigButton('data-go="photos"', ICON.photo, 'Photos', 'See and send pictures')}
          ${bigButton('data-go="calendar"', ICON.calendar, 'Calendar', 'See your plans')}
        </div>
      </section>`;
  },

  family() {
    return `
      <section class="screen">
        ${backButton('home', 'Back to Home')}
        <h1 class="title">Who do you want to call?</h1>
        <div class="list">
          ${FAMILY.map((name, i) =>
            bigButton(`data-call="${i}" data-from="family"`, name[0], name, 'Tap to call')).join('')}
        </div>
      </section>`;
  },

  calling() {
    const name = FAMILY[state.person];
    return `
      <section class="screen center">
        <div class="center-top">
          <span class="avatar">${name[0]}</span>
          <p class="big-line">Calling</p>
          <h1 class="title" style="font-size:48px">${name}</h1>
          <p class="hint">Hold the phone to your ear</p>
        </div>
        <button type="button" class="action red" data-hangup>${ICON.close}Hang Up</button>
      </section>`;
  },

  messages() {
    return `
      <section class="screen">
        ${backButton('home', 'Back to Home')}
        <h1 class="title">Your messages</h1>
        <div class="list">
          ${MESSAGES.map((m, i) =>
            bigButton(`data-open-msg="${i}"`, m.from[0], `<span style="font-size:30px">From ${m.from}</span>`,
              state.read.has(i) ? 'Already read' : 'New - tap to read')).join('')}
        </div>
      </section>`;
  },

  reading() {
    const m = MESSAGES[state.msg];
    return `
      <section class="screen">
        ${backButton('messages', 'Back to Messages')}
        <h1 class="title">From ${m.from}</h1>
        <div class="card" style="flex-grow:1"><p class="message-text">${m.text}</p></div>
        <button type="button" class="action" data-call="${m.who}" data-from="reading">${ICON.phone}Call ${m.from}</button>
      </section>`;
  },

  photos() {
    return `
      <section class="screen">
        ${backButton('home', 'Back to Home')}
        <h1 class="title">Tap a photo</h1>
        <div class="photo-grid">
          ${PHOTOS.map((p, i) => `
            <button type="button" class="photo" style="background:${p.color}" data-open-pic="${i}">
              ${ICON.photo}<span>${p.name}</span>
            </button>`).join('')}
        </div>
      </section>`;
  },

  photo() {
    const p = PHOTOS[state.pic];
    return `
      <section class="screen">
        ${backButton('photos', 'Back to Photos')}
        <div class="photo-big" style="background:${p.color}">${ICON.photo}<span>${p.name}</span></div>
        <button type="button" class="action" data-go="pick">${ICON.send}Send to Family</button>
      </section>`;
  },

  pick() {
    return `
      <section class="screen">
        ${backButton('photo', 'Back to Photo')}
        <h1 class="title">Who gets this photo?</h1>
        <div class="list">
          ${FAMILY.map((name, i) =>
            bigButton(`data-send="${i}"`, name[0], name, 'Tap to send')).join('')}
        </div>
      </section>`;
  },

  sent() {
    return `
      <section class="screen center" style="padding-top:120px">
        <div class="center-top">
          <span class="avatar" style="width:160px;height:160px">${ICON.check}</span>
          <h1 class="title" style="font-size:48px">Sent!</h1>
          <p class="big-line">${PHOTOS[state.pic].name} went to ${FAMILY[state.person]}.</p>
        </div>
        <button type="button" class="action" data-go="home">Back to Home</button>
      </section>`;
  },

  calendar() {
    return `
      <section class="screen">
        ${backButton('home', 'Back to Home')}
        <h1 class="title">Your plans</h1>
        <div class="list">
          ${PLANS.map((p) => `
            <div class="card">
              <span class="day">${p.day}</span>
              <span class="what">${p.what}</span>
              <span class="when">${p.time}</span>
            </div>`).join('')}
        </div>
      </section>`;
  }
};

// ---------- Drawing + taps ----------
const app = document.getElementById('app');

function render() {
  app.innerHTML = screens[state.screen]();
}

app.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.go) go(d.go);
  else if (d.call !== undefined) go('calling', { person: +d.call, hangUpTo: d.from });
  else if ('hangup' in d) go(state.hangUpTo);
  else if (d.openMsg !== undefined) { state.read.add(+d.openMsg); go('reading', { msg: +d.openMsg }); }
  else if (d.openPic !== undefined) go('photo', { pic: +d.openPic });
  else if (d.send !== undefined) go('sent', { person: +d.send });
});

// Keep the clock current on the home screen.
setInterval(() => { if (state.screen === 'home') render(); }, 30000);

render();
