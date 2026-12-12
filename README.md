# FORTE - Gym & Fitness HTML Template
Built with HTML, Tailwind CSS v4 (CLI), Preline UI, Swiper and AOS. Designed & developed by WT GENIOUS.

## Setup
    npm install        # installs deps and copies preline.js, swiper and aos into assets/
    npm run dev        # watch and build assets/css/output.css
    npm run build      # minified production build

## Structure
    index.html
    pages/  about, services, service-details, trainers, packages, blog, blog-details, contact
    assets/ css (input.css, output.css), js (main.js, preline.js), images

`service-details.html` and `blog-details.html` are single templates for every service / post.
Images are hotlinked from Unsplash/Pexels; download them into assets/images/ before going live.
Colors and fonts live in the @theme block of assets/css/input.css.
