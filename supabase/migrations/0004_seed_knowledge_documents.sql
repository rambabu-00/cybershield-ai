-- 0004_seed_knowledge_documents.sql
-- Seeds the knowledge base with phishing patterns & guidance.
-- NOTE: embeddings are NOT generated here (SQL can't call Gemini).
-- After running migrations, run:
--   npm run seed:knowledge
-- which reads these rows and backfills the `embedding` column via the
-- Gemini embedding API. See scripts/seed-knowledge.ts.

insert into public.knowledge_documents (title, category, content) values
('Credential Harvesting via Fake Login Pages', 'phishing_pattern',
 'Attackers send emails impersonating IT, HR, or a known SaaS provider claiming the recipient''s account will be suspended unless they "verify" their credentials immediately. The email links to a lookalike login page (e.g. micros0ft-verify.com) that captures the username and password. Red flags: urgency framing, a domain that is close to but not exactly the real brand domain, and a login form embedded directly in the email or on a page with no HTTPS padlock or a very new domain registration.'),

('Business Email Compromise (BEC) / CEO Fraud', 'phishing_pattern',
 'The attacker spoofs or closely mimics an executive''s email address and asks an employee (often in finance) to urgently process a wire transfer, purchase gift cards, or change vendor banking details. These emails are typically short, create time pressure ("I''m in a meeting, can''t talk, just need this done"), and discourage verification through other channels. Legitimate financial requests should always be verified via a known phone number or in person, never by replying to the email itself.'),

('Fake Invoice / Overdue Payment Scams', 'phishing_pattern',
 'Emails impersonate a vendor or service provider claiming an invoice is overdue and attach a PDF or link to "view the invoice." The link leads to either a credential-phishing page or a malware download. Indicators include a sender domain unrelated to any actual vendor relationship, generic greetings ("Dear Customer"), and pressure to pay immediately to avoid late fees or service interruption.'),

('OTP / Two-Factor Code Phishing', 'phishing_pattern',
 'Attackers try to trick users into forwarding a one-time password (OTP) or entering it on a fake site, often after triggering a real login attempt themselves. The email or follow-up message claims "your code is needed to verify this device" or "confirm you did not request this code." Legitimate services never ask a user to reply with or forward an OTP - OTPs are entered only on the service''s own site or app.'),

('Lottery, Inheritance, and Prize Scams', 'phishing_pattern',
 'The email claims the recipient has won a lottery, inheritance, or prize and must pay a "processing fee" or provide personal/banking details to claim it. These often use poor grammar, generic salutations, foreign lottery names the recipient never entered, and a false sense of luck or urgency. No legitimate prize requires upfront payment to release winnings.'),

('URL Shorteners and IP-Based Links as Evasion', 'technical_indicator',
 'Phishing emails frequently use URL shortening services (bit.ly, tinyurl, t.co, etc.) or raw IP addresses in links to hide the true destination and evade domain-reputation filters. A legitimate company link almost always points to their own recognizable domain. Any link that resolves through a shortener or a bare IP address in a business email warrants scrutiny before clicking.'),

('Brand Impersonation via Lookalike Domains', 'technical_indicator',
 'Attackers register domains that are visually similar to trusted brands using character substitution (rn for m, 0 for o), added words (paypal-secure.com), or different top-level domains (bank.co instead of bank.com). Combined with a copied logo and color scheme, these can be difficult to distinguish from the real site at a glance. Always check the exact domain in the address bar, not just visual branding.'),

('Urgency and Fear-Based Social Engineering', 'social_engineering',
 'A hallmark of phishing is manufactured urgency: "your account will be suspended in 24 hours," "unusual activity detected, act now," or "failure to respond will result in legal action." This pressure is designed to short-circuit careful evaluation. Legitimate organizations rarely demand instant action over email without an alternative verification path, and security-conscious users should slow down specifically when they feel rushed.'),

('Grammar, Tone, and Formatting Inconsistencies', 'technical_indicator',
 'While sophisticated phishing can be grammatically clean, many attempts still contain awkward phrasing, inconsistent formatting, mismatched fonts, or a tone that doesn''t match how the purported sender normally communicates. These are weaker signals on their own but meaningfully raise suspicion when combined with other indicators like urgency or credential requests.'),

('Safe Email Handling Guidance', 'security_guidance',
 'Recommended response to a suspected phishing email: do not click links or download attachments; verify the sender through a separate known channel (phone call, official app) rather than replying; hover over links to preview the actual destination before clicking; report the email to your organization''s security team or the email provider''s phishing report feature; and never enter credentials or OTPs on a page reached via an unsolicited email link.');
