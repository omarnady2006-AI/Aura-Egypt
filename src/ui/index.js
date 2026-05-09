// ─── CONFIG ───
const API_BASE = 'http://127.0.0.1:8000';

// ─── STATIC DATA ───
const HOTELS = [
  { id:1, name:"Giza Luxury Resort", location:"Cairo", price:420, rating:4.9,
    image:"https://findapropertyegypt.com/wp-content/uploads/2026/01/giza-luxury-hotels.jpg",
    description:"Rise above the ancient world at the Pyramids Luxury Resort. Featuring floor-to-ceiling windows with unobstructed views of the Great Pyramids, this property blends contemporary Egyptian opulence with timeless heritage.",
    amenities:["Infinity Pool","Spa & Wellness","Fine Dining","Valet Parking","24/7 Concierge","Private Tours"],
    isOffer:true, offerLabel:"40% OFF" },
  { id:2, name:"Nile Palace Hotel", location:"Luxor", price:380, rating:4.8,
    image:"https://images.trvl-media.com/lodging/1000000/890000/885400/885383/aca7f752.jpg?impolicy=resizecrop&rw=575&rh=575&ra=fill",
    description:"Perched along the luminous Nile, the Nile Palace Hotel is a sanctuary of calm and grandeur. Karnak Temple views from every suite, private felucca rides at sunset, and authentic Nubian cuisine.",
    amenities:["Nile View Terrace","Spa","Rooftop Restaurant","Felucca Tours","Pool","Cultural Evenings"],
    isOffer:true, offerLabel:"30% OFF" },
  { id:3, name:"Red Sea Reef Resort", location:"Sharm", price:510, rating:5.0,
    image:"https://cache.marriott.com/content/dam/marriott-digital/xr/emea/hws/e/ejhxr/en_us/photo/unlimited/assets/xr-ejhxr-arial-view-19656.jpg",
    description:"Nestled between the Sinai mountains and the Red Sea's pristine waters, this all-inclusive resort offers private coral reef access, world-class diving, and overwater bungalows.",
    amenities:["Private Beach","Diving Center","All Inclusive","Overwater Bungalows","Snorkeling","Water Sports"],
    isOffer:false },
  { id:4, name:"Aswan Nubian Pearl", location:"Aswan", price:340, rating:4.7,
    image:"https://www.tripsinegypt.com/wp-content/uploads/2014/11/Aswan-High-Dam-Trips-in-Egypt.jpg",
    description:"A boutique masterpiece on Elephantine Island, the Nubian Pearl celebrates ancient culture with hand-painted murals, locally crafted furniture, and breathtaking views of the Nile's First Cataract.",
    amenities:["Nile Island Views","Cultural Tours","Rooftop Lounge","Traditional Spa","Boat Transfers","Local Cuisine"],
    isOffer:true, offerLabel:"25% OFF" },
  { id:5, name:"Alexandria Seafront Palace", location:"Alexandria", price:290, rating:4.6,
    image:"https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/San_Stefano_Grand_Plaza%2C_Alexandria%2C_Egypt.jpg/1280px-San_Stefano_Grand_Plaza%2C_Alexandria%2C_Egypt.jpg",
    description:"A neoclassical masterpiece on the Mediterranean Corniche, this palace-turned-hotel preserves the golden age of Alexandria with gilded halls, European-Egyptian fusion cuisine, and private sea cabanas.",
    amenities:["Sea Cabanas","Historical Library","Rooftop Pool","Mediterranean Dining","Heritage Tours","Beach Club"],
    isOffer:false },
  { id:6, name:"Desert Star Camp & Villas", location:"Cairo", price:650, rating:4.9,
    image:"https://thousandstarsprivatecamp.topomanhotels.com/data/Images/OriginalPhoto/15369/1536990/1536990082/bidiya-thousand-stars-desert-camp-image-10.JPEG",
    description:"Beyond the city lights, this ultra-luxury desert camp offers private tented villas with plunge pools, night-sky observatories, chef-prepared Bedouin feasts, and sunrise camel rides to the Giza plateau.",
    amenities:["Private Plunge Pools","Observatory","Butler Service","Camel Excursions","Gourmet Dining","Desert Spa"],
    isOffer:true, offerLabel:"Members Only" }
];

