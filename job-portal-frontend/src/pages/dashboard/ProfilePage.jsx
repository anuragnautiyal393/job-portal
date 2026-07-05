import React, { useEffect, useState, useCallback, useRef } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiUpload,
  FiFileText,
  FiTrash2,
  FiPlus,
  FiX,
  FiUser,
} from "react-icons/fi";
import { userService } from "../../api";

import { calculateProfileCompletion } from "../../utils/ProfileCompletion.js";
import Card from "../../components/ui/Card.jsx";
import Input from "../../components/ui/Input.jsx";
import Button from "../../components/ui/Button.jsx";
import Loader from "../../components/ui/Loader.jsx";

// Same defensive-envelope pattern used throughout the app.
const extractProfile = (payload) => {
  if (!payload) return null;
  if (payload.email || payload.name) return payload;
  if (payload.data?.email || payload.data?.name) return payload.data;
  if (payload.user) return payload.user;
  if (payload.data?.user) return payload.data.user;
  return payload.data ?? null;
};

// GET /users/resume shape isn't documented beyond the endpoint existing —
// handle a plain URL string, { resumeUrl }, { url }, or { data: {...} }.
const extractResumeUrl = (payload) => {
  if (!payload) return null;
  if (typeof payload === "string") return payload;

  return (
    payload.resume?.url ||
    payload.data?.resume?.url ||
    payload.resumeUrl ||
    payload.url ||
    payload.data?.resumeUrl ||
    payload.data?.url ||
    null
  );
};

