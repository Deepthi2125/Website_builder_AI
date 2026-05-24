# AI Website Builder

Build websites with AI. Describe your idea in natural language and get a live React app in seconds. Edit in the browser, chat with AI for changes, and export as ZIP.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **UI:** React 18 + MUI v6
- **AI:** Gemini API
- **Database:** Supabase
- **Code Preview:** Sandpack (CodeSandbox)
- **Deploy:** Vercel

## Setup for New Users

Follow these steps to run the project from scratch.

### Step 1: Clone and install

```bash
git clone <your-repo-url>
cd ai-website-builder
npm install
```

### Step 2: Get a Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **Create API Key**
4. Copy the key (starts with `AIza...`)

### Step 3: Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **New Project**
3. Choose a name, database password, and region
4. Wait for the project to be created

### Step 4: Get Supabase credentials

1. In your Supabase project, go to **Settings** (gear icon) → **API**
2. Copy **Project URL** (e.g. `https://xxxxx.supabase.co`)
3. Copy **Publishable key** (shown under "API Keys" – use the publishable key, not the secret)

### Step 5: Create the database table

1. In Supabase, go to **SQL Editor** in the left sidebar
2. Click **New query**
3. Open `supabase-schema.sql` in this project and copy its contents
4. Paste into the SQL Editor and click **Run**

### Step 6: Configure environment variables

Create a file named `.env.local` in the project root:

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in your values:

```
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_publishable_key_here
```

**Important:** Next.js loads env vars from `.env.local` (not `.env`).

### Step 7: Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Alternative: Interactive Setup

Instead of manually creating `.env.local`, you can run:

```bash
npm run setup
```

This will prompt you for each API key and create `.env.local` automatically.

## Project Structure

```
├── app/
│   ├── layout.jsx
│   ├── page.jsx
│   ├── theme.js
│   ├── workspace/[id]/page.jsx
│   └── api/
│       ├── ai-chat/route.js
│       ├── gen-code/route.js
│       └── enhance/route.js
├── components/
│   ├── Hero.jsx
│   ├── Workspace.jsx
│   ├── ChatPanel.jsx
│   ├── CodePanel.jsx
│   └── layout/Header.jsx
├── lib/
│   ├── supabase.js
│   └── gemini.js
├── prompts/
│   └── codeGen.js
└── scripts/
    └── setup.js
```

## Deploy to Vercel

1. Push to GitHub and connect the repo to Vercel
2. Add environment variables:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy

## License

MIT