// ─── STATE ───
let currentHotel = null;
let currentRooms  = [];
let currentFilter = 'all';
let currentPriceMax = 1000;
let loggedUser = JSON.parse(localStorage.getItem('aura_user') || 'null');

// ─── PAGE TRANSITIONS ───
const EXIT_MS   = 320;
const ENTER_MS  = 420;
const OVERLAP_MS = 160;

function show(page, opts = {}) {
  const inEl  = document.getElementById('page-' + page);
  if (!inEl) return;
  const outEl = document.querySelector('.page.active');
  if (outEl === inEl && !opts.force) return;

  // Nav highlight
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const link = document.getElementById('nl-' + page);
  if (link) link.classList.add('active');

  // Pre-render tasks
  if (page === 'hotels')  renderHotels();
  if (page === 'home')    renderHomeHotels();
  if (page === 'offers')  renderOfferHotels();
  if (page === 'profile') loadProfile();

  // Exit current
  if (outEl && outEl !== inEl) {
    outEl.classList.add('page-exit');
    requestAnimationFrame(() => requestAnimationFrame(() => outEl.classList.add('page-exit-active')));
    setTimeout(() => outEl.classList.remove('active','page-exit','page-exit-active'), EXIT_MS);
  }

  // Enter new
  const enterDelay = (outEl && outEl !== inEl) ? OVERLAP_MS : 0;
  setTimeout(() => {
    inEl.classList.add('active','page-enter');
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => inEl.classList.add('page-enter-active')));
    setTimeout(() => inEl.classList.remove('page-enter','page-enter-active'), ENTER_MS + 40);
  }, enterDelay);
}

// ─── SCROLL NAV ───
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ─── SEARCH ───
function doSearch() {
  const dest = document.getElementById('s-dest').value.trim();
  if (!dest) { toast('Please enter a destination'); return; }
  currentFilter = 'all';
  document.getElementById('hotels-subtitle').textContent = 'Showing hotels in: ' + dest;
  show('hotels');
  renderHotels(dest);
}

function searchCity(city) {
  document.getElementById('hotels-subtitle').textContent = 'Hotels in ' + city;
  currentFilter = 'all';
  show('hotels');
  setTimeout(() => renderHotels(city), 50);
}

function filterOffers() {
  currentFilter = 'offers';
  show('hotels');
  document.getElementById('hotels-subtitle').textContent = '🔥 Showing Special Offers';
}

// ─── RENDER ───
function getFilteredHotels(cityOverride) {
  let h = [...HOTELS];
  if (cityOverride) {
    h = h.filter(x => x.location.toLowerCase().includes(cityOverride.toLowerCase()));
  } else if (currentFilter && currentFilter !== 'all') {
    if (currentFilter === 'offers') h = h.filter(x => x.isOffer);
    else h = h.filter(x => x.location.toLowerCase().includes(currentFilter));
  }
  return h.filter(x => x.price <= currentPriceMax);
}

function hotelCardHTML(h) {
  const badge = h.isOffer
    ? `<div class="hotel-badge badge-offer">🔥 ${h.offerLabel || 'Offer'}</div>`
    : (h.rating >= 4.9 ? `<div class="hotel-badge badge-popular">★ Top Rated</div>` : '');
  return `<div class="hotel-card" onclick="openDetail(${h.id})">
    <div class="hotel-img">${badge}<img src="${h.image}" alt="${h.name}" loading="lazy"/></div>
    <div class="hotel-body">
      <h3 class="hotel-name">${h.name}</h3>
      <p class="hotel-loc">📍 ${h.location}</p>
      <div class="hotel-meta">
        <div class="hotel-price">$${h.price}<span> / night</span></div>
        <div class="hotel-rating"><span class="star">★</span>${h.rating}</div>
      </div>
      <button class="hotel-btn">View Details</button>
    </div>
  </div>`;
}

