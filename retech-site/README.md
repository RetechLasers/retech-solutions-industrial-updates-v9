
  # Update Internship Section

  This is a code bundle for Update Internship Section. The original project is available at https://www.figma.com/design/SJVaBtVQSdREmuJBxWMRUd/Update-Internship-Section.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  
## Retech Admin CMS controls

- Open the site and use the Admin entry from the Contacts area to log in.
- Default admin password for this build: `retech2026`.
- Change the password from **Admin → Security** after first login.
- Admin controls include:
  - Careers: add/delete job openings without removing the Careers tab.
  - Product Updates: add/edit/delete updates.
  - Ventures: add/edit/delete venture entries.
  - Events: add/edit/delete event entries.
  - Photos: upload/delete photos for event pages.
  - Logos: separate Client, Student-joined Company, and College/Academic logo collections.
  - Reviews: separate Client, Student, and Staff review categories.
  - Academic Partnerships: add/edit/delete partnership entries.
  - Contacts: update phone, WhatsApp, email, address, map and social links.
- Content is stored in browser `localStorage` in this frontend-only build. For shared administration across multiple devices/users, connect these collections to a backend or CMS.

## PowerShell setup

```powershell
cd "retech solution"
npm install
npm run dev
```

Then open the local URL printed by Vite, normally `http://localhost:5173/`.

## 2026-08-25 update

Corrections added in this package:

- Header redesigned based on reference image 2: logo centered on top and all navigation tabs placed in one straight row underneath.
- Mobile menu remains collapsed and aligned for small screens.
- Footer cleaned and aligned; Admin Login is now available in the footer in place of Privacy Policy.
- Careers section keeps the Careers tab and openings manager. Apply buttons now use email: carrers.retech@gmail.com.
- Machine service number added: 7448800119.
- Admin Contacts panel can edit phone, WhatsApp, machine service, email, careers email, address, location label, map URL, and social media links.
- Admin Contacts panel can add and delete new social media links.
- Reference mockup image included at: design-reference/header-footer-reference-image-2.png.
