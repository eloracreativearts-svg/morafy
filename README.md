# MORAFY PRIVATE LIMITED — Website

Premium marketing website for MORAFY (signage, visual branding, printing & fabrication — Jodhpur, Rajasthan).

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **CSS Modules + design tokens**, and **Framer Motion**.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Live domain. Used for canonical URLs, sitemap, robots and Open Graph. **Required before launch.** |
| `CONTACT_WEBHOOK_URL` | Option A: enquiries are POSTed here as JSON (Zapier, Make, CRM, Slack…). |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Option B: enquiries are emailed via Resend. |

Without a delivery option, the contact form logs enquiries to the console in development and shows a friendly "temporarily unavailable" error in production.

## Structure

```
src/
  app/                    Routes: / about services infrastructure our-work contact
    api/contact/route.ts  Enquiry endpoint (validation, honeypot, rate limit, delivery)
    sitemap.ts robots.ts opengraph-image.tsx icon.svg
    globals.css           Design tokens (colour, type scale, spacing, easing) + primitives
  components/
    layout/               Navbar, Footer, PageHero, ContactCTA, PageTransition
    home/                 Hero, Intro, ServicesShowcase, Manufacturing, WhyMorafy, PortfolioPreview
    sections/             VisionMission, PortfolioGrid, shared editorial layouts
    motion/               Reveal/Stagger, SplitHeading, Parallax, Magnetic, Cursor
    ui/                   Photo (image + placeholder), Logo, Accordion, Pending
  content/site.ts         ALL site copy and data — edit content here
  lib/                    SEO helpers + JSON-LD, shared form validation
```

## Content rules

All copy comes from the company introduction document. Nothing has been invented: no clients, statistics, awards, certifications, testimonials, specifications or contact details.

Fields awaiting real information live in `src/content/site.ts`:

- `contact.phone`, `contact.email`, `contact.address`, `contact.hours`: these show as dashed "awaiting details" markers until filled.
- `socials`: add official profile URLs only.
- `portfolio[]`: set `title`, `location` and `photo.src` only for verified projects.
- `LocalBusiness` schema turns on automatically once `contact.address` and `contact.phone` are set.

The official logo has been vectorised from MORAFY's artwork. It's in `src/components/ui/logoPaths.ts`, with ready-to-use SVGs (burgundy and ivory, full lockup, mark and wordmark) in `public/brand/`. Ask your designer for the original vector file to replace the traced version if exact precision matters.

## Photography required

The photography art direction (categories, formats, grading, placement rules) and reference links for every slot are in **[PHOTO-REFERENCES.md](./PHOTO-REFERENCES.md)**.

Every image slot renders a labelled placeholder until you set `src` (put files in `/public/images/…` and reference them as `/images/…`). Use authentic MORAFY photography, not stock.

**Home**
1. Hero: cinematic photo or short video loop of illuminated channel letters or a completed façade installation, shot at dusk (portrait crop, about 4:5).
2. Wide view of the production floor: printers, fabrication benches, team at work.
3. Manufacturing mosaic: large-format print emerging from a printer; CNC router cutting; laser cutting acrylic; hands assembling acrylic letters; wide workshop shot of signage in production; portrait of a craftsperson.

**Services** (one hero and two details per category)
- Signage: illuminated channel-letter or LED façade at dusk; close-up of acrylic letters; ACP cladding façade.
- Indoor & Retail: retail interior with in-store branding; one-way vision on glass; promotional display detail.
- Printing: large-format printer running; flex hoarding installed; backlit print in a light box.
- Fabrication: welder fabricating a steel signage structure; ACP grooving; fabricated acrylic component.

**Infrastructure**: one photo of each of the 11 machines (see `machinery` in `site.ts`).

**About**: facility exterior or team; craftsperson detail (hands, tools); close-up of finished signage edges and illumination.

