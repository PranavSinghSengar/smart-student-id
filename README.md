# Smart Student ID (AI Face Login)

Features: face recognition se register/login, automatic Student ID, photo wala ID card (PNG download), ID + password backup login.

## GitHub par live kaise karein
1. github.com par account banayein / login karein.
2. **+** > **New repository**. Naam: `smart-student-id`, **Public** chunein, **Create repository**.
3. **uploading an existing file** link par click karein.
4. `index.html`, `app.js`, `README.md` teeno drag karein, phir **Commit changes**.
5. **Settings** > **Pages**. Source: **Deploy from a branch**, Branch: **main**, folder **/(root)**, **Save**.
6. 1-2 minute baad link milega: `https://USERNAME.github.io/smart-student-id/`

## Use kaise karein
1. Link kholein aur camera **Allow** karein.
2. Naam, course, password daal kar **Register karein**.
3. Agli baar **Face se login** dabayein, ya Student ID + password use karein.

## Computer par test
Folder me `python -m http.server 8000` chalayein, phir http://localhost:8000 kholein.

## Zaroori baat (limitations)
- Ye demo / college project hai. Data sirf usi browser (localStorage) me save hota hai, dusre phone par nahi dikhega.
- Photo dikha kar face login ko dhoka diya ja sakta hai, aur browser ka data badla ja sakta hai. Real college system ke liye server, database aur liveness check chahiye.
- Kisi aur ka face register karne se pehle uski permission lein.
