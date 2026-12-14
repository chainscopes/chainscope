# ChainScope contact email API

The static website can be hosted on GitHub Pages. Direct email delivery requires deploying `server.mjs` to a Node hosting provider.

1. Deploy this server.
2. Set `RESEND_API_KEY`, `CONTACT_TO`, `FROM_EMAIL`, and `ALLOWED_ORIGIN` using `.env.example`.
3. Verify your sender domain with Resend.
4. Before `contact.html` loads its form script, set `window.CHAINSCOPE_CONTACT_API = 'https://api.your-domain.com/api/contact';`.
5. Never put the API key in frontend code.

When the API is configured, an enquiry is sent to the business inbox and a confirmation is sent to the customer's email. Without it, the form opens the visitor's email application with the completed enquiry. Static hosting alone cannot send server-to-server email.
