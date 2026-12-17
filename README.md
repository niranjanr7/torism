# Tourism Management System API

React/Vite frontend and Node.js/Express API for the Tourism Management System. Firebase Authentication manages user identity and passwords; Cloud Firestore stores the application records. The frontend uses Tailwind CSS and Lucide icons, verifies the selected login persona against the signed-in user's Firestore profile, and calls the role-checked API for application records.

## Firebase setup

### Existing local configuration

This workspace is already configured for Firebase project `tournext-client`. The Firebase Web App values, including the web API key, are in `client/.env.local`; backend settings are in the root `.env`. Both files are ignored by Git and should stay on your machine. Open `client/.env.local` in VS Code to inspect the Web App configuration; do not copy the backend service-account JSON into the client folder or share it.

The root `.env` already points `GOOGLE_APPLICATION_CREDENTIALS` to a local service-account file outside the project. Keep that file private and out of source control. For another developer or machine, create a service-account key in Firebase Console → Project settings → Service accounts, store it outside the repository in a protected location, and update only the local `GOOGLE_APPLICATION_CREDENTIALS` path. On Google Cloud, use the service's attached identity/Application Default Credentials instead of downloading a key.

To start the configured API and frontend from the project root in PowerShell:

```powershell
npm.cmd run dev
```

For a new local setup, copy `.env.example` to `.env` and `client/.env.example` to `client/.env.local`, then fill them with values from the Firebase project. The frontend configuration uses `VITE_API_URL`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and optional `VITE_FIREBASE_MEASUREMENT_ID`. Never put Admin credentials in any `VITE_` variable.

1. Create a Firebase project, enable **Authentication → Email/Password** and (if using the Traveller Google button) **Google**, and create a **Cloud Firestore** database.
2. Configure server-side Firebase credentials. For local development, create a service-account key in Firebase project settings and set `GOOGLE_APPLICATION_CREDENTIALS` to its absolute path. Never commit or share the key. On Google Cloud, use Application Default Credentials from the service's attached identity instead.
3. Copy `.env.example` to `.env`, set `FIREBASE_PROJECT_ID`, `CLIENT_ORIGIN`, and `TAX_RATE`. The Google credential path can be set in `.env` or in the shell before starting Node.
4. Install dependencies with `npm install`. To add the login UI dependencies manually, run `npm install tailwindcss @tailwindcss/vite lucide-react`.
5. To add the curated India travel catalog, run `npm.cmd run seed:travel` from the repository root after configuring Firebase credentials. The command creates missing destination, package, sample hotel, room, and package-linked transport records and leaves existing records and traveler data untouched. The seeded hotel names, room rates, transport operators, schedules, and fares are illustrative starter data; verify them with real providers before offering them for sale.
6. Create the first admin identity and profile by setting `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (minimum 8 characters), and optionally `ADMIN_PHONE`, then run `npm run create-admin`.
7. In PowerShell, create a guide login and profile from the repository root by setting `GUIDE_NAME`, `GUIDE_EMAIL`, and optional `GUIDE_PHONE`, then enter `GUIDE_PASSWORD` through a secure prompt and run `npm.cmd run create-guide`:
   ```powershell
   $env:GUIDE_NAME = "Guide"
   $env:GUIDE_EMAIL = "ash075211@gmail.com"
   $securePassword = Read-Host "Guide password" -AsSecureString
   $env:GUIDE_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
   try { npm.cmd run create-guide } finally { Remove-Item Env:GUIDE_NAME, Env:GUIDE_EMAIL, Env:GUIDE_PASSWORD }
   ```
   The command requires Firebase Admin credentials, creates an active guide account and profile, and starts the guide with free availability. Add their languages, expertise, experience, and fee under **Admin → Tour Guides**. Run it once per guide.
8. In PowerShell, start the API and frontend together with `npm.cmd run dev` (or `npm run dev` in a shell that allows npm scripts). The terminal prints the frontend URL `http://localhost:5173/` and API health URL `http://localhost:3000/api/health`. Open the frontend link in your browser. Use `npm.cmd run dev:api` to run only the API or `npm.cmd run dev:web` to run only the frontend.

The client Firebase web configuration lives in `client/.env.local` (ignored by Git). The checked-in `client/.env.example` is a placeholder for other developers. The web API key is intended for client identification; it is not an Admin SDK credential. The backend still needs its own `GOOGLE_APPLICATION_CREDENTIALS` service-account path or a Google Cloud application identity.

