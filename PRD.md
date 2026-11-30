# PRD — VERTEX GROUPS Corporate Website

## Original Problem Statement
Build a complete, modern, premium, fully responsive corporate website for **VERTEX GROUPS** (vertexgroups.co.in), an Indian industrial engineering, manufacturing and fabrication company based in Karad, Maharashtra. The group covers food processing machinery (especially turnkey raisin processing plants), industrial fabrication (fiber laser cutting, CNC press brake bending, SS/MS fabrication, sheet metal), and customized industrial equipment. Brand builds on the legacy experience of Technotech Engineers. Brand colors: Deep Navy #102B46, Royal Blue #1769AA, White #FFFFFF, Metallic Silver #AEB8C2, Light Blue #EAF3FA. Tagline: "Engineering Precision. Building Possibilities."

## User Personas
- **Plant owners / food processors** — raisin, mango, tomato, potato, jaggery producers seeking machinery or turnkey plants.
- **Manufacturers / engineering buyers** — needing fabrication, laser cutting, CNC bending, SS/MS tanks, conveyors.
- **Project consultants** — evaluating Vertex Groups' capability, infrastructure and past projects.
- **Vertex Groups admin** — updates products, projects, technical specs, enquiries and contact details.

## Architecture
- **Frontend:** React (CRA) + React Router + Tailwind CSS + Framer Motion + Lenis smooth scroll. Shadcn/ui components. Multi-page routing.
- **Backend:** FastAPI + Motor (async MongoDB). JWT auth (httpOnly cookies) for admin. Resend (Emergent-managed) for enquiry email notifications.
- **Database:** MongoDB — collections: products, projects, enquiries, settings, users, login_attempts.
- **Images:** Official Vertex Groups brochures + AI-extracted clean machine renders (Nano Banana) + curated stock imagery (clearly marked as illustrative).

## Core Requirements (static)
- 8 main pages: Home, About, Products & Machinery, Food Processing Solutions, Fabrication & Engineering, Infrastructure, Projects & Gallery, Contact Us.
- Detailed product pages (~46 products) with intro, working principle, components, applications, materials, customization, specs, enquiry CTA.
- Dedicated Raisin Processing Plant feature page with 10-stage process flow diagram, machine cards, turnkey section, editable specs table.
- Fabrication service pages (laser cutting, CNC bending, sheet metal, SS fab, MS fab, custom engineering).
- Working enquiry / quote / contact forms with drawing upload → stored in DB + email notification.
- Projects & gallery with filtering + lightbox + legacy (Technotech) attribution.
- Admin dashboard (JWT): manage products, projects, enquiries, settings.
- SEO: metadata, OG tags, JSON-LD, semantic headings, clean URLs.
- Responsive, fast, WhatsApp integration, premium motion (masked hero reveal, scroll reveals, marquee, parallax).

## Implemented (2026-11-25)
- Full multi-page site with all 8 public pages + product/service detail pages (46 products seeded with real brochure specs).
- Raisin Processing Plant flagship page: 10-stage workflow diagram, stage-detail cards, machine grid, turnkey section, brochure references, editable specs table, plant-level specs (0.5–2.5 TPH, 20–40 HP).
- Fabrication page + 6 service pages with real machine specs (3 kW laser 1–6 kW options, MS 20mm / SS 12mm, 80–100T press brake, 3200mm).
- Home: kinetic masked hero reveal, parallax, editorial marquee, intro, 7 divisions, featured products, legacy section, industries, why-choose, CTA.
- JWT admin (vertexgroups0912@gmail.com): dashboard, products CRUD, projects CRUD, enquiries (status + CSV export), settings. Admin user _id normalized for JWT lookup.
- Enquiry system: multipart form with drawing upload (PNG/JPG/PDF/DXF/DWG/ZIP ≤10MB), DB storage, admin management, Resend email notification to settings.notification_email.
- 10 AI-extracted clean machine renders + plant line render from official brochures.
- SEO: per-page titles/meta/canonical, OG, Organization + Product JSON-LD, robots-friendly.
- Custom Vertex "V" SVG logo mark + favicon.
- Verified: health, products (46), projects (8), settings roundtrip, login, me, enquiry submit (email id returned), admin CRUD, unauthorized 401. Visual checks: home (desktop/tablet/mobile), raisin, products, admin login+dashboard.

## Backlog / Remaining
### P0
- None blocking. Site is functional end-to-end.

### P1
- Replace illustrative stock facility images with real factory photographs (admin uploads).
- Update real phone/WhatsApp number + confirm notification email in Admin Settings.
- Deploy + configure custom domain vertexgroups.co.in + SSL.

### P2
- Add real customer project case studies & machinery photos to Projects gallery.
- Google Analytics / Search Console integration.
- Downloadable PDF brochure per product.
- Multi-language (Marathi/Hindi) support.
- robots.txt + sitemap.xml generation.

## Next Tasks
1. User adds real contact number/WhatsApp in Admin Settings.
2. User uploads real factory + project photos via admin.
3. Deploy to production and map vertexgroups.co.in.
