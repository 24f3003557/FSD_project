# CampusGigs demo script

Target length: 5–7 minutes. Use two test accounts and non-sensitive demo data. For a live demo, open the deployed URL after setting up the environment described in the README.

## Before the demo

1. Confirm the API `/health` endpoint responds.
2. Confirm the app can register/sign in and Atlas is connected.
3. Prepare one student account and one freelancer account; do not share real student credentials.
4. Have one sample gig ready, or create it during the demo.

## Walkthrough

1. **Problem and architecture (30 sec):** Explain that this is a student-to-student marketplace. Show the React client, Express REST API, and MongoDB persistence design.
2. **Register and profile (60 sec):** Sign in as a freelancer, open the profile page, add college, skills, and a short bio. Explain that passwords are hashed and the API returns a JWT.
3. **Create and find a gig (60 sec):** Publish a tutoring or design gig. Show search, category, paid/swap, price, and delivery filters. Open the public profile.
4. **Skill Swap (45 sec):** Create or select a swap gig and request it while describing what skill you can offer in exchange. Clarify that it is an agreement record, not a payment.
5. **Order lifecycle (90 sec):** Use the freelancer account to accept, then deliver. Switch to the buyer account and confirm completion.
6. **Review and reputation (45 sec):** Leave a rating. Reopen the seller profile and explain how ratings and on-time completed deliveries contribute to the score.
7. **Dashboard and persistence (30 sec):** Show order status and gig counts. Optionally show MongoDB Atlas collections with demo records.
8. **Close (20 sec):** Explain that authentication, authorization, validation, and server-side state checks are in the API, not just the UI.

## Recovery plan

- If the network fails, use the local app with a local/Atlas development database.
- If an account is unavailable, create fresh demo-only accounts; never use a real student password on a projector.
- If the API is cold-starting, open `/health` before the presentation.
- Do not claim payment escrow, college email verification, or chat exists; they are outside this MVP.