The client initializer reads `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and optional `VITE_FIREBASE_MEASUREMENT_ID` from `client/.env.local`. Copy `client/.env.example` and fill in the Firebase Web App values. Never put the service-account JSON in this file.

Use Firebase Authentication's client SDK for customer sign-up/sign-in, sign-out, password reset, and password changes. After Firebase sign-up, get the signed-in user's Firebase ID token and send it as `Authorization: Bearer <id-token>` to `POST /api/auth/register` with `{ "name": "...", "phone": "..." }` to create the customer's Firestore profile. The API verifies Firebase ID tokens with the Admin SDK; it does not accept passwords or create custom application JWTs. Firebase login returns an ID token in the client SDK, not from this API.

The API uses the Admin SDK, which bypasses Firestore Security Rules. Keep service-account credentials private and do not expose Admin credentials in a browser/mobile app. Client application data should be accessed through these role-checked API routes. If you also enable direct client Firestore reads, configure explicit per-collection rules and test them in the Firebase Emulator Suite before use; never allow clients to assign their own `role`, booking status, payment status, or prices.

### Firestore client security rules

The login flow reads only the signed-in user's own `users/{uid}` profile directly from Firestore. Publish the checked-in `firestore.rules` in Firebase Console under **Firestore Database → Rules**. These rules allow a user to read their own profile and deny all client writes; the backend Admin SDK continues to perform authorized writes. Do not loosen these rules to let users assign their own role.

The public registration page and first-time Traveller Google sign-in both call the server profile-bootstrap endpoint, which always assigns `role: "customer"`; the endpoint does not accept a role from the client. A missing profile on an existing account is not silently created or assigned a role.

Create the first administrator through the trusted `npm.cmd run create-admin` script. To create a guide, an authenticated administrator uses the admin-only `POST /api/users` endpoint with `role: "guide"`, then creates the matching guide record through `POST /api/guides` using that Firebase UID. Never add admin or guide role selection to public registration.

### Firebase Storage (image uploads)

Enable **Storage** for the Firebase project. In Firebase Console, open **Storage → Rules**, paste the contents of `storage.rules`, and publish them. These rules allow signed-in users to upload their own profile image and allow admin accounts (with the `role: admin` custom claim) to upload public destination, package, and hotel images. Reads are public so catalog images can display without sign-in; writes are limited by file type and size. Do not make other Storage paths publicly writable.

The client uses the `VITE_FIREBASE_STORAGE_BUCKET` value from `client/.env.local`; make sure it matches the bucket shown in Firebase Console. Profile images are limited to 2 MB; travel images are limited to 5 MB and accept JPEG, PNG, or WebP.

### Client authentication and data example

Install the Firebase client SDK in the web/mobile client and initialize it with the web-app configuration from Firebase project settings. These web configuration values identify the Firebase project; the service-account key is backend-only.

```js
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword
} from 'firebase/auth';

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const api = 'http://localhost:3000/api';

// Sign up in Firebase Auth, then create the application's customer profile.
const credential = await createUserWithEmailAndPassword(auth, email, password);
const idToken = await credential.user.getIdToken();
await fetch(`${api}/auth/register`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${idToken}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ name, phone })
});

// Login/password reset are Firebase Auth client operations. Use the resulting
// ID token when calling protected API routes.
const signedIn = await signInWithEmailAndPassword(auth, email, password);
const token = await signedIn.user.getIdToken();
const bookings = await fetch(`${api}/bookings`, {
  headers: { Authorization: `Bearer ${token}` }
}).then((response) => response.json());

// Public catalog data can be loaded without a token.
const packages = await fetch(`${api}/packages`).then((response) => response.json());
```

## Firestore data model

Each top-level Firestore collection contains one document per record. Document IDs are opaque strings; references between records use those IDs as string fields.

| Collection | Key fields |
|---|---|
| `users/{uid}` | uid, name, email, phone, role (`admin`/`customer`/`guide`), status (`active`/`disabled`), photoURL, createdAt, updatedAt, profile and KYC fields |
| `destinations/{id}` | name, city, country, category, season, image, status |
| `packages/{id}` | destination_id, title, category, duration, prices, itinerary-related content, status |
| `itinerary/{id}` | package_id, day_no, title, description |
| `hotels/{id}` / `rooms/{id}` | hotel details, amenities and room inventory |
| `transport/{id}` | mode, operator, route, schedule, capacity and fare |
| `guides/{id}` | user_id, languages, expertise, experience, fee, availability |
| `bookings/{id}` | user_id, package_id, travel_date, travellers, totals, status, guide_id |
| `payments/{id}` | booking_id, user_id, amount, method, payment_date, status |
| `reviews/{id}` | user_id, package_id/hotel_id/guide_id, rating, comment, moderation status |
| `notifications/{id}` | user_id, title, message, type, read_status |
| `settings/{id}` / `wishlist/{id}` | company settings and customer-saved package references |

The travel seed also adds one sample stay and room inventory record for each curated destination, plus a package-linked bus/coach option (and a private transfer for Leh). These are starter records, not confirmed hotel inventory or operator schedules; replace or verify their details before using them commercially.

The API sets `created_at`/`updated_at` values using Firestore server timestamps. Roles and account status are read from `users/{uid}` on each authenticated API request, so changing a role or blocking an account takes effect without waiting for a token refresh. Firebase custom claims are also set for managed staff/admin accounts as supporting identity metadata.

New user profiles also include this login-facing structure (the API keeps legacy snake_case timestamps and fields where needed by existing endpoints):

```js
{
  uid: "firebase-auth-uid",
  name: "Traveller Name",
  email: "traveller@example.com",
  phone: "",
  role: "customer", // admin | customer | guide
  status: "active", // active | disabled
  photoURL: "",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}
