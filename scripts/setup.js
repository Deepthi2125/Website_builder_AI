#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => resolve(answer.trim()));
  });
}

async function main() {
  console.log("\nAI Website Builder - Environment Setup\n");
  console.log(
    "Enter your API keys (press Enter to skip and edit .env.local later):\n"
  );

  const geminiKey = await question(
    "Gemini API Key (https://aistudio.google.com/apikey): "
  );
  const supabaseUrl = await question(
    "Supabase URL (https://supabase.com → Project → Settings → API): "
  );
  const supabaseAnonKey = await question("Supabase Anon Key: ");

  const envContent = [
    "# Gemini API",
    `GEMINI_API_KEY=${geminiKey || "your_gemini_api_key"}`,
    "",
    "# Supabase",
    `NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl || "your_supabase_project_url"}`,
    `NEXT_PUBLIC_SUPABASE_ANON_KEY=${
      supabaseAnonKey || "your_supabase_anon_key"
    }`,
  ].join("\n");

  const envPath = path.join(process.cwd(), ".env.local");
  fs.writeFileSync(envPath, envContent, "utf8");

  console.log(`\n✓ Created ${envPath}`);
  console.log("Run 'npm run dev' to start the development server.\n");

  rl.close();
}

main().catch(console.error);
