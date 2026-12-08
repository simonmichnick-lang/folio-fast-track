# Security Policy

## Reporting a Vulnerability

Do not open a public issue for a suspected vulnerability. Report it privately through GitHub's
**Security → Report a vulnerability** flow on this repository (private vulnerability reporting).
Include affected files or routes, reproduction steps, and the potential impact.

You can expect an acknowledgement within a reasonable period and a coordinated fix and disclosure
timeline once the report is validated.

## Supported Versions

Only the `main` branch is supported.

## Scope Notes

- This repository is a front-end prototype. The login screen is a client-side placeholder and is
  **not** an authentication mechanism; do not load confidential, client, or personal data into it.
- Never commit credentials, API keys, or `.env` files. Report any accidental exposure immediately
  so the credential can be rotated.
