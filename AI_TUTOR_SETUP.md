# Academy AI Tutor: deployment and feature guide

The homepage chat interface and Vercel API endpoint connect the academy to existing OpenAI and Google Gemini models through their APIs. This does not train a new foundation model. It gives learners an AI tutor guided by academy-specific teaching and safety instructions. The public readiness endpoint reports whether provider keys are configured; it never exposes key contents.

## Features prepared

### 1. GPT-powered conversation
- The tutor can answer general learning questions and teach cybersecurity, networking, Windows, Linux, AI literacy, defensive security and incident response.
- Its teaching instructions encourage beginner-friendly explanations, examples, step-by-step lessons, knowledge checks and recaps.
- Conversation context is sent with each request to support multi-turn chat.
- Default OpenAI model in the current API route: `gpt-6.2-sol` with medium reasoning effort. The OpenAI model catalogue documents this model for everyday work and agentic coding. Confirm current API pricing and project access before changing the model.
- Model availability depends on the OpenAI API project and billing configuration.

### 2. Conversation memory
- Learners can opt in using **Remember this conversation on this device**.
- The chat history is stored in that browser's local storage and restored on that device.
- **Clear chat and saved memory** removes the local saved conversation.
- Memory is not tied to a learner identity and does not sync across devices or browsers.
- Do not store sensitive information in chat.

### 3. Web search
- Learners can enable **Search the web for current information** for a question.
- The server enables the Responses API `web_search` tool only when selected.
- Returned URL citations are shown as links below the answer.
- Search results are treated as untrusted content; the tutor should not follow instructions found in webpages.

### 4. File analysis
- Learners can attach PDF, TXT, Markdown, CSV or JSON files up to 3 MB.
- The browser sends the file to the server with the question; the server passes it to the Responses API as an input file.
- Files are analysed for the current request; this implementation does not create a permanent file library or vector store.
- Do not upload passwords, API keys, personal records, private authentication logs, confidential employer data or other sensitive content.
- Uploaded documents are untrusted input. The tutor must not execute code, macros or instructions embedded in documents.

### 5. Website Builder
- Learners can select **Website Builder** or press **Build a website** in the tutor workspace.
- The AI is asked to return one complete, self-contained HTML page with embedded CSS and small vanilla JavaScript.
- When the answer contains a complete HTML code block, the page displays it in a sandboxed iframe and offers a downloadable `.html` file.
- The preview sandbox has scripts enabled only inside the isolated frame, without same-origin access; its Content Security Policy blocks network connections and form submissions.
- This creates a downloadable front-end prototype. It does not publish to Vercel, write to GitHub, create a database, implement real account sign-in, or configure payment services. Those require separate owner-approved setup and review.
- Website Builder requires a connected live AI provider; the free built-in prepared-notes mode does not generate websites.

### 6. Cybersecurity teaching
- The tutor is instructed to teach beginners with definitions, examples, small steps, safe practice, knowledge checks and recaps.
- Topics include networking, Windows, Linux, account protection, security awareness, defensive log analysis, incident response and AI safety.
- It is restricted to lawful, defensive and explicitly authorized learning. It must not provide operational help for fraud, phishing, credential theft, malware, evasion or unauthorized intrusion.

## Deployment steps

GitHub Pages only hosts static files. It cannot execute `api/chat.js`. Deploy the repository to Vercel so the static website and serverless API run on the same Vercel origin.

1. Sign in to Vercel and import the GitHub repository `tboateng2012b-debug/theophilus-boateng-tech-learning`.
2. Keep the project root as the root directory. Vercel should detect the serverless function at `api/chat.js`.
3. Deploy once to obtain the Vercel website URL.
4. In Vercel Project Settings → Environment Variables, add:
   - `OPENAI_API_KEY`: your private OpenAI API key
   - `ALLOWED_ORIGIN`: the exact public origin of the Vercel website, for example `https://your-project.vercel.app` (no trailing slash)
   - `OPENAI_MODEL`: `gpt-6.2-sol` (the current API route default); review the official model catalogue before changing it
   - `OPENAI_REASONING_EFFORT`: `medium` to start; consider `high` for harder tutoring questions if the additional latency and cost are acceptable
5. Redeploy after adding or changing environment variables.
6. Open the Vercel website, visit **AI Tutor**, and test a harmless question such as: “Explain multi-factor authentication to a beginner.”
7. Test a follow-up question, a small non-sensitive text file and optional web search. Check that source links open correctly.

Never paste the API key into the website, GitHub files, browser JavaScript, a public issue or a chat message. Add it only in Vercel's server-side Environment Variables. API usage is billed separately from a ChatGPT subscription.

## Security controls and production readiness

The API route now:
- Requires an exact `ALLOWED_ORIGIN` configuration and rejects browser requests from a different origin.
- Checks message count, message length, total request size, file extension, file MIME type and file size.
- Uses a best-effort in-memory request limiter (12 requests per 10 minutes per observed client IP).
- Sets no-store and content-type security headers.
- Uses `store: false` for Responses API requests.
- Keeps the OpenAI key on the server and does not return it to the browser.
- Treats uploaded files and web results as untrusted content.

Important limitations before public student access:
- The in-memory rate limiter is best-effort only. Serverless instances may not share memory, so this is not a reliable global quota or abuse-prevention system.
- Origin checks are not authentication. They do not prevent direct API calls from scripts or command-line clients.
- There is no learner login, verified identity, per-user quota, durable shared rate-limit store or account-based memory.
- Add a managed shared rate limiter, authentication/abuse controls, per-user quotas, spending alerts and monitoring before opening the tutor to the public.
- Review data-protection requirements and update the privacy notice before collecting learner information.
- Test source citations, file extraction, prompt-injection resistance, accessibility, mobile display, errors and cost controls.
- Do not claim cross-device memory, student accounts or a permanently trained academy model; those systems have not been implemented.

## Official references

- [OpenAI model catalogue](https://developers.openai.com/api/docs/models)
- [OpenAI model selection guide](https://developers.openai.com/api/docs/guides/model-selection)
- [Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)
- [Web search tool](https://developers.openai.com/api/docs/guides/tools-web-search)
- [File input guide](https://developers.openai.com/api/docs/guides/pdf-files)

The live tutor uses server-side API keys configured in Vercel. Provider API usage may incur charges under the owner's existing AI-provider account. Do not expose keys in the browser or GitHub. Keep rate limits, spending alerts and abuse monitoring in place before broad public use.
