# Brand Buddies dashboard guide

Open `/admin` on the same website as the public pages. Use the owner account for setup. Public website edits and client operations have separate permissions.

## Launch checklist

1. In **Website Settings**, confirm the business name, headline, email, location, social links and phone number. Enter the WhatsApp number with the country code. Leave it empty to hide WhatsApp.
2. Use **Media Library** to upload public JPEG, PNG or WebP files. The browser resizes them before storage. Uploaded image URLs are accessible to anyone with the link. Use only approved assets. Replace references before deleting an image.
3. In **Pages & branding**, select logos, photos and navigation labels. Toggle homepage sections, edit calls to action and revise the enquiry privacy notice. Use the page tabs to edit copy and the process and FAQ tabs to reorder entries. Save each tab before leaving.
4. Add people under **Team**. Replace sample biographies and portraits, then check **Show this profile on the About page**. A founder can use the role field for their title.
5. In **Enquiries & clients → Consultation calendar**, add 20-minute slots in your local time zone and save. Visitors see their own time zone. Without a slot, a visitor can request scheduling by email.
6. Review the drafts under **Packages**. Mark only the plans you want public and save. Published plans appear on the home page, the service listing and the contact form. Clear the price for a quote-only plan.
7. In **Projects**, distinguish client work from concepts using the status label. Add approved outcomes under **Reviews & results** against published client projects. Include the baseline, comparison period and measurement method. Confirm permission and choose publication separately for each review and result.
8. Review **SEO Management** for the homepage title, description, social image, searchable collections and crawler instructions. Check the public sitemap after publication.

## Draft offer review

Three summaries appear on Home and Services by default. Business website / Starter, Social media / Essential and Business Growth link directly to a prefilled enquiry form. The remaining 18 plans are drafts. Detailed inclusions and exclusions stay private. Use the search box in **Packages** to find one service. **Recommended** adds a label next to the price only after you separately select **Publish on website** and save. Clear the search to reorder plans.

Launch bundles include a site and one month of marketing. When editing a standalone rate, review the bundle and renewal text as well. The PDF is a separate snapshot. Check it against the dashboard before sending it to customers.

## Daily operations

- **Enquiries** stores submitted briefs, website audit requests and bookings. Search by name or email, open a record, add internal notes and change its stage. Send meeting details and audit findings yourself. Releasing a time or deleting a booking does not notify the visitor.
- **Clients** and **Client projects** hold private work. Add a client, then create linked work with a fee, due date, delivery stage and notes. These records never create public case studies.
- **Analytics** shows aggregate page views, enquiries and reserved calls for the last 30 UTC calendar days. Views include repeats. The call total counts enquiries received in that period that still have a reserved time.
- **Users & Permissions** controls access. Give customer record access only to staff who handle enquiries. The website settings edit permission enables the page, package and proof editors.

## Deployment dependencies

Use `npm run dev` for local editing. Run `npm test` and `npm run build` before deployment. A static copy of the build alone cannot run the API.

- On Vercel, set a persistent PostgreSQL connection such as `DATABASE_URL` and follow [admin setup](ADMIN_SECURITY_SETUP.md). Local SQLite records do not transfer automatically to a hosted database.
- Connect a domain through the host and DNS provider. Set `VITE_SITE_URL` and the application origin to the connected HTTPS address. Provision the mailbox separately and enter its public address in Website Settings.
- Keep the built-in `/api/contact` endpoint for dashboard capture. A custom `VITE_CONTACT_ENDPOINT` bypasses this handler. Configure `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` and `CONTACT_TO_EMAIL` for email notifications, or `CONTACT_WEBHOOK_URL` for webhook delivery. The public contact email and notification recipient are separate.
- Check the inbox even when notifications are enabled. A saved request can succeed when notification delivery fails. A reservation requires the database. No external calendar or meeting link is created.
- On the deployed site, verify a headline change in a second tab and a test enquiry in the inbox. An unavailable content API can cause a new visit to show the bundled starter content. Confirm that the production API and dashboard share the same database.

BrandBuddies uses `https://brandbuddies.co.in`. Manage the permanent redirect from `www.brandbuddies.co.in` in Vercel Project Settings → Domains. Keep both domains connected.