const emptyEducation = () => ({
  degree: "",
  institution: "",
  startYear: "",
  endYear: "",
});
const emptyExperience = () => ({
  jobtitle: "",
  company: "",
  startDate: "",
  endDate: "",
  description: "",
});

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);

  const [resumeUrl, setResumeUrl] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(true);
  const [resumeUploading, setResumeUploading] = useState(false);
  const resumeInputRef = useRef(null);

  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "", phone: "", location: "", bio: "" },
  });

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await userService.getUserProfile();
      const data = extractProfile(response.data);
      setProfile(data);
      reset({
        name: data?.name || "",
        phone: data?.phone || "",
        location: data?.location || "",
        bio: data?.bio || "",
      });
      setSkills(Array.isArray(data?.skills) ? data.skills : []);
      setEducation(Array.isArray(data?.education) ? data.education : []);
      setExperience(Array.isArray(data?.experience) ? data.experience : []);
      setPhotoUrl(
        data?.profilePhoto?.url || data?.photo || data?.profileImage || null,
      );
    } catch (err) {
      console.error("FULL PROFILE ERROR:", err);

      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Failed to load your profile. Please try again.";

      console.log("Message:", message);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [reset]);

  const fetchResume = useCallback(async () => {
    setResumeLoading(true);
    try {
      const response = await userService.getResume();
      setResumeUrl(extractResumeUrl(response.data));
    } catch (err) {
      // A 404 here just means no resume has been uploaded yet — not an error.
      setResumeUrl(null);
    } finally {
      setResumeLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
    fetchResume();
  }, [fetchProfile, fetchResume]);

  const completion = calculateProfileCompletion(
    profile ? { ...profile, skills, education, experience } : null,
    Boolean(resumeUrl),
  );

  // ---- Skills ----
  const addSkill = () => {
    const value = skillInput.trim();
    if (!value) return;
    if (skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      setSkillInput("");
      return;
    }
    setSkills((prev) => [...prev, value]);
    setSkillInput("");
  };

  const removeSkill = (skill) => {
    setSkills((prev) => prev.filter((item) => item !== skill));
  };

  // ---- Education ----
  const addEducation = () =>
    setEducation((prev) => [...prev, emptyEducation()]);
  const updateEducation = (index, field, value) =>
    setEducation((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  const removeEducation = (index) =>
    setEducation((prev) => prev.filter((_, i) => i !== index));

  // ---- Experience ----
  const addExperience = () =>
    setExperience((prev) => [...prev, emptyExperience()]);
  const updateExperience = (index, field, value) =>
    setExperience((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  const removeExperience = (index) =>
    setExperience((prev) => prev.filter((_, i) => i !== index));

  // ---- Save profile ----
  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = {
        name: values.name,
        phone: values.phone,
        location: values.location,
        bio: values.bio,
        skills,
        education,
        experience,
      };
      const response = await userService.updateUserProfile(payload);
      const updated = extractProfile(response.data) || payload;
      setProfile(updated);
      toast.success("Profile updated successfully");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to update your profile. Please try again.";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // ---- Resume ----
  const handleResumeSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Please upload a PDF file.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    setResumeUploading(true);
    try {
      const response = await userService.uploadResume(formData);
      const url = extractResumeUrl(response.data) || URL.createObjectURL(file);
      setResumeUrl(url);
      toast.success("Resume uploaded successfully");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to upload your resume. Please try again.";
      toast.error(message);
    } finally {
      setResumeUploading(false);
      event.target.value = "";
    }
  };

  const handleResumeDelete = async () => {
    try {
      await deleteResume();
      setResumeUrl(null);
      toast.success("Resume removed");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to remove your resume. Please try again.";
      toast.error(message);
    }
  };

  // ---- Photo ----
  const handlePhotoSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("photo", file);

    setPhotoUploading(true);
    try {
      const response = await userService.updateProfilePhoto(formData);
      const updated = extractProfile(response.data);
      const newPhotoUrl =
        updated?.profilePhoto?.url ||
        updated?.photo ||
        updated?.profileImage ||
        URL.createObjectURL(file);
      setPhotoUrl(newPhotoUrl);
      toast.success("Profile photo updated");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to update your photo. Please try again.";
      toast.error(message);
    } finally {
      setPhotoUploading(false);
      event.target.value = "";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="flex flex-col items-center gap-3 py-12 text-center">
        <FiAlertCircle className="text-red-500" size={28} />
        <p className="text-sm font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
        <Button variant="outline" size="sm" onClick={fetchProfile}>
          Try again
        </Button>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Keep your profile up to date to improve your chances with recruiters.
        </p>
      </div>

      {/* Profile completion */}
      <Card className="mb-6">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            Profile completion
          </span>
          <span className="font-semibold text-primary-600">
            {completion.percentage}%
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-primary-600 transition-all"
            style={{ width: `${completion.percentage}%` }}
          />
        </div>
      </Card>

      {/* Photo + resume */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="flex flex-col items-center text-center">
          <div className="mb-3 h-20 w-20 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                <FiUser size={28} />
              </div>
            )}
          </div>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoSelect}
          />
          <Button
            variant="outline"
            size="sm"
            isLoading={photoUploading}
            onClick={() => photoInputRef.current?.click()}
          >
            <FiUpload size={14} /> {photoUrl ? "Change photo" : "Upload photo"}
          </Button>
        </Card>

        <Card className="flex flex-col items-center justify-center text-center">
          <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
            <FiFileText size={24} />
          </div>
          {resumeLoading ? (
            <Loader size="sm" />
          ) : resumeUrl ? (
            <>
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mb-3 text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                View current resume
              </a>
              <div className="flex gap-2">
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleResumeSelect}
                />
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={resumeUploading}
                  onClick={() => resumeInputRef.current?.click()}
                >
                  <FiUpload size={14} /> Replace
                </Button>
                <Button variant="danger" size="sm" onClick={handleResumeDelete}>
                  <FiTrash2 size={14} /> Remove
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
                No resume uploaded yet
              </p>
              <input
                ref={resumeInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleResumeSelect}
              />
              <Button
                size="sm"
                isLoading={resumeUploading}
                onClick={() => resumeInputRef.current?.click()}
              >
                <FiUpload size={14} /> Upload resume (PDF)
              </Button>
            </>
          )}
        </Card>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-6"
        noValidate
      >
        {/* Basic info */}
        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
            Basic information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              error={errors.name?.message}
              {...register("name", { required: "Name is required" })}
            />
            <Input
              label="Email"
              value={profile?.email || ""}
              disabled
              readOnly
            />
            <Input
              label="Phone"
              placeholder="e.g. +1 555 123 4567"
              {...register("phone")}
            />
            <Input
              label="Location"
              placeholder="e.g. New York, NY"
              {...register("location")}
            />
          </div>
          <div className="mt-4 flex flex-col gap-1.5">
            <label
              htmlFor="bio"
              className="text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Bio
            </label>
            <textarea
              id="bio"
              rows={3}
              placeholder="A short summary about yourself"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
                placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
              {...register("bio")}
            />
          </div>
        </Card>

        {/* Skills */}
        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
            Skills
          </h2>
          <div className="flex gap-2">
            <Input
              containerClassName="flex-1"
              placeholder="e.g. React"
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addSkill();
                }
              }}
            />
            <Button type="button" variant="outline" onClick={addSkill}>
              <FiPlus size={16} /> Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="hover:text-red-600"
                  >
                    <FiX size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </Card>

        {/* Education */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Education
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addEducation}
            >
              <FiPlus size={14} /> Add
            </Button>
          </div>
          {education.length === 0 ? (
            <p className="text-sm text-slate-400">No education added yet.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {education.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2"
                >
                  <Input
                    label="Degree"
                    value={item.degree}
                    onChange={(event) =>
                      updateEducation(index, "degree", event.target.value)
                    }
                  />
                  <Input
                    label="Institution"
                    value={item.institution}
                    onChange={(event) =>
                      updateEducation(index, "institution", event.target.value)
                    }
                  />
                  <Input
                    label="Start year"
                    value={item.startYear}
                    onChange={(event) =>
                      updateEducation(index, "startYear", event.target.value)
                    }
                  />
                  <Input
                    label="End year"
                    value={item.endYear}
                    onChange={(event) =>
                      updateEducation(index, "endYear", event.target.value)
                    }
                  />
                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => removeEducation(index)}
                    >
                      <FiTrash2 size={14} /> Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Experience */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Experience
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addExperience}
            >
              <FiPlus size={14} /> Add
            </Button>
          </div>
          {experience.length === 0 ? (
            <p className="text-sm text-slate-400">No experience added yet.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {experience.map((item, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800 sm:grid-cols-2"
                >
                  <Input
                    label="Job title"
                    value={item.jobtitle}
                    onChange={(event) =>
                      updateExperience(index, "jobtitle", event.target.value)
                    }
                  />
                  <Input
                    label="Company"
                    value={item.company}
                    onChange={(event) =>
                      updateExperience(index, "company", event.target.value)
                    }
                  />
                  <Input
                    label="Start date"
                    type="date"
                    value={item.startDate}
                    onChange={(event) =>
                      updateExperience(index, "startDate", event.target.value)
                    }
                  />
                  <Input
                    label="End date"
                    type="date"
                    value={item.endDate}
                    onChange={(event) =>
                      updateExperience(index, "endDate", event.target.value)
                    }
                  />
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(event) =>
                        updateExperience(
                          index,
                          "description",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                        dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => removeExperience(index)}
                    >
                      <FiTrash2 size={14} /> Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={saving}>
            Save profile
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
