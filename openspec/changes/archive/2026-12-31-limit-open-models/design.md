## Decisions

- **47 models,** in one constant (`limits.ts`). The 41 vision models still fit.
- **The limit is where the open models are read from the page address,** so no way to open models can go around it.
- **The address of a link keeps what is left out** until models are added. After one is removed, the next one of the link
  takes its place.
- **Ticking stops at 47, not at what fits next to the open models,** because "Open only these" replaces them.
