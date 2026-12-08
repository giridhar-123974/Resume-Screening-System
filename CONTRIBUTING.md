# Contributing to TalentLens AI

Thank you for your interest in contributing to TalentLens AI!

## Development Workflow

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Follow the repository structure:
   - Frontend components, routes, and client helpers live under `src/`.
   - FastAPI routers, core config/security/database, services, and tests live under `python/app/` and `python/tests/`.
3. Keep environment secrets out of version control (`.env` and `python/.env` are gitignored; update `.env.example` / `python/.env.example` when adding new settings).

## Verification Before Opening a Pull Request

Run both backend and frontend checks locally:

```bash
# Backend tests
cd python
venv\Scripts\python.exe -u tests/test_api.py

# Frontend type-check & production build
cd ..
npm run typecheck
npm run build
```

## Code Standards

- Use TypeScript strict typing (`npm run typecheck` must pass with zero errors).
- Keep FastAPI endpoints modular inside `python/app/routers/` and business logic inside `python/app/services/`.
- Add or update unit/integration tests in `python/tests/test_api.py` when adding or modifying backend endpoints.