function renderHotels(cityOverride) {
  const grid = document.getElementById('hotels-grid');
  if (!grid) return;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  const h = getFilteredHotels(cityOverride);
  if (!h.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--text3)">No hotels found for your search. Try a different filter.</div>`;
    return;
  }
  grid.innerHTML = h.map(hotelCardHTML).join('');
}

function renderHomeHotels() {
  const grid = document.getElementById('home-hotels');
  if (grid) grid.innerHTML = HOTELS.slice(0, 3).map(hotelCardHTML).join('');
}

function renderOfferHotels() {
  const grid = document.getElementById('offer-hotels');
  if (grid) grid.innerHTML = HOTELS.filter(h => h.isOffer).map(hotelCardHTML).join('');
}

// ─── FILTERS ───
function setFilter(filter, el) {
  currentFilter = filter;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  const subtitleEl = document.getElementById('hotels-subtitle');
  if (filter === 'offers') subtitleEl.textContent = '🔥 Showing Special Offers';
  else if (filter === 'all') subtitleEl.textContent = 'Explore our handpicked collection';
  else subtitleEl.textContent = 'Hotels in ' + filter.charAt(0).toUpperCase() + filter.slice(1);
  renderHotels();
}

function applyPriceFilter() {
  currentPriceMax = parseInt(document.getElementById('max-price').value) || 1000;
  renderHotels();
}

// ─── HOTEL DETAIL ───
async function openDetail(id) {
  currentHotel = HOTELS.find(h => h.id === id);
  if (!currentHotel) return;

  document.getElementById('d-img').src   = currentHotel.image;
  document.getElementById('d-name').textContent   = currentHotel.name;
  document.getElementById('d-loc').textContent    = currentHotel.location;
  document.getElementById('d-rating').textContent = currentHotel.rating + ' Rating';
  document.getElementById('d-price').textContent  = '$' + currentHotel.price;
  document.getElementById('d-desc').textContent   = currentHotel.description;
  document.getElementById('d-amenities').innerHTML = currentHotel.amenities.map(a => `<span class="amenity">${a}</span>`).join('');
  document.getElementById('d-badge-wrap').innerHTML = currentHotel.isOffer
    ? `<span class="hotel-badge badge-offer" style="position:static;display:inline-block;margin-bottom:.8rem">🔥 ${currentHotel.offerLabel || 'Special Offer'}</span>` : '';

  const today = new Date().toISOString().split('T')[0];
  ['b-checkin','b-checkout'].forEach(id => {
    const el = document.getElementById(id);
    el.min = today; el.value = '';
  });
  document.getElementById('book-result').innerHTML = '';

  // Load rooms
  currentRooms = [];
  document.getElementById('b-room').value = '';
  const wrap = document.getElementById('room-cards-wrap');
  wrap.innerHTML = '<div class="room-loading">Loading rooms…</div>';
  updateSummary();

  try {
    const res  = await fetch(`${API_BASE}/api/rooms/?hotel=${id}`);
    if (!res.ok) {
      wrap.innerHTML = `<div style="color:var(--text3);font-size:.85rem;padding:.8rem;text-align:center">Rooms unavailable (API ${res.status})</div>`;
      show('detail'); return;
    }
    const data  = await res.json();
    const rooms = Array.isArray(data) ? data : (data.results || []);
    currentRooms = rooms.filter(r => r.is_available);

    if (!currentRooms.length) {
      wrap.innerHTML = `<div style="color:var(--text3);font-size:.85rem;padding:.8rem;text-align:center">No rooms available for this hotel</div>`;
    } else {
      const icons = { single:'🛏️', double:'🛏️', suite:'👑', family:'👨‍👩‍👧' };
      wrap.innerHTML = currentRooms.map(r => {
        const label = r.room_type.charAt(0).toUpperCase() + r.room_type.slice(1);
        const price = parseFloat(r.price_per_night).toLocaleString('en-US', { minimumFractionDigits:0, maximumFractionDigits:0 });
        return `<div class="room-card" id="rc-${r.id}" onclick="selectRoom(${r.id})">
          <div class="room-card-icon">${icons[r.room_type] || '🛏️'}</div>
          <div class="room-card-info">
            <div class="room-card-name">${label} Room</div>
            <div class="room-card-cap">👥 Up to ${r.capacity} guest${r.capacity > 1 ? 's' : ''}</div>
          </div>
          <div class="room-card-price">
            <span class="price-amt">$${price}</span>
            <span class="price-unit">per night</span>
          </div>
          <div class="rc-check">✓</div>
        </div>`;
      }).join('');
      selectRoom(currentRooms[0].id);
    }
  } catch(e) {
    console.error('Rooms fetch failed:', e);
    wrap.innerHTML = `<div style="color:#f87171;font-size:.85rem;padding:.8rem;text-align:center">⚠ Could not reach API — check Django is running on :8000</div>`;
  }
  show('detail');
}

