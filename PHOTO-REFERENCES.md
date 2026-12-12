# MORAFY: photography art direction and references

Every image slot on the website, with the art direction it should follow and reference searches for mood and framing.

> **Reference images are for art direction only.** They must never be shown or described as MORAFY's completed projects, machinery or team. Use genuine MORAFY photographs wherever they exist. That is essential for **Infrastructure** (actual machines), **Our Work** (completed projects) and **About** (real team and workshop).

## Photography categories

1. Architectural & illuminated façades
2. 3D channel & acrylic letters
3. Luxury retail interiors
4. ACP cladding installations
5. CNC & laser machinery
6. Large-format printing
7. Acrylic, metal & signage fabrication
8. Installation & craftsmanship
9. Material & lighting details (macro)

## Visual direction

- Cinematic commercial photography with professional architectural composition.
- Premium lighting with realistic shadows. Strong contrast, sophisticated framing.
- Deep burgundy, charcoal and warm neutral environments where appropriate.
- **Wide landscape** for hero sections, **portrait** for editorial sections, **macro** for material details.
- Genuine manufacturing environments only.
- **Consistent grading:** shoot and edit the whole set with the same white balance and contrast. The site also applies one subtle, uniform grade to every photo (see `--photo-grade` in `src/components/ui/Photo.module.css`).

## Image placement

- **Homepage hero:** dramatic architectural signage installation.
- **About:** real MORAFY manufacturing and team photography.
- **Services:** individual photographs for each service category.
- **Infrastructure:** actual machinery and production photographs.
- **Portfolio (Our Work):** completed MORAFY signage and branding projects.
- **Contact:** elegant architectural background.

## Avoid

- Office meetings and generic business people.
- Random skyscrapers or unrelated architecture.
- Artificial-looking or AI-generated manufacturing images.
- Mixed grading, or mixed stock styles within one page.

## Technical

- Export JPG or WebP at **2400px or more on the long edge** (hero 3000px). Next.js resizes and optimises automatically.
- Save files to `public/images/` and set `src: '/images/<file>.jpg'` on the matching entry in `src/content/site.ts`, or on the `<Photo>` in the file listed below.

## Slot list and references

Reference links open royalty-free search results (Unsplash, Pexels) to guide mood and composition. They are not images to publish as MORAFY's work.

