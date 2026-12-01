# Structure Steering — DeadFeed

## Repository layout
```
deadfeed/
├── .kiro/
│   ├── specs/deadfeed/        # requirements.md, design.md, tasks.md
│   ├── steering/              # product.md, tech.md, structure.md (this file)
│   └── hooks/                 # *.kiro.hook agent hooks
├── index.html                 # app shell (Vite entry)
├── src/
│   ├── main.js                # bootstrap + event wiring
│   ├── feeds.js               # fetch fallback chain + RSS/Atom parsing
│   ├── store.js               # localStorage state load/save/mutate
│   ├── river.js               # merge, dedupe, sort, render the river
│   └── style.css              # graveyard theme
├── package.json
├── vite.config.js
├── README.md
├── LICENSE
└── BUILD_LOG.md               # honest record of how the build happened
```

## Rules
- `.kiro/` is committed and must NEVER be added to `.gitignore` — the
  hackathon requires it visible in the public repo.
- Specs are written before the code they describe. When implementation
  diverges from the spec, update the spec in the same change and note it in
  `tasks.md`.
- `index.html` stays a thin shell: header, add-feed form, river container,
  graveyard sidebar. All dynamic rendering happens in `src/river.js`.
- Keep the demo path sacred: if a change risks breaking "paste URL → items
  appear in time order", the change waits.
