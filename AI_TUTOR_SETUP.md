# Connect the Academy AI Tutor

The homepage now has a chat interface prepared for a live AI model. The public GitHub Pages host is static and cannot run the `/api/chat` server function. The included `api/chat.js` is a Vercel serverless function that keeps the provider key on the server.

## Recommended starting configuration

- Provider: OpenAI API
- Default model: `gpt-6.2-sol`
- API: Responses API
- Conversation storage: `store: false` in each request
- The browser keeps the short conversation only in the current tab.

The model can be changed later using the `OPENAI_MODEL` environment variable. A ChatGPT subscription does not include API usage; API usage is billed separately.

## Deployment steps

1. Create an OpenAI API account at https://platform.openai.com/ and set up API billing and a project API key.
2. Keep the key private. Do not paste it into the website, GitHub files, a screenshot, or a chat message.
3. Sign in to https://vercel.com/ and import the GitHub repository `tboateng2012b-debug/theophilus-boateng-tech-learning`.
4. Use the default project settings for a static site with Vercel Functions. The `api/chat.js` file is the server-side endpoint.
5. In Vercel, open Project Settings → Environment Variables and add:
   - `OPENAI_API_KEY`: your secret API key
   - `OPENAI_MODEL`: `gpt-6.2-sol`
6. Redeploy the project after adding the variables.
7. Open the Vercel deployment URL and test the AI Tutor section with a harmless question such as “Explain DNS to a beginner.”

## Hosting note

GitHub Pages will continue to serve the static website, but it cannot execute `api/chat.js`. The live chat will work on the Vercel deployment URL. To make the academy's main website use the live tutor, the owner will need to use the Vercel-hosted site as the main hosting destination or arrange a separate secure backend with the correct origin settings. Do not point a custom domain until it has been purchased and DNS is configured.

## Before opening the tutor to the public

- Add server-side rate limiting and per-user or per-IP usage quotas to control abuse and spending.
- Configure provider billing alerts and a conservative spending limit where available.
- Review and update the privacy notice to explain that learner questions are sent to the AI provider for processing.
- Decide how long any operational logs are kept; do not log chat contents or secrets.
- Test refusals for requests involving phishing, fraud, malware, credential theft and unauthorized intrusion.
- Test accessibility, mobile layout, error handling and load behaviour.
- Do not advertise the tutor as “the best AI in the world.” Describe it accurately as an AI-powered learning assistant using the selected model.

This is an integration starter, not a complete production launch. The API key, Vercel deployment, rate limiting, privacy review and final live test are still required.
