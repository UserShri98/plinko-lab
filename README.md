Architecture Overview

The project has a React (Vite) frontend and a Node.js (Express) backend with MongoDB.

The frontend talks to the backend using REST APIs.

Game flow:

Client calls /api/rounds/commit → server creates a hidden server seed and returns a commit hash.

Client calls /api/rounds/:id/start with client seed, drop column, and bet → server calculates the result.

Client calls /api/rounds/:id/reveal → server reveals the server seed so the round can be verified.

A separate /api/verify endpoint recomputes the result independently.

Main files

Backend: engine.js, prng.js, round.routes.js, Round.js

Frontend: Game.jsx, Verify.jsx, PlinkoCanvas.jsx

Deployment

Frontend: Vercel (Vite build)

Backend: Render (Node service with PORT and MONGO_URI)

CORS is enabled so the Vercel frontend can call the backend.

Fairness Spec (What’s Implemented)
Commit–Reveal

The server generates a serverSeed and nonce.

It stores them and shares only a commit hash (SHA256(serverSeed:nonce)) before the round.

After the round, the server reveals the seed so anyone can verify it.

Randomness & Determinism

A combined seed is created using
SHA256(serverSeed:clientSeed:nonce).

A deterministic PRNG (mulberry32) is used so the same inputs always produce the same result.

Plinko Logic

The board has 12 rows.

Each peg has a small left/right bias (around 0.4–0.6), generated deterministically.

The peg map is hashed and stored for integrity.

The ball moves left or right at each row based on the PRNG.

Final position decides the bin and payout.

Reproducibility

Peg bias values are rounded for stable hashing.

The same PRNG sequence is used every time, so results can always be replayed.

Where / How AI Was Used

AI was used to debug issues, refactor code, and improve clarity.

Helped with:

Fixing API route mismatches

Making the engine fully deterministic

Cleaning up frontend API calls

Improving UI and canvas visuals

The core design (commit-reveal, deterministic engine) was kept, but data structures and API responses were cleaned up and standardized.
