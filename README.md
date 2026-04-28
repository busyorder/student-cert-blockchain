# Student Certificate Validation on Ethereum Blockchain

This repository is a ready-to-run scaffold for a student certificate registry on Ethereum using Truffle + Ganache, a Node.js backend (optional), and a React frontend.

## What is included
- `contracts/CertRegistry.sol` — Solidity smart contract
- `migrations/` & `truffle-config.js` — Truffle deployment
- `build/CertABI.json` — crafted ABI for frontend/backend interactions (replace with real ABI after compile if desired)
- `backend/` — Node/Express backend to issue & verify certificates
- `frontend/` — React frontend using Web3.js
- `.env` files in backend and frontend pre-filled with values you provided
- VS Code recommendations

## Quick setup (local dev)
1. Install dependencies:
   - Install [Ganache](https://trufflesuite.com/ganache/) and [Truffle](https://www.trufflesuite.com/truffle).
   - In project root: `npm install -g truffle` (if not installed)
2. Compile & migrate:
   - Start Ganache (GUI or `npx ganache-cli -p 7545`)
   - `truffle compile`
   - `truffle migrate --network development`
   - Copy deployed contract address from the migration output.
3. Configure backend (already pre-filled with values you provided):
   - `cd backend`
   - `npm install`
   - `node index.js` (server listens on PORT from backend/.env)
4. Configure frontend (already pre-filled):
   - `cd frontend`
   - `npm install`
   - `npm start`

## Notes
- The backend `.env` contains the PRIVATE_KEY you supplied — this is only for local development and testing. **Do not** use this key on mainnet or share it publicly.
- The included ABI matches the contract interface. For maximum accuracy, replace `build/CertABI.json` and `frontend/src/CertABI.json` with the ABI from `build/contracts/CertRegistry.json` after compiling with Truffle.
- Do NOT commit private keys to repositories.

---
Generated/updated: 2025-09-16T07:43:34.484443 UTC
