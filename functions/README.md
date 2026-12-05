# Text Shield AI answers (`ask` function)

The chat in the bottom right corner answers questions from `knowledge.txt`, which `npm run kb` builds from
`src/data/kb.ts` (site facts plus the customer safe parts of Jason's onboarding) and the starter blog guides.
It is built and tested, but switched off: until it is live, the chat uses the site's built in quick answers.

- Model: `claude-opus-5-5`, effort `low`, short answers (1 to 3 sentences), with the server side refusal
  fallback turned on. Claude Haiku 5.5 would cost less per answer; that is Ben's call.
- Rules baked into the prompt: no prices, no response times, no guarantees, no insured/permitted/code claims,
  no "cheapest", no competitor talk, no DIY panel work, no customer details, no dashes, 911 first for sparks
  or smoke.
- Limits: requests only from the Shield site, 20 questions per visitor per 10 minutes, 300 per instance per
  hour, at most 2 instances.
- Tests (offline, no key needed): `cd functions && npm test`

## Switching it on (Ben does steps 1 to 4 himself)

1. Put the Firebase project `shield-electrical-az` on the Blaze (pay as you go) plan. Functions need it.
2. Create an API key in the Claude Console (console.anthropic.com, API keys). Keep it out of chat and code.
3. From `shield/site`, store it as a secret. The command asks for the value; paste it there:
   `npx firebase-tools functions:secrets:set ANTHROPIC_API_KEY --project shield-electrical-az`
4. Deploy the function (this rebuilds `knowledge.txt` first):
   `npx firebase-tools deploy --only functions --project shield-electrical-az`
5. Then ask Claude to switch the chat on. That change adds this rewrite to `firebase.json` (before the blog
   rewrite) and sets `data-ai-endpoint="/api/ask"` in `src/components/Dispatch.astro`:
   `{ "source": "/api/ask", "function": { "functionId": "ask", "region": "us-central1" } }`
   The rewrite is not in `firebase.json` yet on purpose: GitHub deploys hosting only, and a rewrite to a
   function that does not exist yet could break that deploy.

After editing the site's facts, run `npm run kb` and redeploy the function so the chat knows the change.
