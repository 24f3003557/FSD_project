# CampusGigs viva preparation

## Feature questions

### 1. Authentication and roles

1. **How is a password stored?**  
   The API hashes it with bcrypt before inserting the user. It never stores or returns the plain password.
2. **What is a JWT?**  
   A signed token containing claims such as the user ID and expiry. The server verifies its signature before trusting it.
3. **Where does the client send the JWT?**  
   Axios reads the token from browser storage and sends it in the `Authorization: Bearer` header for protected API requests.
4. **How does role-based access work?**  
   Authentication middleware loads the user, and role middleware allows freelancer-only gig creation. Controllers additionally check resource ownership.
5. **Why is the JWT secret on the server?**  
   The signing secret must not be exposed to the browser; otherwise an attacker could create trusted tokens.

### 2. Profiles

1. **How are public and private profile routes separated?**  
   Public profile GET returns display fields and reputation; `/users/me` requires a valid JWT and is used to update the signed-in user.
2. **How are profile updates protected?**  
   The server gets the target ID from the verified token rather than trusting a user ID in the request body.
3. **How are skills stored?**  
   As a bounded string array on the Mongoose User document, which is straightforward for this project’s profile data.
4. **How are portfolio URLs validated?**  
   The request schema checks that each item is a URL and limits the array size.
5. **Can the browser set a user’s reputation?**  
   No. The API computes it from order and review records.

### 3. Gigs and search

1. **What does a gig reference?**  
   Its `seller` field stores the seller’s MongoDB ObjectId, which can be populated when returning marketplace results.
2. **How is a gig protected from another seller’s edit?**  
   The controller compares the gig owner with the authenticated user ID before applying changes.
3. **How does filtering work?**  
   Query parameters are validated and converted into a MongoDB filter for category, mode, price, delivery time, or text search.
4. **Why archive instead of permanently delete?**  
   An archived listing is hidden from new buyers while order history and references remain intact.
5. **Why store money as integer paise?**  
   Integer arithmetic avoids common floating-point rounding errors when representing currency.

### 4. Orders

1. **What are the order states?**  
   A request moves from `requested` to `accepted`, then `delivered`, then `completed`; a pending request can be cancelled.
2. **Where are state transitions enforced?**  
   In Express controllers, which verify the order state and buyer/seller identity before saving.
3. **Why repeat authorization in the API if the UI hides buttons?**  
   A client can be modified or bypassed. The server is the trusted boundary and must independently enforce permissions.
4. **How is the due date calculated?**  
   The server derives it from the gig’s delivery estimate when the order is created.
5. **Does a paid order charge money?**  
   No. The MVP records the agreed price; it does not include payment processing or escrow.

### 5. Reviews and ratings

1. **Who can leave a review?**  
   The buyer on an order, only after it has reached `completed`.
2. **How are duplicate reviews prevented?**  
   The controller checks first, and a unique MongoDB index on order and reviewer is the final safeguard.
3. **How is a rating bounded?**  
   Zod validates it as an integer from 1 to 5; Mongoose also applies minimum and maximum constraints.
4. **Can a review be created without an order?**  
   The API requires a real order and checks that its buyer matches the authenticated user.
5. **Why do both application checks and a database index exist?**  
   The check produces a friendly error; the unique index protects data integrity if concurrent requests race.

### 6. Campus reputation

1. **What inputs contribute to the score?**  
   Average completed-order rating contributes 60%; the on-time delivery rate contributes 40%.
2. **What counts as on time?**  
   The seller’s `deliveredAt` timestamp is at or before the order’s server-calculated `dueAt`.
3. **Why is the score calculated server-side?**  
   The browser must not be able to inflate the score. The source of truth is the MongoDB order/review records.
4. **Why is there no score for a new seller?**  
   With no completed orders, a numerical score would imply evidence that does not exist.
5. **What is a trade-off of calculating on every profile request?**  
   It gives fresh data and is simple for a small project, but becomes more expensive at scale; caching/aggregation can be added later.

### 7. Skill Swap

1. **How is a swap represented?**  
   A gig has a transaction mode and a requested swap description; the order stores the buyer’s offer.
2. **How does the server prevent an unsupported swap?**  
   It checks the gig’s configured mode before creating the order.
3. **Does a swap move money?**  
   No. It is an agreed exchange description only; payment rails are not implemented.
4. **Can a gig support both paid and swap requests?**  
   Yes. Its mode can be `both`, and the buyer selects one when requesting it.
5. **Why not make a separate Swap collection?**  
   For this MVP, a swap is a transaction mode for an existing gig/order, so another collection would add complexity without a separate lifecycle.

### 8. Dashboard and React client

1. **How does the dashboard get its data?**  
   It calls an authenticated endpoint that returns the current user’s own gigs, orders, and status totals.
2. **What does the Auth Context do?**  
   It shares the signed-in user and auth actions across React components without passing them through every component manually.
3. **Why use an Axios interceptor?**  
   It centralizes adding the Bearer token to API requests rather than duplicating that logic on each page.
4. **What are React hooks used for here?**  
   `useState` stores UI state, `useEffect` loads data, and `useCallback` stabilizes a callback used by an effect.
5. **How does the app handle an API failure?**  
   The shared client extracts server errors, and pages render an explicit message instead of silently pretending an operation succeeded.

## MERN and REST concept cheat sheet

### MongoDB

- Document database: data is stored as BSON documents in collections.
- Mongoose provides schemas, validation, models, and reference population for Node applications.
- MongoDB is flexible about document shape; SQL databases define relational tables and enforce relationships with foreign keys.
- ObjectId references connect users, gigs, orders, and reviews. `populate()` retrieves referenced display fields.
- Indexes accelerate common lookups; a unique index can enforce a business rule such as one review per order per reviewer.

### Express and Node.js

- Node.js runs JavaScript outside the browser and uses an event loop for I/O.
- Express routes map HTTP methods and paths to middleware and handlers.
- Middleware receives request, response, and `next`; it can authenticate, validate, log, or pass errors onward.
- Controllers hold endpoint behavior; models hold persistence rules.
- Centralized error middleware turns thrown/forwarded errors into consistent HTTP responses.
- `asyncHandler` forwards rejected async controller promises to Express error handling.

### React

- React components describe UI as a function of props and state.
- `useState` holds component state; `useEffect` synchronizes with external systems such as the API.
- Context is useful for cross-cutting state such as the current user.
- Lists should use stable keys; controlled inputs derive their value from React state.
- The client improves usability, but cannot be trusted to enforce security or business rules.

### JWT and passwords

- A JWT contains a header, payload, and signature; it is signed, not encrypted.
- Keep secrets server-side, set token expiry, and validate tokens on protected requests.
- Never put sensitive information in a JWT payload.
- Hash passwords with a slow password-hashing algorithm such as bcrypt; do not encrypt or store plain text passwords.

### REST and HTTP

- REST uses resources and standard HTTP methods: `GET` reads, `POST` creates/actions, `PATCH` partially updates, and `DELETE` removes/archives.
- Common status codes: `200` success, `201` created, `400` invalid request, `401` unauthenticated, `403` forbidden, `404` missing, `409` conflict, `500` unexpected server error.
- Requests/responses use JSON; query parameters support filtering and pagination.
- Authentication asks “who are you?”; authorization asks “are you allowed to do this?”

### Project design choices to explain

- All marketplace data is persisted through Mongoose in MongoDB; browser storage contains only the JWT.
- Validation is performed at the API boundary, with Mongoose constraints as a second line of defense.
- The API owns order transitions, role checks, and reputation computation.
- The MVP avoids real-money payments and complex escrow claims.
