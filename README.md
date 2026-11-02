# Trial and Run

A modular sandbox repository for UI components, data/ETL pipelines, and technical experiments.

## Repository Structure

- **`components/`** — Reusable UI and functional components with dedicated documentation.
- **`pipelines/`** — Data processing, ETL pipelines, and automation workflows.
- **`experiments/`** — Isolated spikes, proof-of-concepts, and scratchpads.
- **`shared/`** — Shared utilities, types, and helper scripts used across projects.
- **`docs/`** — Architecture notes, research summaries, and guides.

## Workflow

All changes are developed in dedicated feature branches and merged into `main`:
1. `git checkout main && git pull origin main`
2. `git checkout -b feat/<feature-name>`
3. Work, test, and commit: `git commit -m "feat(...): ..."`
4. Merge back into `main`.
