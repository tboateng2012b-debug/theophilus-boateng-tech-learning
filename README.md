# Theophilus Boateng Tech Learning

A responsive static educational website for cybersecurity, ethical security testing, AI literacy and digital safety.

## Intended GitHub Pages address
https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/

## Included in the website
- Responsive homepage and navigation
- Cybersecurity and AI course pathway outlines
- Educational profiles for WormGPT, FraudGPT, HackGPT, Burp Suite / Burp AI, HexStrike AI, CAI, CyberSecEval, PentestGPT, AutoGPT and Kali Linux
- Browser-based phishing-awareness, account-security and incident-response exercises
- AI tutor chat interface prepared for an OpenAI backend, with opt-in browser-local memory, optional web search with citations, PDF/text/CSV/JSON document analysis and defensive cybersecurity teaching
- Scholarship and opportunity section
- Corporate training and partnership section
- Certificate verification preview (not connected to an issuing database)
- FAQ and responsible-use guidance

## Publish
The repository includes a GitHub Actions workflow for Pages deployment. If the site has not published automatically, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source. Check the Actions tab for the deployment result.

## Production work still needed
1. Supply verified academy contact details and social links.
2. Complete the AI tutor setup in `AI_TUTOR_SETUP.md`: deploy the included `api/chat.js` serverless function on Vercel and configure `OPENAI_API_KEY`, `ALLOWED_ORIGIN`, `OPENAI_MODEL` and optionally `OPENAI_REASONING_EFFORT` as server-side environment variables. Add shared rate limiting, authentication, quotas and abuse controls before public launch. GitHub Pages cannot run the API function. Never put API keys in public browser code.
3. Build a secure learner database, course delivery, assessments and certificate issuance/verification before advertising those services.
4. Add verified scholarship listings, complete lesson materials and instructor profiles.
5. Purchase the custom domain before adding it to GitHub Pages and configuring Namecheap DNS.
6. Review privacy, accessibility and applicable legal requirements before accepting learners or payments.

## Responsible use
This site is for lawful education, defensive security and explicitly authorized testing only. WormGPT and FraudGPT are discussed solely for threat awareness and detection. Do not use the material to facilitate fraud, credential theft, unauthorized access, malware deployment or evasion.


## Additional pages
- `courses.html`: detailed self-study curriculum for cybersecurity foundations, ethical security testing and AI/defensive security.
- `privacy.html`: transparency notice describing current static-site behaviour and hosting considerations.

The curriculum is educational content, not a claim of live instruction, accreditation or certification. The privacy notice must be reviewed and expanded before collecting learner information or introducing accounts, payments, analytics or live AI services.

- `glossary.html`: beginner-friendly explanations of cybersecurity, networking, defensive operations and AI security terms.


## AI tutor integration
- `api/chat.js`: secure server-side OpenAI Responses API endpoint; reads the API key only from environment variables, validates request size, and sets `store: false`.
- `AI_TUTOR_SETUP.md`: deployment, configuration, privacy and production-readiness instructions.
- The live AI tutor is **not active on GitHub Pages** until the backend is deployed and configured. API usage is billed separately from a ChatGPT subscription.


## Defensive cybersecurity capstone
- `capstone.html`: beginner-friendly home-lab security assessment learning project with a simulated security checklist, fictional authentication logs, defensive improvements, an incident-response playbook and responsible-use guidance.
- The capstone is explicitly labelled as a simulation; it does not claim that a real device was inspected or that a real security incident occurred.


The AI tutor uses an existing OpenAI model through the API; it is not a newly trained foundation model. The configured default is `gpt-6.3-astra` with medium reasoning effort. A lower-cost alternative is `gpt-6.1-terra`, subject to API access and current pricing. See `AI_TUTOR_SETUP.md` for setup and limitations.

## Search visibility
- `sitemap.xml`: lists the public homepage, curriculum, capstone, privacy and glossary pages for search engines.
- `robots.txt`: permits public crawling and points crawlers to the sitemap.
- Public pages include canonical URLs and social-sharing metadata. Search engines decide independently when and whether to index them.

- `beginner-cybersecurity-guide.html`: original beginner guide covering account security, phishing awareness, networking fundamentals, backups, ethical practice and a four-week study plan.
