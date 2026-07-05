// Computes a simple profile-completion percentage from whichever of these
// fields the backend profile document actually has populated. Field names
// follow the common job-portal user-profile shape (phone, location, bio,
// skills, education, experience) — adjust here if the real backend schema
// uses different names, since this is the single place completion logic
// lives (both DashboardPage and ProfilePage import from here).
const CHECKLIST = [
  { key: "name", check: (profile) => Boolean(profile?.name) },
  { key: "email", check: (profile) => Boolean(profile?.email) },
  { key: "phone", check: (profile) => Boolean(profile?.phone) },
  { key: "location", check: (profile) => Boolean(profile?.location) },
  { key: "bio", check: (profile) => Boolean(profile?.bio) },
  {
    key: "skills",
    check: (profile) => Array.isArray(profile?.skills) && profile.skills.length > 0,
  },
  {
    key: "education",
    check: (profile) =>
      Array.isArray(profile?.education) && profile.education.length > 0,
  },
  {
    key: "experience",
    check: (profile) =>
      Array.isArray(profile?.experience) && profile.experience.length > 0,
  },
  { key: "profilePhoto", check: (profile) => Boolean(profile?.photo || profile?.profileImage) },
];

// `hasResume` is passed in separately since it comes from a different
// endpoint (GET /users/resume) rather than the profile document itself.
export const calculateProfileCompletion = (profile, hasResume) => {
  if (!profile) return { percentage: 0, completedCount: 0, totalCount: CHECKLIST.length + 1 };

  const completedCount =
    CHECKLIST.filter((item) => item.check(profile)).length + (hasResume ? 1 : 0);
  const totalCount = CHECKLIST.length + 1; // +1 for resume
  const percentage = Math.round((completedCount / totalCount) * 100);

  return { percentage, completedCount, totalCount };
};

export default calculateProfileCompletion;