| Page | Slot | Cat. | Format | Shot needed | References |
| --- | --- | --- | --- | --- | --- |
| Home | Hero | 1 | Landscape (wide) | Dramatic architectural signage installation: illuminated commercial façade at dusk. Keep the subject central, as desktop crops it to a tall frame. | [Unsplash](https://unsplash.com/s/photos/illuminated-building-facade-signage-night) · [Pexels](https://www.pexels.com/search/illuminated%20building%20facade%20signage%20night/) |
| Home | Company intro | 7 | Portrait | Genuine MORAFY production floor: printers, fabrication benches, team at work | [Unsplash](https://unsplash.com/s/photos/sign-fabrication-workshop) · [Pexels](https://www.pexels.com/search/sign%20fabrication%20workshop/) |
| Home | Manufacturing 01 | 6 | Landscape (wide) | Large-format print emerging from a MORAFY printer | [Unsplash](https://unsplash.com/s/photos/large-format-printer-printing) · [Pexels](https://www.pexels.com/search/large%20format%20printer%20printing/) |
| Home | Manufacturing 02 | 5 | Landscape (wide) | CNC router spindle cutting a sheet | [Unsplash](https://unsplash.com/s/photos/cnc-router-machine) · [Pexels](https://www.pexels.com/search/cnc%20router%20machine/) |
| Home | Manufacturing 03 | 5 | Landscape (wide) | Laser cutting acrylic, beam and glow | [Unsplash](https://unsplash.com/s/photos/laser-cutting-machine-acrylic) · [Pexels](https://www.pexels.com/search/laser%20cutting%20machine%20acrylic/) |
| Home | Manufacturing 04 | 2 | Square | Hands assembling acrylic or channel letters on the bench | [Unsplash](https://unsplash.com/s/photos/channel-letters-fabrication) · [Pexels](https://www.pexels.com/search/channel%20letters%20fabrication/) |
| Home | Manufacturing 05 | 7 | Portrait | Signage elements in production, workshop depth | [Unsplash](https://unsplash.com/s/photos/metal-fabrication-workshop) · [Pexels](https://www.pexels.com/search/metal%20fabrication%20workshop/) |
| Home | Manufacturing 06 | 8 | Landscape (wide) | Craftsperson at work, natural light | [Unsplash](https://unsplash.com/s/photos/craftsman-hands-workshop) · [Pexels](https://www.pexels.com/search/craftsman%20hands%20workshop/) |
| Services · Signage | Hero | 1 | Landscape (wide) | Illuminated channel-letter / LED façade on a MORAFY storefront at dusk | [Unsplash](https://unsplash.com/s/photos/storefront-illuminated-sign) · [Pexels](https://www.pexels.com/search/storefront%20illuminated%20sign/) |
| Services · Signage | Detail 1 | 2 | Macro | Premium 3D channel letters or acrylic lettering: edges, returns, finish | [Unsplash](https://unsplash.com/s/photos/3d-channel-letters) · [Pexels](https://www.pexels.com/search/3d%20channel%20letters/) |
| Services · Signage | Detail 2 | 4 | Portrait | ACP cladding on a façade, straight-on architectural view | [Unsplash](https://unsplash.com/s/photos/aluminum-composite-panel-facade) · [Pexels](https://www.pexels.com/search/aluminum%20composite%20panel%20facade/) |
| Services · Retail | Hero | 3 | Landscape (wide) | Premium retail interior with in-store branding and displays | [Unsplash](https://unsplash.com/s/photos/luxury-retail-store-interior) · [Pexels](https://www.pexels.com/search/luxury%20retail%20store%20interior/) |
| Services · Retail | Detail 1 | 3 | Landscape (wide) | One-way vision film on storefront glass | [Unsplash](https://unsplash.com/s/photos/storefront-window-graphics) · [Pexels](https://www.pexels.com/search/storefront%20window%20graphics/) |
| Services · Retail | Detail 2 | 3 | Portrait | Customized promotional display | [Unsplash](https://unsplash.com/s/photos/retail-display-design) · [Pexels](https://www.pexels.com/search/retail%20display%20design/) |
| Services · Printing | Hero | 6 | Landscape (wide) | Large-format printer running, low angle, moody light | [Unsplash](https://unsplash.com/s/photos/wide-format-printer) · [Pexels](https://www.pexels.com/search/wide%20format%20printer/) |
| Services · Printing | Detail 1 | 6 | Landscape (wide) | Flex hoarding installed on site | [Unsplash](https://unsplash.com/s/photos/billboard-installation) · [Pexels](https://www.pexels.com/search/billboard%20installation/) |
| Services · Printing | Detail 2 | 9 | Portrait | Backlit print glowing in a light box | [Unsplash](https://unsplash.com/s/photos/backlit-lightbox-sign) · [Pexels](https://www.pexels.com/search/backlit%20lightbox%20sign/) |
| Services · Fabrication | Hero | 7 | Landscape (wide) | Welder fabricating a steel signage structure, sparks | [Unsplash](https://unsplash.com/s/photos/welding-sparks-workshop) · [Pexels](https://www.pexels.com/search/welding%20sparks%20workshop/) |
| Services · Fabrication | Detail 1 | 4 | Landscape (wide) | ACP sheet being cut / grooved | [Unsplash](https://unsplash.com/s/photos/aluminium-panel-cutting) · [Pexels](https://www.pexels.com/search/aluminium%20panel%20cutting/) |
| Services · Fabrication | Detail 2 | 7 | Portrait | Fabricated acrylic or metal component | [Unsplash](https://unsplash.com/s/photos/acrylic-fabrication) · [Pexels](https://www.pexels.com/search/acrylic%20fabrication/) |
| Infrastructure | HP Latex 365 Printer | 6 | Landscape (wide) | Actual machine on the MORAFY floor | [Unsplash](https://unsplash.com/s/photos/hp-latex-printer) · [Pexels](https://www.pexels.com/search/hp%20latex%20printer/) |
| Infrastructure | Epson S60670 | 6 | Landscape (wide) | Actual machine, print in progress | [Unsplash](https://unsplash.com/s/photos/epson-large-format-printer) · [Pexels](https://www.pexels.com/search/epson%20large%20format%20printer/) |
| Infrastructure | Spectra Starfire 10 ft | 6 | Landscape (wide) | Actual machine, wide view showing scale | [Unsplash](https://unsplash.com/s/photos/solvent-printer-flex) · [Pexels](https://www.pexels.com/search/solvent%20printer%20flex/) |
| Infrastructure | CNC Router | 5 | Landscape (wide) | Actual machine, spindle detail or overhead | [Unsplash](https://unsplash.com/s/photos/cnc-router) · [Pexels](https://www.pexels.com/search/cnc%20router/) |
| Infrastructure | Laser Machine | 5 | Landscape (wide) | Actual machine cutting acrylic | [Unsplash](https://unsplash.com/s/photos/laser-cutter) · [Pexels](https://www.pexels.com/search/laser%20cutter/) |
| Infrastructure | Plotter Vinyl Cutter 4 ft | 5 | Landscape (wide) | Actual machine, vinyl lettering being weeded | [Unsplash](https://unsplash.com/s/photos/vinyl-cutter-plotter) · [Pexels](https://www.pexels.com/search/vinyl%20cutter%20plotter/) |
| Infrastructure | ACP Cutting & Grooving | 5 | Landscape (wide) | Actual machine with a panel in place | [Unsplash](https://unsplash.com/s/photos/panel-saw-machine) · [Pexels](https://www.pexels.com/search/panel%20saw%20machine/) |
| Infrastructure | Electric Welding Machine | 7 | Landscape (wide) | Welding a signage frame, sparks in low light | [Unsplash](https://unsplash.com/s/photos/arc-welding-sparks) · [Pexels](https://www.pexels.com/search/arc%20welding%20sparks/) |
| Infrastructure | Gas Welding Machine | 7 | Landscape (wide) | Gas welding in the workshop | [Unsplash](https://unsplash.com/s/photos/gas-welding-torch) · [Pexels](https://www.pexels.com/search/gas%20welding%20torch/) |
| Infrastructure | Iron Pipe Cutter | 7 | Landscape (wide) | Pipe cutter in use, sections stacked behind | [Unsplash](https://unsplash.com/s/photos/pipe-cutting-machine) · [Pexels](https://www.pexels.com/search/pipe%20cutting%20machine/) |
| Infrastructure | Lamination & Sunboard Pasting | 6 | Landscape (wide) | Print feeding through the laminator | [Unsplash](https://unsplash.com/s/photos/lamination-machine) · [Pexels](https://www.pexels.com/search/lamination%20machine/) |
| About | Company introduction | 8 | Portrait | Real MORAFY team in the Jodhpur workshop | [Unsplash](https://unsplash.com/s/photos/team-workshop-factory) · [Pexels](https://www.pexels.com/search/team%20workshop%20factory/) |
| About | Our story | 8 | Landscape (wide) | Craftsperson finishing a signage element: hands, tools, texture | [Unsplash](https://unsplash.com/s/photos/craftsman-hands-tools) · [Pexels](https://www.pexels.com/search/craftsman%20hands%20tools/) |
| About | Quality & craftsmanship | 9 | Portrait | Macro of finished signage: edges, joins, illumination | [Unsplash](https://unsplash.com/s/photos/illuminated-letters-close-up) · [Pexels](https://www.pexels.com/search/illuminated%20letters%20close%20up/) |
| Our Work | Architectural Signage | 1 | Portrait | Completed façade signage, full elevation | [Unsplash](https://unsplash.com/s/photos/building-signage-facade) · [Pexels](https://www.pexels.com/search/building%20signage%20facade/) |
| Our Work | Illuminated Signage | 1 | Landscape (wide) | Illuminated sign at night, street context | [Unsplash](https://unsplash.com/s/photos/illuminated-sign-night-street) · [Pexels](https://www.pexels.com/search/illuminated%20sign%20night%20street/) |
| Our Work | Retail Branding | 3 | Square | Store wall graphics and displays | [Unsplash](https://unsplash.com/s/photos/store-interior-branding) · [Pexels](https://www.pexels.com/search/store%20interior%20branding/) |
| Our Work | Large-Format Printing | 6 | Square | Large flex hoarding installed at height | [Unsplash](https://unsplash.com/s/photos/large-billboard) · [Pexels](https://www.pexels.com/search/large%20billboard/) |
| Our Work | Fabrication | 7 | Landscape (wide) | Signage structure before cladding | [Unsplash](https://unsplash.com/s/photos/steel-structure-fabrication) · [Pexels](https://www.pexels.com/search/steel%20structure%20fabrication/) |
| Our Work | Corporate Branding | 2 | Portrait | Reception logo wall in acrylic or metal letters | [Unsplash](https://unsplash.com/s/photos/reception-logo-wall) · [Pexels](https://www.pexels.com/search/reception%20logo%20wall/) |
| Our Work | Illuminated Signage (detail) | 9 | Square | Macro of LED channel letters glowing | [Unsplash](https://unsplash.com/s/photos/led-channel-letters) · [Pexels](https://www.pexels.com/search/led%20channel%20letters/) |
| Our Work | Architectural Signage (wide) | 4 | Landscape (wide) | ACP cladding with integrated signage | [Unsplash](https://unsplash.com/s/photos/modern-facade-cladding-signage) · [Pexels](https://www.pexels.com/search/modern%20facade%20cladding%20signage/) |
| Contact | Hero background | 1 | Landscape (wide) | Elegant architectural background: façade or signage at dusk, calm composition | [Unsplash](https://unsplash.com/s/photos/architecture-facade-dusk) · [Pexels](https://www.pexels.com/search/architecture%20facade%20dusk/) |
| About | Hero background | 1 | Landscape (wide) | Inside the MORAFY workshop: signs, tools and materials. Subject to the right, darker on the left behind the heading | [Unsplash](https://unsplash.com/s/photos/sign-fabrication-workshop) · [Pexels](https://www.pexels.com/search/sign%20fabrication%20workshop/) |
| Services | Hero background | 1 | Landscape (wide) | Illuminated MORAFY signage on a commercial façade at dusk. Subject to the right, darker on the left behind the heading | [Unsplash](https://unsplash.com/s/photos/illuminated-sign-night-street) · [Pexels](https://www.pexels.com/search/illuminated%20sign%20night%20street/) |
| Infrastructure | Hero background | 1 | Landscape (wide) | Production floor at work: welding, cutting or routing. Subject to the right, darker on the left behind the heading | [Unsplash](https://unsplash.com/s/photos/welding-sparks-workshop) · [Pexels](https://www.pexels.com/search/welding%20sparks%20workshop/) |
| Our Work | Hero background | 1 | Landscape (wide) | A completed MORAFY illuminated sign at night. Subject to the right, darker on the left behind the heading | [Unsplash](https://unsplash.com/s/photos/storefront-illuminated-sign) · [Pexels](https://www.pexels.com/search/storefront%20illuminated%20sign/) |

**Where each slot lives in the code:** Home hero in `src/components/home/Hero.tsx`; Home intro in `Intro.tsx`; manufacturing mosaic in `Manufacturing.tsx`; About photos in `src/app/about/page.tsx`; Contact background in `src/app/contact/page.tsx`; Services, Infrastructure and Our Work in `src/content/site.ts`.
