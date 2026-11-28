# Vitalis Wound Care LLC

> **Healing that stays close to home.**  
> Specialized mobile wound care with compassionate clinical support across Chicago, Illinois, and surrounding communities.

---

## 🌟 Overview
Vitalis Wound Care LLC is dedicated to providing compassionate, hospital-grade in-home wound management, pain control, and advanced tissue therapies. This repository hosts the official landing page and dedicated consultation booking interface.

## ✨ Features
- **Modern Responsive Design**: Mobile-first interface built with vanilla HTML5, CSS3, and JavaScript (zero runtime dependencies), featuring scroll-spy pill navigation, a multi-column footer, bottom-sheet modals, a slide-out mobile drawer, and a floating quick-action bar.
- **Accepted Insurance & On-Page Clinical Approach (`index.html`)**: Clean accepted-insurance trust strip (Medicare, Medicaid, BCBS, Aetna, UHC, Cigna, Humana, Molina Healthcare) plus a connected 3-step *Our Approach* care journey and interactive *Patient FAQ* accordion directly on the main page.
- **Dedicated Booking Page (`book.html`)**: 2-column scheduling workspace with upcoming Mon–Sat date picker, time slot pills, live visit preview, required patient intake (DOB, auto-formatted phone number, live field completion indicators, insurance provider, member ID, `"Other"` specify fields), clipboard copy fallback, and `mailto:` dispatch.
- **Service Highlights**:
  - Chronic Wound Management (debridement, bioengineered skin substitutes, Wound VAC)
  - Pain Management Strategies
  - Clinical Assessment & Documentation
- **Direct Clinic Contact**: Clickable telephone (`773-961-7571`), fax (`702-974-3559`), and email (`admin@vitaliswoundcare.com`) links.
- **SEO & Accessibility**: Local `MedicalBusiness` and `FAQPage` JSON-LD schemas, OpenGraph metadata, keyboard focus trapping, `prefers-reduced-motion` support, `:focus-visible` states, and custom SVG/PNG touch icons.

## 📁 Repository Structure
```
vitalis/
├── index.html              # Main landing page entry point
├── book.html               # Dedicated home visit booking page
├── styles.css              # Shared design system and responsive styles
├── shared.js               # Shared navigation, modal focus, and scroll reveal logic
├── favicon.svg             # High-resolution vector brand favicon
├── apple-touch-icon.png    # 180x180 iOS home screen icon
├── robots.txt              # Search crawler directives
├── sitemap.xml             # Sitemap for landing and booking pages
├── .gitignore              # Git exclusion rules
├── README.md               # Project documentation
└── img/
    ├── hero.jpg            # Optimized hero background and origami heart graphic
    ├── chronic.jpg         # Chronic wound care clinician photograph
    ├── pain.jpg            # Pain management care photograph
    ├── docu.jpg            # Clinical documentation review photograph
    ├── about-team.jpg      # Mobile clinical care team photograph
    └── about-care.jpg      # Bedside patient reassurance photograph
```

## 🚀 Quick Start / Deployment
Since this site is built with standard HTML/CSS/JS:
- **Local Preview**: Double-click `index.html` to open directly in any web browser.
- **GitHub Pages**: Go to **Settings > Pages** in your GitHub repository and select the `main` branch to host live for free.
- **Netlify / Vercel**: Drag and drop the folder or connect your Git repository.

---

© 2026 Vitalis Wound Care LLC. All rights reserved.
