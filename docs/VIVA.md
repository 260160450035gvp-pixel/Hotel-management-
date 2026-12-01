# Viva Questions and Answers

**1. What is the MERN stack?** MongoDB, Express, React and Node.js: JavaScript on the client, server and database queries.

**2. What is React and what is a component?** A library for building user interfaces. A component is a reusable function that returns JSX.

**3. What is JSX?** HTML-like syntax inside JavaScript, compiled to function calls.

**4. Difference between props and state?** Props are passed in by the parent and are read-only; state belongs to the component and changing it re-renders it.

**5. What do useState, useEffect and useContext do?** Store local state; run side effects such as API calls after rendering; read shared data without passing props down.

**6. Why use Vite?** Fast development server with hot reload and an optimised production build.

**7. What is React Router?** It shows different components for different URLs without reloading the page.

**8. How are protected routes built here?** `ProtectedRoute` checks the user from AuthContext and either renders `<Outlet />` or redirects to login.

**9. Is frontend route protection enough?** No. It only improves the experience. The server checks the token and role on every request.

**10. What is Axios and an interceptor?** An HTTP client. An interceptor runs for every request or response; ours adds the token and handles 401.

**11. What is Node.js?** A JavaScript runtime outside the browser, with non-blocking I/O.

**12. What is Express middleware?** A function with `(req, res, next)` that runs between the request and the response, such as `express.json()` or `protect`.

**13. What is a REST API?** Resources identified by URLs and handled with HTTP methods: GET reads, POST creates, PUT updates, DELETE removes.

**14. 401 vs 403?** 401: you are not authenticated. 403: you are authenticated but not allowed.

**15. What is CORS?** A browser rule that blocks cross-origin requests unless the server allows them. Ports 5173 and 5000 are different origins.

**16. What is MongoDB?** A document database storing JSON-like documents in collections.

**17. What is Mongoose?** A library providing schemas, validation, hooks and queries for MongoDB.

**18. What is an ObjectId reference and populate?** A field holding another document's ID; `populate` fetches that document.

**19. Why hash passwords? Why bcrypt?** So the real password is never stored. bcrypt adds a salt and is deliberately slow, which resists guessing.

**20. Hashing vs encryption?** Hashing is one-way; encryption can be reversed with a key.

**21. What is a JWT?** A signed token with header, payload and signature. The server can verify it was not altered. The payload is readable, so it holds no secrets.

**22. Authentication vs authorization?** Who you are vs what you may do.

**23. How do you stop a user becoming admin?** Registration ignores `role`, and the update API rejects role changes. The admin is created by the seed script.

**24. How do you prevent double booking?** The overlap condition (`checkIn < newCheckOut && checkOut > newCheckIn`) plus a per-room lock.

**25. Why calculate the price on the server?** Anyone can change a request from the browser.

**26. What is async/await?** Syntax for working with promises in a readable, top-to-bottom style.

**27. Why `asyncHandler`?** Express 4 does not catch rejected promises by itself.

**28. What is a `.env` file and why not commit it?** Configuration and secrets kept outside the code.

**29. How is search made safe?** Special regex characters are escaped, and inputs are checked to be text.

**30. How does pagination work?** `skip((page - 1) * limit).limit(limit)` and a total count.

**31. How are images uploaded?** The browser sends FormData; Multer saves the file; MongoDB stores only its path.

**32. What does the aggregation pipeline do here?** `$match` and `$group` calculate revenue and monthly figures for the dashboard.

**33. git add, commit, push?** Stage changes, record them locally, send them to the remote.

**34. What is a branch and a merge?** A separate line of work, later combined into main.

**35. What would you improve?** Online payments, email notifications, httpOnly cookies, rate limiting, database transactions and deployment.
