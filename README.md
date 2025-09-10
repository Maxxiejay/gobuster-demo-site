
# Gobuster Demo Site

A small, **benign** website designed to teach directory/file and vhost enumeration using [Gobuster](https://github.com/OJ/gobuster). It returns a mix of `200/301/302/401/403/404` to simulate common targets.

## Quick Start

```bash
# 1) Unzip this folder
cd gobuster-demo-site

# 2) Install & run
npm install
npm start
# Site on:    http://localhost:3000
# VHosts on:  http://dev.localtest.me:3000
#             http://staging.localtest.me:3000  (basic auth: admin / admin123)
#             http://beta.localtest.me:3000
```

> **Why localtest.me?** It resolves any subdomain to 127.0.0.1, so you can demo Gobuster vhost mode with no hosts file edits.

## What’s Inside (for the instructor)

- `GET /` – Public homepage (static)
- `GET /about` – Public page (static)
- `GET /notes.txt` – A plaintext file with a hint
- `GET /robots.txt` – Hints to "sensitive" paths
- `GET /.well-known/security.txt` – Disclosure contact

- `GET /old` – `301` to `/legacy/`
- `GET /secret` – `302` to `/login`

- `GET /admin` – `403`
- `GET /uploads` – `403`
- `GET /server-status` – `403`
- `GET /.git` – `403`

- `GET /admin/panel` – `200` (dummy admin page)
- `GET /legacy/` – `200` (old site)
- `GET /login` – `200` (dummy login form)
- `GET /.env` – `200` (fake secrets for teaching!)
- `GET /backup.zip` – `200` (small backup archive)

### VHost Simulation (same port)

- `dev.localtest.me:3000` – Dev environment
- `beta.localtest.me:3000` – Beta environment
- `staging.localtest.me:3000` – **Basic Auth** protected (admin / admin123)

## Gobuster Exercises

> Replace `<wordlist>` with your preferred list, e.g. `/usr/share/wordlists/dirb/common.txt`

### 1) Directory / File Enumeration

```bash
gobuster dir -u http://localhost:3000 -w <wordlist> -t 30
```

Look for interesting responses:
- `301`/`302` (follow redirects with `-r`)
- `401`/`403` protected areas
- Files that should not be public: `.env`, `backup.zip`, `.git`, `notes.txt`

Follow-ups:
```bash
# Follow redirects to catch /old -> /legacy/
gobuster dir -u http://localhost:3000 -w <wordlist> -t 30 -r

# Look for extensions too
gobuster dir -u http://localhost:3000 -w <wordlist> -x php,txt,html -t 30

# Brute for specific files like backup archives
gobuster dir -u http://localhost:3000 -w <wordlist> -x zip,tar.gz,sql,bak -t 30
```

### 2) VHost / Virtual Host Enumeration

```bash
gobuster vhost -u http://localhost:3000 -w <wordlist> --append-domain localtest.me -t 30
```

*Tips*:
- Expect hits like `dev.localtest.me`, `beta.localtest.me`, `staging.localtest.me`.
- Visit `staging.localtest.me:3000` in a browser to see Basic Auth (admin/admin123).

### 3) Status Code Filtering

```bash
# Only show "found" (non-404) responses
gobuster dir -u http://localhost:3000 -w <wordlist> -s 200,301,302,401,403 -t 30
```

### 4) Wordlist Hints from robots.txt and notes.txt

```bash
curl -s http://localhost:3000/robots.txt
curl -s http://localhost:3000/notes.txt
```

Use those clues to craft a custom mini wordlist and rerun Gobuster.

## Safety Notes

- This site is for **local** demo use only.
- The `.env` and `backup.zip` contain **fake** data for teaching. Do not reuse anywhere else.
- Do not expose this server to the public Internet.

## Cleanup

Simply stop the server and delete the folder.