```

The document ID is the Firebase Authentication UID. Public registration always writes `role: "customer"` on the server.

## Authentication and response format

All routes require a valid Firebase ID token except health, public active catalog reads, and review reads. Registration is a profile-bootstrap endpoint and requires the newly authenticated Firebase user token. A user's Firestore profile must have `status: "active"` before protected API access is granted.

Requests and responses use the documented `snake_case` fields. Lists return `{ "data": [], "pagination": { "page": 1, "limit": 20, "total": 0 } }`; detail and create/update responses return `{ "data": {} }`. Errors return `{ "error": "..." }`. List endpoints accept `page`, `limit` (maximum 100), supported equality filters, and `search` where noted.

## API routes

| Route | Access | Purpose |
|---|---|---|
| `POST /api/auth/register` | Signed-in Firebase customer without a profile | Create customer profile after client-side Firebase sign-up |
| `GET /api/auth/me` | Any signed-in user | Current Firestore profile |
| `GET/PATCH /api/profile` | Any signed-in user | View/update own profile |
| `GET/POST/DELETE /api/profile/wishlist` | Customer | Saved packages (`DELETE /wishlist/:packageId`) |
| `GET /api/destinations`, `/api/packages`, `/api/hotels` | Public | Active catalog, with search/category/location filters |
| `GET /api/itinerary`, `/api/rooms`, `/api/transport` | Admin | List itinerary, inventory, and transport records |
| `POST/PATCH/DELETE /api/{destinations,packages,itinerary,hotels,rooms,transport}` | Admin | Create, update, and delete records |
| `GET/PATCH/DELETE /api/{destinations,packages,itinerary,hotels,rooms,transport}/:id` | Admin; active destination/package/hotel details are also public | Read/manage a record |
| `GET/POST/PATCH/DELETE /api/users` | Admin | Manage Firebase Auth accounts and user profiles; creation requires email/password/role |
| `GET/POST/PATCH/DELETE /api/guides` | Admin (guide profiles readable by staff) | Guide records |
| `GET/POST/PATCH/DELETE /api/payments` and `/api/settings` | Admin | Record payment status and manage settings |
| `GET/POST /api/bookings` | Customer; admins can also create | List visible bookings or create a pending booking |
| `GET /api/bookings/:id` | Owner, assigned guide, or admin | Booking details |
| `PATCH /api/bookings/:id` | Admin or assigned guide | Admin updates status/guide/notes; assigned guides update tour status |
| `POST /api/bookings/:id/cancel` | Owner or admin | Cancel a pending/confirmed booking |
| `POST /api/bookings/:id/payments` | Booking owner | Create a pending payment record |
| `GET /api/reviews` | Public | Approved reviews (`package_id`, `sort=highest` filters) |
| `GET /api/reviews/mine` | Customer | Own reviews |
| `POST /api/reviews` | Customer | Submit a review after a completed booking; pending moderation |
| `PATCH /api/reviews/:id/moderate` | Admin | Approve, hide, or reject a review |
| `GET /api/notifications` and `PATCH /api/notifications/:id/read` | Signed-in user | View own notifications and mark one read (admins can view all) |
| `GET /api/reports/dashboard`, `/api/reports/revenue`, `/api/reports/bookings` | Admin | Dashboard KPIs and basic business reports |

Admin-created users are provisioned in Firebase Authentication and Firestore with `POST /api/users` (`name`, `email`, `password`, optional `phone`, and `role`). Writes are restricted to allow-listed fields; user records cannot set password fields in Firestore.

## Booking and payments

Booking price is the package's `discount_price` when set, otherwise its regular `price`, multiplied by all travellers, plus `TAX_RATE` percent. Children currently use the same per-person price because child-specific pricing is not in the supplied data model. New bookings and payment records remain `pending` until staff confirm them.

There is no payment provider, email/SMS gateway, PDF generator, file upload/KYC service, or automated refund integration in this backend. A payment record is only pending; it must not be presented as a completed charge. Cancellation marks a booking cancelled and notifies the customer; an administrator must apply the configured policy and process/record any real refund.

## Traveller smart budget

Travellers can use **My travels → Smart budget** to enter a trip estimate and traveller count, break the estimate down across transport, accommodation, food, and tickets, and compare it with a selected active package's current listed price multiplied by the group size (using its discounted price when available). Any displayed savings are a planning comparison, not a guarantee, because package inclusions may differ from the traveller's estimate; taxes are due at checkout. The planner is saved in that traveller's browser on the current device and does not create bookings or payment records. Destination suggestions use the lowest active package price per traveller multiplied by the group size.

## Tests

Run the API unit tests with `npm test` and create the frontend production bundle with `npm run build:web`. API routes that access Firestore or Firebase Auth require a configured Firebase project and credentials; use the Firebase Emulator Suite for integration tests.
