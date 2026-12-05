# Monivy + Moni AI

Moni can answer open-ended questions using an AI model, while the existing in-app shortcuts still read the live Monivy tracker and record expenses locally.

## 1. Requirements
- Node.js 20 or newer
- An OpenAI API key with API billing enabled

## 2. Setup
1. Extract this folder.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your secret API key after `OPENAI_API_KEY=` in `.env`.
6. Run `npm start`.
7. Open `http://localhost:3000` in Chrome or Edge.

Do not put your API key inside `index.html`, publish `.env`, or send it to anyone. The key stays on the server.

## 3. How it works
- Questions not handled by Monivy's local tracker actions are sent to `/api/moni-chat`.
- The server calls the OpenAI Responses API and returns the answer.
- The current tracker snapshot is provided so Moni can answer questions about the figures shown in the app.
- `store: false` is set for API responses. Your own server logs should also avoid storing personal questions or financial details.
- A small request limit is enabled to reduce accidental overuse.

## Important
AI answers can still be mistaken or out of date. No AI can promise a correct answer to absolutely every question. For live/current facts, this simple version does not include web search; Moni should say when it cannot verify a changing fact. API usage may incur charges.

## Troubleshooting
- If Moni says it cannot connect, make sure the server is running and you opened the app through `http://localhost:3000` rather than double-clicking `index.html`.
- If the server reports a missing key, check `.env` and restart the server.
- If the model name is not available to your API account, set `OPENAI_MODEL` in `.env` to a model your account can use.
