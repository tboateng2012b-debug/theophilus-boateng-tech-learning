# Academy AI Tutor: deployment and feature guide

The homepage chat interface and the Vercel API endpoint support the following features once deployed and configured.

## Features prepared

### 1. Conversation memory
- Learners can opt in using **Remember this conversation on this device**.
- The chat history is stored in that browser's local storage and restored on that device.
- **Clear chat and saved memory** removes the local saved conversation.
- Memory is not tied to a learner identity and does not sync across devices or browsers.
- Do not store sensitive information in chat. For account-based cross-device memory, build authentication, a protected database, consent and deletion controls first.

### 2. Web search
- Learners can enable **Search the web for current information** for a question.
- The server enables the Responses API `web_search` tool only when selected.
- Returned URL citations are shown as links below the answer.
- Search results are treated as untrusted content; the tutor should not follow instructions found in webpages.

### 3. File analysis
- Learners can attach PDF, TXT, Markdown, CSV or JSON files up to 3 MB.
- The browser sends the file to the server with the question; the server passes it to the Responses API as an input file.
- Files are analysed for the current request; this implementation does not create a permanent file library or vector store.
- Do not upload passwords, API keys, personal records, private authentication logs, confidential employer data or other sensitive content.
- Uploaded documents are untrusted input. The tutor must not execute code, macros or instructions embedded in documents.

### 4. Cybersecurity teaching
- The tutor is instructed to teach beginners with definitions, examples, small steps, safe practice, knowledge checks and recaps.
- Topics include networking, Windows, Linux, account protection, security awareness, defensive log analysis, incident response and AI safety.
- It is restricted to lawful, defensive and explicitly authorized learning. It must not provide operational help for fraud, phishing, credential theft, malware, evasion or unauthorized intrusion.

## Deployment

1. Import `tboateng2012b-debug/theophilus-boateng-tech-learning` into Vercel.
2. Keep the static website at the project root; Vercel detects the serverless function in `api/chat.js`.
3. In Vercel Project Settings → Environment Variables, add:
   - `OPENAI_API_KEY`: your private OpenAI API key
   - `OPENAI_MODEL`: `gpt-6.2-sol` (recommended starting model; see the official model catalogue)
4. Redeploy after adding environment variables.
5. Open the Vercel deployment URL and test the AI Tutor section.

The current GitHub Pages site is static and cannot execute `api/chat.js`. The live tutor will work on the Vercel deployment URL. To use it on the academy's main domain later, host the site on Vercel or configure a separate secure backend and correct origin policy.

## Costs and account

OpenAI API usage is billed separately from a ChatGPT subscription. Enable billing controls and review API pricing before inviting learners. Model availability and prices can change; check the official model catalogue and pricing pages.

## Production requirements before public student access

This repository currently does not provide learner login, verified identity, per-user authorization, persistent server-side memory, a permanent learner file library, or robust shared rate limiting. The local browser memory is only a convenience, not secure account storage.

Before opening this to the public:
- Add server-side rate limiting with a shared store, user/session authentication and abuse controls.
- Add per-user quotas, maximum spend/billing alerts and request-size limits.
- Restrict file upload types and scan/validate files; consider a managed storage and vector-store workflow if learners need persistent course-document search.
- Review data protection requirements and update the privacy notice to explain that prompts and uploaded documents are sent to OpenAI for processing; set a retention and deletion policy.
- Consider disabling browser-local memory on shared/public computers and provide a clear consent and deletion path.
- Test source citations, file extraction, prompt-injection resistance, accessibility, mobile display, errors and cost controls.
- Do not claim cross-device memory or persistent student accounts until those systems actually exist.

## Official references

- [OpenAI Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)
- [Web search tool](https://developers.openai.com/api/docs/guides/tools-web-search)
- [File search and vector stores](https://developers.openai.com/api/docs/guides/tools-file-search)
- [Model catalogue](https://developers.openai.com/api/docs/models)

This is an integration starter. The live service still requires a Vercel deployment, an API key stored only as a server-side environment variable, billing configuration, rate limiting and a privacy review.