**Our Work**: completed project photos for architectural signage, illuminated signage, retail branding, large-format printing, fabrication and corporate branding. Recommended size is 2400px or more on the long edge.

## Motion and accessibility

- Every animation respects `prefers-reduced-motion` (Framer `MotionConfig reducedMotion="user"` plus a CSS fallback).
- No scroll hijacking. Native scrolling is kept, and Lenis and GSAP are deliberately not used.
- The cursor follower appears only on fine-pointer devices, and the native cursor is never hidden.
- The page-transition curtain plays only on client-side navigation, never on first load.
- Skip link, visible focus states, keyboard-operable dropdown and accordion, Escape closes the menus, accessible form errors with an error summary.

## Sample content to replace before launch

With `NEXT_PUBLIC_DEMO_IMAGES=true`, the demo fills empty fields with invented sample content from `src/content/sample.ts`. Each item is tagged "Sample" on the page. Search engines never see it, because SEO and structured data read `src/content/site.ts` directly. Before launch, put verified information into `site.ts` and set the flag to `false`:

| What | Where it shows | Replace in `site.ts` |
|---|---|---|
| Phone and WhatsApp (`+91 00000 00000`) | Contact page, footer, WhatsApp and call buttons | `contact.phone`, `contact.whatsapp` |
| Email (`hello@example.com`) | Contact page, footer | `contact.email` |
| Six client wordmarks (fictional brands) | Home, "Trusted by" | `trust.clientLogos` (logo files you have permission to use) |
| Testimonial ("R. Mehta") | Home, "Trusted by" | `trust.testimonials` |
| Figures: 150+ projects, 10+ years, 20+ cities | Home, "Trusted by" | `trust.stats[].value` |
| Two signature projects (title, brief, materials, outcome) | Our Work | `caseStudies` |
| Eight gallery project titles | Our Work, Home | `portfolio[].title` |
| Reference photos | Every page | `photo.src` fields, then remove `public/demo` |

## Admin portal (`/admin`)

MORAFY's team manages the website from `/admin`: photos for every image position,
projects, signature project stories, clients and logos, testimonials, figures,
job openings and contact details. Enquiries and job applications (with CVs) also land
in the admin inbox.

It reuses the Elora setup: the same MongoDB server (separate `morafy` database) and the
same FTP storage account (separate `/morafy` folder). Saved content overrides the
defaults in `src/content/site.ts` and replaces any demo samples for that section.

Set these in **Vercel → Project → Settings → Environment Variables** (never in code;
see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (same server as Elora) |
| `MONGODB_DB` | Database name, default `morafy` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First sign-in creates the first super admin; change the password afterwards in My account |
| `ADMIN_JWT_SECRET` | Random string, 32+ characters, signs the admin session |
| `FTP_HOST`, `FTP_USER`, `FTP_PASSWORD`, `FTP_PORT`, `FTP_SECURE` | FTP storage (same account as Elora) |
| `FTP_BASE_DIR` | Folder for MORAFY files, default `/morafy` |
| `FTP_PUBLIC_URL` | Public HTTPS address of that folder (used for image URLs; redeploy after changing it) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CAREERS_TO_EMAIL` | Optional: also email enquiries and applications |

### Users and roles

Super admins add users under **Users & roles**. Each user gets one or more roles and can
use everything those roles allow:

| Role | Access |
| --- | --- |
| Super admin | Everything, including users and roles |
| Content editor | Photos, projects, signature projects, clients, testimonials, figures, contact details |
| HR / Recruitment | Job openings and job applications |
| Sales | Project enquiries |

Roles are defined in `src/lib/roles.ts`. Every admin page and action checks the role on
the server, and changes apply at once. Disabling a user or resetting their password
signs them out everywhere. There is always at least one active super admin.

Image uploads are limited to 4 MB (Vercel's request limit is 4.5 MB). CVs up to 4 MB go
through `/api/careers`, and their file names include a random token.
