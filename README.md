# Password Vault MVP
Install dependencies and run:

npm install
npm run dev

Create a MongoDB database (Atlas free) and set MONGODB_URI in `.env.local`.

## Crypto
Client-side AES-GCM encryption (Web Crypto API) is used for vault items, so user secrets never leave the browser in plaintext.

## Features
- Password Generator (fast, customizable)
- Secure Vault with search
- Client-side encrypted storage
- Copy-to-clipboard clears after 15s
- Simple email/password auth
