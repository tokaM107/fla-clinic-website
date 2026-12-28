This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/[locale]/(public)/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Localized page layouts

- `app/[locale]/layout.tsx` provides the language, text direction, fonts and translations shared by all pages.
- `app/[locale]/(public)/layout.tsx` renders the public navigation. Create public pages inside this route group, such as `(public)/services/page.tsx`.
- `app/[locale]/staff/template.tsx` checks the session and role before displaying the staff sidebar and header. Create staff pages inside `staff/`. Check access when fetching private data as well. NestJS enforces permissions on each protected endpoint.

Route groups are omitted from URLs, so the services example resolves to `/en/services` and `/ar/services`. A page created directly under `[locale]` will bypass the public navigation layout. When introducing another section, such as the customer portal, define its layout and update the route check to include it.

Run `npm run check:routes` to detect misplaced pages. This check also runs before the production build.

## Staff horse list

Start NestJS on port 3001 with a local database seeded using `npm run db:seed` from `backend`. Set `BACKEND_URL` before starting Next.js if the API runs elsewhere. Use a test account with the `staff` or `system_admin` role to sign in at `/ar/staff` or `/en/staff`.

If a customer account is signed in, use Switch account to revoke its session and return to staff sign-in.

Open Horses to see the five unpublished samples on a fresh database. The list reads `GET /api/staff/horses` with the active session. On narrow screens each horse occupies a separate row with field labels. Switch languages to check the names and publication status. An empty database shows an empty list message.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
