# E3OS Take-Home — Junior Full-Stack Software Engineer

Thanks for applying to build **E3OS**, a multi-tenant, compliance-native SaaS operating platform for regulated workforce services (recruitment, HR, care, training, compliance).

This take-home is a small but realistic slice of that platform. It's designed to show us how you engineer a correct, secure, multi-tenant feature end to end.

> **How we grade:** we're not testing whether you finish every item. A smaller, excellent, well-reasoned solution beats a large, rushed one. We reward correctness, security, clean design and clear thinking over feature quantity.

## Time and submission

- **Expected effort:** around **6–10 hours** of focused work. Please don't gold-plate.
- **Window:** you have **72 hours** from when you receive this.
- If you genuinely need a little more time, tell us early — we'd rather see considered work.

## Using AI tools

You may and are encouraged to use AI coding assistants (GitHub Copilot, Cursor, Claude, ChatGPT or similar). E3OS is built with modern AI-assisted workflows, so we want to see how you work with them. In your README, add a short paragraph on **how you used them and where you exercised your own judgement** over their output.

## No cost required

No paid subscriptions are needed. Use a local PostgreSQL instance. Never commit API keys or secrets.

## Technology stack

This task keeps everything the same but opens up the stack, so you can work in what you're strongest in. We're testing engineering judgement and the patterns below — not a specific language.

- **Frontend:** React / Next.js + TypeScript is strongly preferred (it matches our platform and keeps submissions comparable). You may use another modern framework if you're markedly stronger in it — just tell us why.
- **Backend:** use the language / framework you're strongest in — Node/TypeScript, Python, .NET, PHP/Laravel, Go, etc.
- **Database:** PostgreSQL preferred; any solid relational database is acceptable.

> We score this on the same basis as our stack-specific version. We care about the engineering patterns — multi-tenant isolation, authorisation, auditability, clean APIs — not the syntax they're written in.

## The scenario — Candidate Compliance mini-module

E3OS serves many client organisations (**tenants**) from one platform. In this slice, each tenant is a recruitment agency that manages its own **candidates** and each candidate's **compliance documents** (for example Right-to-Work, a DBS/background check, or a professional certification), tracking their expiry.

You'll build a vertical slice of this module. The golden rule of E3OS runs through everything:

> **One tenant must never be able to see or touch another tenant's data.**

## Your task

1. **Multi-tenant data model.** Model `Tenant`, `Candidate` (name, email, role applied for) and `ComplianceDocument` (candidate, type, issue date, expiry date, status). Every business record carries a `tenant_id`.
2. **REST API.** Create / list / get candidates (scoped to the caller's tenant); add and list compliance documents for a candidate. Validate input, return sensible errors and correct status codes.
3. **Tenant isolation.** The tenant is established from the auth token or an `X-Tenant-Id` header. A request made for one tenant must never return another tenant's records.
4. **Authentication + a role check.** Require authentication, and enforce at least one role rule (for example, only a *recruiter* may create candidates).
5. **A business-logic endpoint.** "Documents expiring within the next 30 days" for the caller's tenant.
6. **Minimal frontend.** A Next.js / React + TypeScript page that lists the tenant's candidates and a form to add one, talking to your API.
7. **Tests.** Unit tests for the expiry logic, and at least one test proving tenant isolation.
8. **README.** How to set up and run it, and the key decisions you made.
9. **Version control.** A real commit history and at least one pull request.

## What to submit

- A **public GitHub repository**.
- A **README** with setup and run instructions and your key decisions.
- A short **"how I used AI assistants"** note.
- Submit within 72 hours of receiving this.

## How we assess

We score correct **multi-tenant isolation** (no data crosses tenants), a clean **API and data model**, sound **authentication and authorisation**, **security** awareness, **code quality**, meaningful **tests**, clear **documentation** and good **Git** hygiene. Correctness, security and clear thinking matter more than the number of features you complete.

Please treat this brief and scenario as confidential, and don't publish your solution publicly with the E3OS name attached.

Questions about the task? Reply to the email you received this from.

Good luck — we're looking forward to seeing how you think.