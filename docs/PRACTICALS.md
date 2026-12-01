# Practicals 6 to 14

| Practical | Topic | Where to show it |
|---|---|---|
| 6 | Forms and routing | `routes/AppRoutes.jsx`, `Register.jsx`, `Contact.jsx` (validation) |
| 7 | API integration | `hooks/useFetch.js`, `Rooms.jsx` (cards, search, filters), `Facilities.jsx` |
| 8 | Node.js and Express | `server.js`, `app.js`, `routes/` |
| 9 | REST CRUD | room, user, booking and facility controllers (users are created via register) |
| 10 | MongoDB | `config/db.js`, `models/`, view data in Compass |
| 11 | Postman | `postman/hotel-management-api.json` |
| 12 | React with Express | `services/api.js`, admin Rooms and Facilities pages (add, update, delete) |
| 13 | Git and GitHub | commands below, `.gitignore`, `README.md` |
| 14 | Mini project | the complete application |

## Practical 11: Postman
1. Start the backend and run the seed.
2. Postman > Import > `postman/hotel-management-api.json`.
3. Open the collection's **Variables** tab and set `adminEmail` and `adminPassword` to match your `.env`.
4. Click **Run** to run the whole collection **in order** (later requests use IDs saved by earlier ones).
5. Each request name ends with its expected status code, for example `[409]`.

The collection creates its own test records and removes them in the Cleanup folder.
To test image upload by hand: POST `/api/rooms` with Body > form-data, the room fields, and a File field named `imageFiles`.

## Practical 13: Git and GitHub
Run these yourself from the project folder, so the history is your own work.
```bash
git init
git branch -M main
git config user.name "Your Name"
git config user.email "you@example.com"

git add .gitignore README.md
git commit -m "chore: add readme and gitignore"
git add backend
git commit -m "feat: add Express API with MongoDB models and authentication"
git add frontend
git commit -m "feat: add React frontend with user and admin pages"
git add postman docs
git commit -m "docs: add Postman collection and documentation"

# Branch and merge
git checkout -b feature/footer-update
# edit a line in frontend/src/components/Footer.jsx and save
git add frontend/src/components/Footer.jsx
git commit -m "style: update footer text"
git checkout main
git merge --no-ff feature/footer-update -m "merge: footer update"
git log --oneline --graph

# Create an EMPTY repository on github.com first, then:
git remote add origin https://github.com/YOUR_USERNAME/hotel-management-system.git
git push -u origin main
git push origin feature/footer-update
```
Before pushing, run `git status` and confirm that no `.env` file or `node_modules` folder is listed.

## Final test checklist
- [ ] Register, log out, log in; a duplicate email is refused
- [ ] Search by dates; open a room; book it
- [ ] Booking the same room and dates again is refused
- [ ] Cancel a booking from My Bookings
- [ ] Change profile details and password
- [ ] Guest cannot open `/admin/dashboard`; logged-out visitor cannot open `/profile`
- [ ] Admin: add, edit (with image upload) and delete a room
- [ ] Admin: add, edit and delete a facility
- [ ] Admin: confirm and reject bookings; mark payment
- [ ] Admin: deactivate a user, then check that user cannot log in
- [ ] Send a contact message; read and delete it as admin
- [ ] Check the pages at mobile width (browser DevTools)
- [ ] Data is still there after restarting the backend
