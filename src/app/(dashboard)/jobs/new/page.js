"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CustomDropdown from "@/components/ui/dropdown";

export default function NewJobPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    department: "",
    location: "",
    workMode: "Office",
    experienceRequired: "",
    salaryRange: "",
    employmentType: "Full-time",
    requiredSkills: "",
    description: "",
    vacancies: "",
    lastDateToApply: "",
    contactName: "",
    contactEmail: "",
    status: "Draft",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.department.trim()) {
      setError("Job title and department are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();
      if (!result.success) throw new Error(result.error || "Failed to create job");

      router.push("/jobs");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "px-3 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600";
  const selectClass =
    "px-3 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600";
  const labelClass = "text-sm font-medium text-gray-700";

  return (
    <div className="flex flex-col gap-6 pb-12 w-full">
      <div className="border-b border-gray-150 pb-4">
        <h1 className="text-xl font-bold text-gray-900">New job</h1>
        <p className="mt-1 text-sm text-gray-500">Provide job details and specifications to generate the form.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column - General Details */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-1.5 mb-1">Job Profile & Details</h2>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="title" className={labelClass}>Job title</label>
                <input id="title" name="title" type="text" value={form.title} onChange={handleChange} placeholder="e.g. Business Development Executive" className={inputClass} required />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="department" className={labelClass}>Department</label>
                <input id="department" name="department" type="text" value={form.department} onChange={handleChange} placeholder="e.g. Sales & Marketing" className={inputClass} required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="location" className={labelClass}>Location</label>
                <input id="location" name="location" type="text" value={form.location} onChange={handleChange} placeholder="e.g. Kaushambi, Ghaziabad" className={inputClass} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="status" className={labelClass}>Status</label>
                <CustomDropdown
                  value={form.status}
                  onChange={(val) => setForm({ ...form, status: val })}
                  options={["Draft", "Active", "Closed"]}
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="workMode" className={labelClass}>Work mode</label>
                <CustomDropdown
                  value={form.workMode}
                  onChange={(val) => setForm({ ...form, workMode: val })}
                  options={["Office", "Remote", "Hybrid"]}
                  className="w-full"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="employmentType" className={labelClass}>Employment type</label>
                <CustomDropdown
                  value={form.employmentType}
                  onChange={(val) => setForm({ ...form, employmentType: val })}
                  options={["Full-time", "Part-time", "Internship", "Contract"]}
                  className="w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="experienceRequired" className={labelClass}>Experience required</label>
                <input id="experienceRequired" name="experienceRequired" type="text" value={form.experienceRequired} onChange={handleChange} placeholder="e.g. 6 months to 2 years" className={inputClass} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="salaryRange" className={labelClass}>Salary range</label>
                <input id="salaryRange" name="salaryRange" type="text" value={form.salaryRange} onChange={handleChange} placeholder="e.g. 20k CTC to 30k CTC" className={inputClass} />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="requiredSkills" className={labelClass}>Required skills</label>
              <input id="requiredSkills" name="requiredSkills" type="text" value={form.requiredSkills} onChange={handleChange} placeholder="e.g. Communication, CRM" className={inputClass} />
            </div>
          </div>

          {/* Right Column - Description & Operations */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-gray-900 border-b border-gray-100 pb-1.5 mb-1">Job Description & HR Contact</h2>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="description" className={labelClass}>Job description</label>
              <textarea id="description" name="description" rows={6} value={form.description} onChange={handleChange} placeholder="Paste the full job description here" className={`${inputClass} resize-y`} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="vacancies" className={labelClass}>Number of vacancies</label>
                <input id="vacancies" name="vacancies" type="text" value={form.vacancies} onChange={handleChange} placeholder="e.g. 5-7" className={inputClass} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="lastDateToApply" className={labelClass}>Last date to apply</label>
                <input id="lastDateToApply" name="lastDateToApply" type="text" value={form.lastDateToApply} onChange={handleChange} placeholder="e.g. within a week of posting" className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contactName" className={labelClass}>HR contact name</label>
                <input id="contactName" name="contactName" type="text" value={form.contactName} onChange={handleChange} placeholder="e.g. Ankita Tiwari" className={inputClass} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contactEmail" className={labelClass}>HR contact email</label>
                <input id="contactEmail" name="contactEmail" type="email" value={form.contactEmail} onChange={handleChange} placeholder="e.g. hr@company.in" className={inputClass} />
              </div>
            </div>
          </div>

        </div>

        {error && <p className="text-sm text-red-650 font-medium">{error}</p>}

        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100 justify-end">
          <button type="button" onClick={() => router.push("/jobs")} className="px-4 py-2 rounded-lg text-sm font-medium text-gray-650 hover:bg-gray-50 border border-gray-200 cursor-pointer transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer transition-colors">
            {loading ? "Creating..." : "Create job"}
          </button>
        </div>
      </form>
    </div>
  );
}
