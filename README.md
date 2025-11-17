# Badger Cards Test App

Multiplayer code-breaking game with FastAPI backend and Expo mobile app.

## 🎮 Game Overview

Badger Cards Test App is a code-breaking game where:
- **Player 1** creates a game and sets a 4-digit secret code (digits can repeat)
- **Player 2** joins the game and tries to guess the code
- Each guess receives feedback:
  - **Well-placed**: Correct digit in correct position
  - **Misplaced**: Correct digit in wrong position
- Game ends when:
  - Player 2 guesses correctly (4 well-placed) - **Victory**
  - Maximum 5 attempts reached without guessing - **Defeat**

## 🏗️ Architecture

```
┌─────────────────┐
│  Expo Mobile    │
│   (Frontend)    │
└────────┬────────┘
         │ REST API
         ▼
┌─────────────────┐
│  FastAPI        │
│   (Backend)     │
└────┬───────┬────┘
     │       │
     ▼       ▼
┌─────┐   ┌──────────┐
│Redis│   │PostgreSQL│
└─────┘   └──────────┘
Active     History
Games      Storage
```

### Tech Stack

**Backend:**
- **FastAPI**: Modern async Python web framework
- **Pydantic**: Data validation and serialization
- **SQLAlchemy 2.0**: Async ORM for PostgreSQL
- **Redis**: In-memory store for active games
- **PostgreSQL**: Persistent storage for game history
- **Uvicorn**: ASGI server

**Frontend:**
- **Expo**: React Native framework
- **TypeScript**: Type safety
- **React Navigation**: Tab and Stack navigation

## 📁 Project Structure

```
badger-cards-test/
├── backend/           # FastAPI application
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── routers/   # API endpoints
│   │   │       ├── services/  # Business logic
│   │   │       └── schemas.py  # Pydantic schemas
│   │   ├── core/      # Core functionality
│   │   │   ├── config.py      # Configuration
│   │   │   ├── database.py    # PostgreSQL setup
│   │   │   ├── redis_client.py # Redis setup
│   │   │   └── models.py      # SQLAlchemy models
│   │   └── main.py    # FastAPI app
│   ├── tests/         # Test suite
│   │   ├── conftest.py # Pytest fixtures
│   │   └── test_game_service.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── mobile/            # Expo React Native app
│   ├── screens/       # App screens
│   ├── components/    # React components
│   ├── api.ts         # API client
│   ├── types.ts       # TypeScript types
│   ├── config.ts      # App config
│   └── AppWithNavigation.tsx # Main app
├── docker-compose.yml
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Python 3.11+
- Node.js 18+
- Expo CLI (for mobile)

### Option 1: Docker (Recommended)

1. **Start all services:**
```bash
docker-compose up -d
```

This starts:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`
- Backend API on `http://localhost:8000`

2. **Start mobile app:**
```bash
cd mobile
npm install
npm start
```

Then press `i` for iOS or `a` for Android.

3. **Check API docs:**
Open `http://localhost:8000/docs` for interactive Swagger documentation.

### Option 2: Manual Setup

1. **Install PostgreSQL and Redis locally**

2. **Setup backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. **Configure environment variables:**
Copy `backend/.env.example` to `backend/.env` and update if needed:
```bash
cp backend/.env.example backend/.env
```

Default values:
```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/badger_cards
REDIS_URL=redis://localhost:6379/0
ENVIRONMENT=development
CORS_ORIGINS=http://localhost:8081,http://localhost:19006
```

4. **Run backend:**
```bash
uvicorn app.main:app --reload
```

5. **Start mobile app:**
```bash
cd mobile
npm install
npm start
```

## 📱 Mobile App Configuration

### Android Network Setup