// ─── ROOM SELECTION ───
function selectRoom(id) {
  document.querySelectorAll('.room-card').forEach(c => c.classList.remove('selected'));
  const card = document.getElementById('rc-' + id);
  if (card) card.classList.add('selected');
  document.getElementById('b-room').value = id;
  updateSummary();
}

function updateSummary() {
  const roomId   = parseInt(document.getElementById('b-room').value);
  const checkIn  = document.getElementById('b-checkin').value;
  const checkOut = document.getElementById('b-checkout').value;
  const summary  = document.getElementById('booking-summary');
  if (!summary) return;
  if (!roomId || !checkIn || !checkOut || checkOut <= checkIn) {
    summary.classList.add('hidden'); return;
  }
  const room = currentRooms.find(r => r.id === roomId);
  if (!room) { summary.classList.add('hidden'); return; }
  const nights = (new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24);
  const total  = nights * parseFloat(room.price_per_night);
  document.getElementById('bs-nights').textContent    = nights;
  document.getElementById('bs-room-name').textContent = room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1);
  document.getElementById('bs-total').textContent     = '$' + total.toLocaleString('en-US', { maximumFractionDigits:0 });
  summary.classList.remove('hidden');
}

// ─── BOOKING ───
async function confirmBooking() {
  const roomId   = document.getElementById('b-room').value;
  const checkIn  = document.getElementById('b-checkin').value;
  const checkOut = document.getElementById('b-checkout').value;

  if (!roomId)              { showResult('error', 'Please select a room.'); return; }
  if (!checkIn || !checkOut){ showResult('error', 'Please select check-in and check-out dates.'); return; }
  if (checkOut <= checkIn)  { showResult('error', 'Check-out must be after check-in.'); return; }

  const token = localStorage.getItem('aura_token');
  if (!token) {
    showResult('error', 'You need to sign in first. Redirecting…');
    setTimeout(() => {
      const prompt = document.getElementById('login-prompt');
      if (prompt) prompt.style.display = 'block';
      show('login');
    }, 1200);
    return;
  }

  const btn = document.getElementById('book-btn');
  btn.innerHTML = '<span style="display:inline-block;width:14px;height:14px;border:2px solid rgba(0,0,0,.3);border-top-color:#000;border-radius:50%;animation:spin .8s linear infinite"></span> Processing…';
  btn.disabled  = true;

  try {
    const response = await fetch(`${API_BASE}/api/bookings/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ room: parseInt(roomId), check_in: checkIn, check_out: checkOut })
    });
    const data = await response.json();

    if (response.status === 401) {
      localStorage.removeItem('aura_token');
      showResult('error', `Session expired. Please <a href="#" onclick="show('login')" style="color:var(--gold)">sign in again</a>.`);
    } else if (!response.ok) {
      showResult('error', JSON.stringify(data));
    } else {
      const nights = (new Date(checkOut) - new Date(checkIn)) / (1000*60*60*24);
      const room   = currentRooms.find(r => r.id === parseInt(roomId));
      const rName  = room ? (room.room_type.charAt(0).toUpperCase() + room.room_type.slice(1) + ' Room') : 'Room';
      showResult('success', `✦ Reservation Confirmed!<br>
        <strong style="color:var(--gold2)">${currentHotel.name} · ${rName}</strong><br>
        ${checkIn} → ${checkOut} · ${nights} night${nights !== 1 ? 's' : ''}<br>
        <span style="font-size:1.1rem;font-family:'Playfair Display',serif;color:var(--gold)">Total: $${parseFloat(data.total_price||0).toLocaleString()}</span>`);
      document.getElementById('b-checkin').value = '';
      document.getElementById('b-checkout').value = '';
      document.getElementById('booking-summary').classList.add('hidden');
      toast('Reservation confirmed! 🎉');
    }
  } catch(e) {
    showResult('error', 'Network error. Is Django running on port 8000?');
  }

  btn.innerHTML = '<span>✦</span> Confirm Reservation';
  btn.disabled  = false;
}

function showResult(type, html) {
  document.getElementById('book-result').innerHTML = `<div class="result-msg ${type}">${html}</div>`;
}

// ─── PROFILE ───
async function loadProfile() {
  const token = localStorage.getItem('aura_token');
  if (!token || !loggedUser) { show('login'); return; }

  // Fill header
  const initials = loggedUser.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
  document.getElementById('profile-initials').textContent = initials;
  document.getElementById('profile-name').textContent     = loggedUser.name;
  document.getElementById('profile-email').textContent    = loggedUser.email;

  // Load bookings
  const listEl = document.getElementById('profile-bookings');
  listEl.innerHTML = '<div class="room-loading" style="justify-content:flex-start;padding:1rem 0">Loading your bookings…</div>';
  try {
    const res  = await fetch(`${API_BASE}/api/bookings/`, { headers: { 'Authorization': 'Bearer ' + token } });
    if (!res.ok) throw new Error();
    const data = await res.json();
    const bookings = Array.isArray(data) ? data : (data.results || []);
    if (!bookings.length) {
      listEl.innerHTML = `<div style="text-align:center;padding:3rem;color:var(--text3)">
        <div style="font-size:2rem;margin-bottom:.8rem">🏨</div>
        <div>No bookings yet. <a href="#" onclick="show('hotels')" style="color:var(--gold)">Browse hotels</a></div>
      </div>`;
    } else {
      listEl.innerHTML = bookings.map(b => {
        const statusClass = { confirmed:'status-confirmed', pending:'status-pending', cancelled:'status-cancelled' }[b.status] || 'status-pending';
        const nights = b.check_in && b.check_out
          ? Math.round((new Date(b.check_out) - new Date(b.check_in)) / (1000*60*60*24)) : '—';
        return `<div class="booking-item">
          <div>
            <div style="font-size:.9rem;font-weight:500;margin-bottom:.3rem">Booking #${b.id}</div>
            <div style="font-size:.8rem;color:var(--text3)">Room ID: ${b.room} · ${nights} night${nights !== 1 ? 's' : ''}</div>
            <div style="font-size:.8rem;color:var(--text2);margin-top:.2rem">${b.check_in} → ${b.check_out}</div>
          </div>
          <div style="text-align:right">
            <span class="booking-status ${statusClass}">${b.status}</span>
            <div style="font-family:'Playfair Display',serif;font-size:1.1rem;color:var(--gold);margin-top:.5rem">$${parseFloat(b.total_price||0).toLocaleString()}</div>
          </div>
        </div>`;
      }).join('');
    }
  } catch {
    listEl.innerHTML = `<div style="color:#f87171;padding:1rem">Could not load bookings.</div>`;
  }
}

// ─── AUTH ───
function switchTab(tab) {
  document.getElementById('form-login').style.display    = tab === 'login' ? 'block' : 'none';
  document.getElementById('form-register').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-reg').classList.toggle('active', tab === 'register');
}

async function doLogin() {
  const email = document.getElementById('l-email').value.trim();
  const pass  = document.getElementById('l-pass').value;
  const err   = document.getElementById('login-err');
  err.textContent = '';
  if (!email || !pass) { err.textContent = 'Please fill in all fields.'; return; }
  try {
    const res  = await fetch(`${API_BASE}/api/users/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: email, password: pass })
    });
    const data = await res.json();
    if (!res.ok) { err.textContent = data.detail || 'Invalid credentials.'; return; }
    localStorage.setItem('aura_token', data.access);
    const name = email.split('@')[0];
    loggedUser = { email, name };
    localStorage.setItem('aura_user', JSON.stringify(loggedUser));
    updateAuthUI();
    const prompt = document.getElementById('login-prompt');
    if (prompt) prompt.style.display = 'none';
    show('home');
    toast('Welcome back, ' + name + '!');
  } catch(e) { err.textContent = 'Network error. Is Django running?'; }
}

