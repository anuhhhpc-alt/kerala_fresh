# Kerala Fresh (free stack: React + Supabase)

## 1. Supabase (free)
1. Create a project at supabase.com.
2. SQL Editor -> paste all of `supabase.sql` -> Run.
3. Authentication -> Providers -> Email: enabled.
4. Authentication -> Email Templates -> "Magic Link": put `{{ .Token }}` in the body so users get a code.
5. Authentication -> SMTP Settings: connect a free SMTP (Brevo/Resend) BEFORE inviting other people.
   The built-in sender allows only a few emails per hour.
6. Project Settings -> API: copy Project URL and anon public key.

## 2. Run locally
    npm install
    copy .env.example to .env and fill in the two values
    npm run dev

## 3. Put it online (free)
Push to GitHub, import the repo in Vercel or Netlify, add the same two
environment variables, deploy. (Add a rewrite of all paths to /index.html
so page refreshes work: Netlify `public/_redirects` with `/* /index.html 200`.)
