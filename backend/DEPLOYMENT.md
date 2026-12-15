# ZeroWasteX deployment

## Account service

Use the backend directory on Render. Install dependencies with `python -m pip install -r requirements.txt` and start with `gunicorn app:app`. Use `/health/` for liveness. The health endpoint does not test a database write.

| Variable | Purpose |
| --- | --- |
| SECRET_KEY | Generate once with `python -c "import secrets; print(secrets.token_hex(32))"` and store privately. The fallback changes on process restart. |
| USE_MEMORY_STORAGE | Set to false for persistent accounts. Memory mode is process-local and loses writes on restart. |
| MONGO_URI | Private MongoDB connection string for the foodbridge database. Verify access and backups before switching. |
| SEED_SAMPLE_DATA | Keep false on shared MongoDB. Enable only for an isolated test database. |
| CORS_ORIGINS | Comma-separated frontend origins, including https://zero-waste-x.vercel.app |

Deploy the tested main revision and check for version 2.0. Test with two fictional accounts on staging. Publish as one user, request as the second, verify duplicate claims fail, and confirm only the requester can finish. Restart staging and verify the records remain. Never switch an existing account database without a backup and migration plan.

## Demo service

Run `node demo/server.mjs` from the repository root on Node 22.13 or newer. Use a single replica, mount a persistent volume at `/data`, set `DB_PATH=/data/rescue.sqlite` and expose port 8080. Check `/health`. The running Railway instance uses a pinned server source revision and SHA-256 verification. Update both together for a new server release. New demo hosts must also update the origin allowlist in the server.

## Frontend

Use Vercel with root `frontend`, build command `npm run build` and output folder `dist`. Set `VITE_API_BASE_URL` to the account API origin and `VITE_BOARD_URL` to the demo API URL including `/board`. These values are public. Never put private credentials in frontend variables.

Test direct navigation to `/demo` and `/login` after deploying. A successful Vercel build only confirms the frontend release. Verify both API services separately.
