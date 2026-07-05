// Decides where to send a user right after login/register, or when they
// land on an auth page while already signed in.
//
// - `from` takes priority: ProtectedRoute stores the path the user was
//   trying to reach before being bounced to /login, so we send them back.
// - Otherwise, route by role: recruiters land on their job management
//   dashboard, everyone else lands on the general dashboard.
const getRedirectPath = (role, from) => {
  if (from) return from;
  if (role === "recruiter") return "/dashboard/my-jobs";
  if (role === "jobseeker") return "/dashboard";
  return "/dashboard";
};

export default getRedirectPath;