async function doRegister() {
  const name  = document.getElementById('r-name').value.trim();
  const email = document.getElementById('r-email').value.trim();
  const pass  = document.getElementById('r-pass').value;
  const err   = document.getElementById('reg-err');
  err.textContent = '';
  if (!name || !email || !pass) { err.textContent = 'Please fill in all fields.'; return; }
  if (pass.length < 8) { err.textContent = 'Password must be at least 8 characters.'; return; }
  try {
    const res = await fetch(`${API_BASE}/api/users/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: email, email, password: pass, first_name: name })
    });
    const data = await res.json();
    if (!res.ok) { err.textContent = JSON.stringify(data); return; }
    // Auto-login
    const loginRes  = await fetch(`${API_BASE}/api/users/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: email, password: pass })
    });
    const loginData = await loginRes.json();
    if (loginData.access) localStorage.setItem('aura_token', loginData.access);
    loggedUser = { email, name };
    localStorage.setItem('aura_user', JSON.stringify(loggedUser));
    updateAuthUI();
    show('home');
    toast('Account created! Welcome, ' + name + '!');
  } catch(e) { err.textContent = 'Network error. Is Django running?'; }
}

function logout() {
  loggedUser = null;
  localStorage.removeItem('aura_token');
  localStorage.removeItem('aura_user');
  updateAuthUI();
  toast('Signed out successfully.');
}

