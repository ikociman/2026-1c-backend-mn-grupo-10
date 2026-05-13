# Agent Instructions

This file contains crucial context for AI agents working in this repository. 

## Workflow & Git
- **GitFlow**: The main working branch is `develop`. Feature branches branch off `develop` and must be merged back into `develop`. `main` is strictly for deliveries/releases.

## Commands
- **Dev Server**: `npm run dev` (uses `node --watch`)
- **Tests**: `npm run test` (runs Jest tests located in `test/`)
- **Start**: `npm run start`

## Architecture & Domain Rules
- **Anemic Domain**: The project uses an anemic domain model (`src/domain`).
- **Services**: The `Service` layer (`src/service`) orchestrates use cases and executes business logic.
- **Appointments Rules**:
  - `DELETE` is treated as a state change (soft delete), not a hard deletion.
  - `CANCELED` state cannot be applied via `PATCH`; it must be handled via `DELETE`.
  - `AVAILABLE` state is not available for assignment directly.
  - Cost of appointments is denormalized to maintain a consistent history.
- **Validations**: Appointment validation logic is placed externally in Repository/Service layers for readability, not directly in endpoints.
