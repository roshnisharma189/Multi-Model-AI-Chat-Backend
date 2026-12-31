
## 🤖 Multi-Model AI Chat Backend (ChatGPT Clone)
A scalable Node.js, Express, and MongoDB REST API powered by OpenRouter for multi-model AI conversations. It solves MongoDB document size limits and high LLM token costs by separating users, chats, and messages into normalized collections and automatically summarizing older messages in the background. Secured with JWT httpOnly cookie authentication, bcrypt password hashing, Zod validation, and 5-hour per-user token quota rate limiting.




## 🛠️ Tech Stack
🖥️ Backend: Node.js (ES Modules), Express.js, REST API

🤖 AI Integration: OpenRouter SDK, Multi-Model LLM Support

📊 Database: MongoDB (Mongoose), Normalized 3-Collection Schema (User, Chat, Message), Compound Indexing

🧠 Context & Memory: Background Rolling Summarization (20-message chunks), Automated Prompt/Context Assembly

🔒 Security & Auth: JWT (httpOnly Cookies), bcrypt (12 salt rounds), cookie-parser, 5-Hour Per-User Token Quota Rate Limiting (HTTP 429)

✅ Validation & Config: Zod (Input Validation & Sanitization), dotenv (Environment Variables)

## 📌 Key Features

- **Auth & Validation:** JWT (httpOnly cookies), bcrypt hashing, and Zod validation.
- **Multi-Model AI:** Dynamic LLM switching via OpenRouter SDK.
- **Chat Management:** Create, list recent, view, and cascade-delete chats.
- **Smart Memory:** Background rolling summarization in 20-message chunks.
- **Chat Management:** Create, list recent, view, and cascade-delete chats.
- **Scalable DB:** Normalized 3-collection MongoDB schema with compound indexes.
## ⚙️How it works
1. **Authenticate:** User logs in and receives a JWT stored in an httpOnly cookie; authMiddleware protects all chat and message routes.

2. **Check Quota:** Before calling the AI, the server resets the user's token count if the 5-hour window has expired and blocks requests (429) if they hit their limit.

3. **Build Smart Context:** Instead of sending the entire chat history, the server fetches only unsummarized messages and combines them with the SYSTEM_PROMPT, the saved chat.summary, and the new message.

4. **Call OpenRouter:** The assembled prompt is sent to the chat's selected LLM via @openrouter/sdk.

5. **Save & Track Usage:** Both the user and assistant messages are stored in MongoDB, and token usage is updated on the Message, Chat, and User documents.

6. **Respond Fast:** The backend immediately returns the AI reply (201 Created) to the user.

7. **Background Summarization:** After responding, a background job checks if 20+ unsummarized messages have piled up—if so, it asks the AI to update chat.summary so future prompts stay small and cheap.
## 🏗️ Architecture

```text [ Client / Frontend ]
          │
          │ HTTP Request (with JWT in httpOnly Cookie)
          ▼
  ┌─────────────────────────────────────────────────────────────┐
  │                      EXPRESS.JS BACKEND                     │
  │                                                             │
  │  1. ROUTING & MIDDLEWARE                                    │
  │     ├── Express Router (User, Chat, Message routes)         │
  │     ├── Auth Middleware (JWT Verify & Cookie Extraction)    │
  │     └── Zod Validation (Request Body Sanitization)          │
  │                                                             │
  │  2. BUSINESS LOGIC (Controllers & Services)                 │
  │     ├── Quota Guard: Token reset check & 429 Rate Limiter   │
  │     ├── Context Builder: System Prompt + Summary + Last N   │
  │     └── OpenRouter Client: Model Dispatch & Token Extraction│
  │                                                             │
  │  3. BACKGROUND WORKER (Async)                               │
  │     └── rollingSummaryService: 20-Msg Chunk Summarizer      │
  └──────────────────────────────┬──────────────────────────────┘
                ▲                │                │
     DB Queries │                │ API Call       │ Async Update
   & Aggregates │                ▼                ▼
  ┌─────────────┴──────────┐  ┌──────────────────────┐  ┌──────────────┐
  │      MONGODB           │  │    OPENROUTER API    │  │  BACKGROUND  │
  │ (Normalized 3-Schema)  │  │ (GPT-4o-mini, Llama, │  │ TASK: update │
  │ ├── User Collection    │  │  Claude, etc.)       │  │ summary      │
  │ ├── Chat Collection    │  └──────────────────────┘  └──────────────┘
  │ └── Message Collection │
  └────────────────────────┘

  