For Android emulators, the app automatically uses `http://10.0.2.2:8000` (maps to host machine's localhost).

For physical Android devices, update `mobile/config.ts`:
```typescript
// Replace with your computer's local IP
return 'http://192.168.1.XXX:8000';
```

### iOS Network Setup

iOS Simulator uses `http://localhost:8000` by default.

## 🎯 Game Flow

### Player Roles

- **Creator**: Creates a game and sets the secret code. Can join as Spectator to watch the game.
- **Guesser**: First player to join as "Guesser" can make guesses. Only one Guesser per game.
- **Spectator**: Any player can join as Spectator to watch the game progress. Unlimited spectators.

### Game States

1. **waiting**: Game created, waiting for a Guesser to join
2. **active**: Guesser has joined, game in progress
3. **completed**: Game finished (code guessed or game ended)

### Complete Flow

1. **Player 1** creates a game with a 4-digit secret code
2. **System** generates unique `game_id` and stores game in Redis
3. **Player 1** can join as Spectator or Guesser (if no one else has joined)
4. **Player 2** joins using `game_id` as Guesser or Spectator
5. **Guesser** makes guesses and receives feedback:
   - `well_placed`: correct digits in correct positions
   - `misplaced`: correct digits in wrong positions
6. **Spectators** see all guesses in real-time via polling
7. Game ends when:
   - Guesser guesses correctly (all 4 well-placed) - **Victory**
   - Maximum attempts (5) reached without guessing - **Defeat**
8. Completed game moves from Redis to PostgreSQL history

## 📡 API Endpoints

### Authentication

All endpoints require `X-Player-ID` header:
```http
X-Player-ID: <unique-player-id>
```

The mobile app automatically generates and stores a player ID.

### Create Game

```http
POST /api/v1/games
Content-Type: application/json
X-Player-ID: <player-id>

{
  "secret_code": [1, 2, 3, 4]
}

Response:
{
  "game_id": "abc123xyz",
  "status": "waiting"
}
```

### Join Game

```http
POST /api/v1/games/{game_id}/join
Content-Type: application/json
X-Player-ID: <player-id>

{
  "role": "guesser"  // or "spectator"
}

Response:
{
  "game_id": "abc123xyz",
  "status": "active",
  "message": "Joined as guesser",
  "role": "guesser"
}
```

### Make Guess

```http
POST /api/v1/games/{game_id}/guess
Content-Type: application/json
X-Player-ID: <player-id>

{
  "guess": [1, 2, 3, 4]
}

Response:
{
  "guess": [1, 2, 3, 4],
  "result": {
    "well_placed": 2,
    "misplaced": 1
  },
  "is_correct": false,
  "status": "active"
}
```

**Note**: Only the Guesser can make guesses. Backend validates this.

### Get Game Status

```http
GET /api/v1/games/{game_id}
X-Player-ID: <player-id>

Response:
{
  "game_id": "abc123xyz",
  "status": "active",
  "attempts": [
    {
      "guess": [1, 2, 3, 4],
      "well_placed": 2,
      "misplaced": 1
    }
  ],
  "total_attempts": 1,
  "player_role": "guesser",
  "creator_id": "player-1-id",
  "guesser_id": "player-2-id",
  "secret_code": [1, 2, 3, 4]  // Only for creator or completed games
}
```

### Get All Games (Active + History)

```http
GET /api/v1/games/history/list?limit=10
X-Player-ID: <player-id>

Response:
[
  {
    "id": "abc123xyz",
    "status": "completed",
    "is_active": false,
    "total_attempts": 5,
    "created_at": "2025-11-17T10:00:00",
    "completed_at": "2025-11-17T10:05:00"
  },
  {
    "id": "xyz789abc",
    "status": "active",
    "is_active": true,
    "total_attempts": 2,
    "created_at": "2025-11-17T11:00:00"
  }
]
```

### Get Game History (Completed Only)

```http
GET /api/v1/games/history/list?limit=10
X-Player-ID: <player-id>

Response:
[
  {
    "id": "abc123xyz",
    "secret_code": [1, 2, 3, 4],
    "attempts": [...],
    "status": "completed",
    "created_at": "2025-11-17T10:00:00",
    "completed_at": "2025-11-17T10:05:00",
    "total_attempts": 5
  }
]
```

## 🗄️ Data Storage

### Redis (Active Games)

- **Key Pattern**: `game:{game_id}`
- **TTL**: Deleted immediately after completion
- **Stores**: secret_code, attempts, status, creator_id, guesser_id, timestamps
- **Sets**: `game:{game_id}:spectators` - list of spectator player IDs

### PostgreSQL (History)

- **Table**: `games`
- **Stores**: Completed games with full attempt history
- **Auto-created**: On backend startup via SQLAlchemy

## 🧮 Game Logic

The code-breaking algorithm:

```python
def check_guess(guess: list[int], secret_code: list[int]) -> dict:
    # First pass: count exact matches (well-placed)
    # Second pass: count misplaced digits
    # Each digit counted only once
    return {"well_placed": int, "misplaced": int}
```

**Example:**
```
Secret: [1, 2, 3, 4]
Guess:  [1, 3, 2, 5]
Result: well_placed=1, misplaced=2
        (1 is well-placed, 2 and 3 are misplaced, 5 is wrong)
```

**Complexity**: O(n²) where n=4, so O(1) in practice.

## 🚢 Deployment to Render

### Step 1: Setup PostgreSQL

1. Go to Render Dashboard → New → PostgreSQL
2. Configure:
   - Name: `badger-cards-db`
   - Database: `badger_cards`
   - Region: Choose closest to your users
   - Plan: Free tier is fine for testing
3. Save the **Internal Database URL**

### Step 2: Setup Redis

1. Go to Render Dashboard → New → Redis
2. Configure:
   - Name: `badger-cards-redis`
   - Region: Same as PostgreSQL
   - Plan: Free tier
   - Max Memory Policy: `allkeys-lru`
3. Save the **Internal Redis URL**

### Step 3: Deploy Backend

1. Push your code to GitHub
2. Go to Render Dashboard → New → Web Service
3. Connect your GitHub repository
4. Configure:
   - **Name**: `badger-cards-api`
   - **Region**: Same as database
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

5. Add Environment Variables:
   ```
   DATABASE_URL: <Internal Database URL from Step 1>
   REDIS_URL: <Internal Redis URL from Step 2>
   ENVIRONMENT: production
   CORS_ORIGINS: https://your-expo-app-url.com
   ```

6. Click "Create Web Service"

### Step 4: Update Mobile App

Update `mobile/config.ts`:
```typescript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:8000'  // or 'http://10.0.2.2:8000' for Android
  : 'https://badger-cards-api.onrender.com';
```

### Important Notes

- **Free Tier**: Services spin down after 15 minutes of inactivity
- **First Request**: May be slow (~30 seconds) after spin-down
- **Internal URLs**: Use Internal Database/Redis URLs for better performance

## 🛠️ Development Tips

### Common Commands

```bash
# Start with Docker
docker-compose up

# Stop Docker services
docker-compose down

# View logs
docker-compose logs -f backend

# Access Redis CLI
docker exec -it badger_cards_redis redis-cli

# Access PostgreSQL
docker exec -it badger_cards_postgres psql -U postgres -d badger_cards

# Run backend tests
cd backend
pytest tests/

# Or run specific test file
pytest tests/test_game_service.py

# Run with coverage
pytest tests/ --cov=app --cov-report=html
```

### Testing the API

1. **Swagger UI**: Open `http://localhost:8000/docs`
2. **Test Script**: Run `python backend/test_api.py`
3. **cURL Examples**:
```bash
# Create a game
curl -X POST http://localhost:8000/api/v1/games \
  -H "Content-Type: application/json" \
  -H "X-Player-ID: test-player-1" \
  -d '{"secret_code": [1, 2, 3, 4]}'

# Join the game
curl -X POST http://localhost:8000/api/v1/games/{game_id}/join \
  -H "Content-Type: application/json" \
  -H "X-Player-ID: test-player-2" \
  -d '{"role": "guesser"}'

# Make a guess
curl -X POST http://localhost:8000/api/v1/games/{game_id}/guess \
  -H "Content-Type: application/json" \
  -H "X-Player-ID: test-player-2" \
  -d '{"guess": [1, 2, 3, 5]}'
```

## 🐛 Troubleshooting

### Port already in use
```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9
```

### Database connection error
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Restart database
docker-compose restart postgres
```

### Redis connection error
```bash
# Check if Redis is running
docker ps | grep redis

# Restart Redis
docker-compose restart redis
```

### Android network error
- Ensure backend is running
- For emulator: Use `http://10.0.2.2:8000` (already configured)
- For physical device: Update `mobile/config.ts` with your computer's IP

### Game not found after completion
- Completed games are moved from Redis to PostgreSQL
- Backend automatically checks PostgreSQL if game not found in Redis
- Mobile app handles this gracefully

## 📊 Key Design Decisions

1. **Redis for Active Games**: Fast read/write, automatic cleanup
2. **PostgreSQL for History**: Permanent storage, complex queries
3. **REST API (no WebSockets)**: Turn-based game, polling is sufficient
4. **Stateless API**: Horizontal scaling, no session management
5. **Role-based Access**: Backend validates roles, frontend reacts to responses
6. **Player ID in Header**: Anonymous authentication, no login required

## 🔒 Security Considerations

- ✅ CORS configured
- ✅ Input validation (Pydantic)
- ✅ SQL injection protected (SQLAlchemy ORM)
- ✅ Redis injection protected (parameterized queries)
- ✅ Role validation on backend

## 📈 Future Enhancements

- [ ] WebSocket support for real-time updates
- [ ] Leaderboard endpoint
- [ ] User profiles and authentication
- [ ] Rate limiting
- [ ] Push notifications
- [ ] Dark mode
- [ ] Animations and sound effects

## 📄 License

This project is for educational purposes.

---

**Enjoy playing Badger Cards Test App! 🎮**
