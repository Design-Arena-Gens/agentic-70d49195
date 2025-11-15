## System Companion Agent

A function-driven personal AI agent that understands your local workspace and captures reminders right from the browser interface. No external LLM calls—everything runs inside this Next.js app.

### Feature Highlights
- Inspect live system metrics such as hostname, CPU model, load averages, and memory.
- Explore the project directory tree and read file contents safely within the workspace sandbox.
- Log lightweight reminders that persist during the session.

### Run Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to chat with the agent. Each instruction is sent to `/api/agent`, which selects the best capability and returns a structured reply (with optional metadata for richer UI cards).

### Production Build

```bash
npm run build
npm start
```

The production output is optimized for deployment on Vercel.

