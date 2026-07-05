# Job Portal — Frontend Foundation

React + Vite + Tailwind frontend scaffold wired to the existing MERN backend
at `http://localhost:5000/api/v1`.

## Setup

```
npm install
cp .env.example .env
npm run dev
```

## Folder structure

```
src/
  api/                  Axios instance + one service file per backend resource
    axiosInstance.js    Single axios instance, Bearer token interceptor
    authService.js       /auth/*
    userService.js       /users/*
    jobService.js         /jobs/*
    applicationService.js /applications/*
    savedJobService.js    /saved-jobs/*
    index.js             Barrel export

  context/
    AuthContext.jsx      user, token, login/register/logout, /auth/me hydration
    ThemeContext.jsx     light/dark mode, persisted in localStorage

  routes/
    ProtectedRoute.jsx   Redirects to /login if not authenticated
    RoleBasedRoute.jsx   Restricts a route subtree to given roles

  components/
    common/
      Button.jsx
      Input.jsx
      Loader.jsx
    layout/
      Navbar.jsx
      Footer.jsx
      MainLayout.jsx      Public pages (navbar + footer + outlet)
      DashboardLayout.jsx Authenticated pages (navbar + sidebar + outlet)
      Sidebar.jsx         Role-aware dashboard navigation

  utils/
    toast.js              react-hot-toast setup (<ToastProvider /> + showToast)

  App.jsx                 Route tree (public / protected / role-based)
  main.jsx                Providers: Router > ThemeProvider > AuthProvider
  index.css               Tailwind directives + base styles
```

## Notes

- JWT is stored in `localStorage` under the key `jwt_token` and attached to
  every request automatically via the axios request interceptor.
- A `401` response anywhere clears the stored token and local user state
  (response interceptor + `AuthContext`).
- Only the endpoints listed in the spec are called anywhere in `src/api`.
- Page components (Home, Login, Register, Job listing/details, Dashboard
  screens, etc.) are intentionally not included yet — `App.jsx` currently
  renders lightweight `<Placeholder />` components in their place so the
  routing, layouts, and auth guards are fully wired and testable. Swap each
  placeholder for the real page as it's built.
- Toggle dark mode from the Navbar; the choice persists across reloads.