function updateAuthUI() {
  const area = document.getElementById('nav-auth-area');
  if (loggedUser) {
    const initials = loggedUser.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
    area.innerHTML = `<div class="nav-user">
      <div class="avatar">${initials}</div>
      <span>${loggedUser.name.split(' ')[0]}</span>
      <button onclick="show('profile')" style="font-size:.7rem;color:var(--gold);padding:.3rem .7rem;border:1px solid var(--border2);border-radius:50px;margin-left:.3rem">My Bookings</button>
      <button onclick="logout()" style="font-size:.7rem;color:var(--text3);padding:.3rem .7rem;border:1px solid var(--border);border-radius:50px">Logout</button>
    </div>`;
  } else {
    area.innerHTML = `<button class="nav-btn" onclick="show('login')">Sign In</button>`;
  }
}

// ─── TOAST ───
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ─── INIT ───
document.addEventListener('change', function(e) {
  if (e.target.id === 'b-checkin') {
    const out = document.getElementById('b-checkout');
    out.min = e.target.value;
    if (out.value <= e.target.value) out.value = '';
    updateSummary();
  }
  if (e.target.id === 'b-checkout') updateSummary();
});

document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  renderHomeHotels();
  renderOfferHotels();
  const d = new Date();
  d.setDate(d.getDate() + 5);
  const dateEl = document.getElementById('s-date');
  if (dateEl) dateEl.value = d.toISOString().split('T')[0];
});
