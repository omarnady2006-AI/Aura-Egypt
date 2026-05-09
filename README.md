# Aura Egypt 🏨

A hotel booking web app for Egypt — Django REST API backend with a vanilla JS frontend.

## Architecture

```mermaid
flowchart LR
    Browser["Browser\nport 5500"] -->|HTTP + JWT| API["Django REST API\nport 8000"]
    API --> Users["users"]
    API --> Hotels["hotels"]
    API --> Rooms["rooms"]
    API --> Bookings["bookings"]
    API --> Reviews["reviews"]
    API --> Discounts["discounts"]
    Users & Hotels & Rooms & Bookings & Reviews & Discounts --> DB[(SQLite)]
```

---

## Screenshots

![Home](docs/home.png)

![Hotels](docs/hotels.png)

![Booking](docs/booking.png)

![My Bookings](docs/my_bookings.png)

![Offers](docs/offers.png)

---

## Getting Started

**Requirements:** Python 3.11+

```bash
git clone https://github.com/your-username/aura-egypt.git
cd aura-egypt
python main.py
```

That's it. `main.py` installs dependencies, runs migrations, seeds the database, and starts both servers:

- API → http://localhost:8000
- Frontend → http://localhost:5500

---

## API

All endpoints require a JWT `Bearer` token except register and login.

| Endpoint | Description |
|---|---|
| `POST /api/users/register/` | Register |
| `POST /api/users/login/` | Login — returns access + refresh tokens |
| `POST /api/users/token/refresh/` | Refresh access token |
| `GET /api/users/profile/` | Current user profile |
| `GET/POST /api/hotels/` | List or create hotels |
| `GET/PUT/DELETE /api/hotels/{id}/` | Hotel detail |
| `GET/POST /api/rooms/` | List or create rooms |
| `GET/PUT/DELETE /api/rooms/{id}/` | Room detail |
| `GET/POST /api/bookings/` | My bookings or create one |
| `GET/PUT/DELETE /api/bookings/{id}/` | Booking detail |
| `GET/POST /api/reviews/` | Reviews |
| `GET/POST /api/discounts/` | Discount codes |

Write operations on hotels, rooms, and discounts are restricted to `admin` users.

---

## Stack

- **Backend** — Django 4.2, Django REST Framework, SimpleJWT, django-cors-headers
- **Frontend** — HTML, CSS, vanilla JS (served on port 5500)
- **Database** — SQLite
- **Auth** — JWT (access: 1 day, refresh: 7 days)

---

## Project Structure

```
Aura/
├── main.py             # starts everything
├── requirements.txt
└── src/
    ├── aura_egypt/     # settings, root URLs
    ├── users/          # auth, custom user model (roles: customer | admin)
    ├── hotels/         # hotel listings
    ├── rooms/          # room inventory (single, double, suite, family)
    ├── bookings/       # reservations (pending → confirmed | cancelled)
    ├── reviews/        # hotel reviews, 1–5 stars
    ├── discounts/      # promo codes with date validity
    ├── core/           # shared permissions
    ├── fixtures/       # seed data (hotels.json, rooms.json)
    └── ui/             # static frontend (index.html, index.css, index.js)
```
