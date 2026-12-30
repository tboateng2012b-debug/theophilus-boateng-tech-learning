# Theophilus Boateng Tech Learning

A responsive, static educational website for cybersecurity foundations, ethical security testing, AI security awareness and digital safety.

## Live website

**Public website:** https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/

Open that address in Chrome, Firefox, Edge, Safari or another modern browser. The GitHub repository page is for source code; the link above is the public learning website.

## Public pages

- [Home](https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/)
- [Cybersecurity courses and self-study curriculum](https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/courses.html)
- [Beginner cybersecurity guide](https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/beginner-cybersecurity-guide.html)
- [Defensive home-lab capstone](https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/capstone.html)
- [Cybersecurity glossary](https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/glossary.html)
- [Privacy notice](https://tboateng2012b-debug.github.io/theophilus-boateng-tech-learning/privacy.html)

## Website features

- Responsive homepage and navigation, including a favicon.
- Self-study cybersecurity learning pathways and a suggested 12-week roadmap.
- Educational introductions to cybersecurity and AI-related tools and threats.
- Browser-based phishing-awareness, account-security and incident-response exercises using simulated scenarios.
- Defensive home-lab capstone with fictional sample logs and an incident-response playbook.
- Beginner guide, glossary, FAQ and responsible-use guidance.
- AI tutor interface preview. Live AI responses are not enabled on GitHub Pages alone.

## Publishing and search visibility

The site is hosted with GitHub Pages and deployed through GitHub Actions. The repository includes:

- `sitemap.xml`, listing all six public HTML pages.
- `robots.txt`, allowing public crawling and identifying the sitemap.
- Canonical page URLs and search/social metadata.

The sitemap has been submitted to Google Search Console. Search engines decide independently whether and when to index pages; publication or sitemap submission does not guarantee search results.

## Production work still required

1. Add verified academy contact details and official social links.
2. If enabling the AI tutor, deploy and test the server-side endpoint described in `AI_TUTOR_SETUP.md`. Configure secrets only as server-side environment variables; never put API keys in public browser code. Add suitable rate limits, quotas and abuse protections before public launch.
3. Build and secure learner accounts, course delivery, assessments and certificate issuance/verification before advertising those services.
4. Publish only verified scholarship opportunities, complete lesson materials and confirmed instructor profiles.
5. Purchase and configure a custom domain only if one is obtained.
6. Review privacy, accessibility and applicable legal requirements before collecting learner information or accepting payments.

## AI tutor integration

- `api/chat.js`: server-side endpoint prepared for an OpenAI API integration.
- `AI_TUTOR_SETUP.md`: deployment, configuration, privacy and production-readiness guidance.

GitHub Pages serves static files and does not execute the API endpoint. The tutor interface therefore remains a preview until a separate backend is deployed, configured and tested. API usage is billed separately from a ChatGPT subscription. The tutor uses an existing model through an API; it is not a newly trained foundation model.

## Responsible use

This website is for lawful education, defensive security and explicitly authorized testing only. Content about malicious AI tools is for threat awareness and defense, not for enabling fraud, credential theft, unauthorized access, malware deployment or evasion.

The curriculum is self-study educational material. The site does not currently claim live instructor-led delivery, accreditation, active scholarships, issued certificates or a production certificate-verification service. The certificate area is a demonstration only.
