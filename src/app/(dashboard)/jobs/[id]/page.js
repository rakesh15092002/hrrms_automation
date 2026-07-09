"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ExternalLink, 
  UserCheck,
  UserX,
  FileText,
  Plus,
  Trash2,
  Eye,
  Copy,
  Check,
  X,
  GripVertical
} from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import CustomDropdown from "@/components/ui/dropdown";
import {
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/data-table";

export default function JobDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Custom Form Builder state
  const [customForm, setCustomForm] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savingForm, setSavingForm] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);

  // Tabs state: "details", "applied", "shortlisted", "result"
  const [activeTab, setActiveTab] = useState("details");

  // Selection states for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkSelectCount, setBulkSelectCount] = useState("10");

  // Edit Job fields state
  const [editForm, setEditForm] = useState({
    title: "",
    department: "",
    location: "",
    workMode: "Office",
    employmentType: "Full-time",
    experienceRequired: "",
    salaryRange: "",
    description: "",
    vacancies: "",
    lastDateToApply: "",
    contactName: "",
    contactEmail: "",
  });

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3000);
  };

  async function loadJobDetails() {
    if (!id) return;
    try {
      const response = await fetch(`/api/jobs?id=${id}`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load job details.");
      }

      setJob(result.data.job);
      setCandidates(result.data.candidates || []);

      // Populate edit form
      if (result.data.job) {
        setEditForm({
          title: result.data.job.title || "",
          department: result.data.job.department || "",
          location: result.data.job.location || "",
          workMode: result.data.job.workMode || "Office",
          employmentType: result.data.job.employmentType || "Full-time",
          experienceRequired: result.data.job.experienceRequired || "",
          salaryRange: result.data.job.salaryRange || "",
          description: result.data.job.description || "",
          vacancies: result.data.job.vacancies || "",
          lastDateToApply: result.data.job.lastDateToApply || "",
          contactName: result.data.job.contactName || "",
          contactEmail: result.data.job.contactEmail || "",
        });

        // Initialize customForm config
        setCustomForm(result.data.job.customForm || {
          status: "Draft",
          fields: [
            { id: "name", type: "text", label: "Full Name", required: true },
            { id: "email", type: "text", label: "Email Address", required: true },
            { id: "resume", type: "file", label: "Upload Resume", required: true }
          ]
        });

        // Auto-generate formSlug if not set
        if (!result.data.job.formSlug) {
          const defaultSlug = Math.random().toString(36).substring(2, 10).toUpperCase();
          void fetch(`/api/jobs?id=${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ formSlug: defaultSlug })
          }).then(r => r.json()).then(res => {
            if (res.success) {
              setJob(res.data);
            }
          });
        }
      }
    } catch (error) {
      console.error("Failed to load job details:", error);
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadJobDetails();
  }, [id]);

  async function handleCopyLink() {
    if (!job?.formLink) return;
    await navigator.clipboard.writeText(job.formLink);
    setCopied(true);
    showToast("Copied to clipboard!");
    window.setTimeout(() => setCopied(false), 1500);
  }

  async function handleSaveJobFields(e) {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(`/api/jobs?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to save job details.");
      }

      setJob(result.data);
      showToast("Job details saved successfully!");
    } catch (error) {
      console.error("Failed to save job details:", error);
      showToast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(newStatus) {
    try {
      const response = await fetch(`/api/jobs?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update status.");
      }

      setJob((prev) => ({ ...prev, status: newStatus }));
      showToast(`Job status updated to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update job status:", error);
      showToast(error.message, "error");
    }
  }

  async function handleCandidateStatusUpdate(candidateId, newStatus) {
    try {
      const response = await fetch("/api/candidates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: candidateId, status: newStatus }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update candidate status.");
      }

      // Refresh data inline
      await loadJobDetails();
      showToast("Candidate stage updated!");
    } catch (error) {
      console.error("Candidate update failed:", error);
      showToast(error.message, "error");
    }
  }

  async function handleBulkShortlist() {
    if (selectedIds.length === 0) {
      showToast("Please select candidates first.", "error");
      return;
    }

    try {
      const response = await fetch("/api/candidates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds, status: "Screening" }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update candidates.");
      }

      await loadJobDetails();
      setSelectedIds([]);
      showToast(`Successfully shortlisted ${selectedIds.length} candidates!`);
    } catch (error) {
      console.error("Bulk shortlist failed:", error);
      showToast(error.message, "error");
    }
  }

  function handleBulkSelectOk() {
    const listToSelectFrom = activeTab === "applied"
      ? candidates.filter(c => c.status === "Applied" || !c.status)
      : candidates.filter(c => c.status === "Screening" || c.status === "Interview");

    let count = listToSelectFrom.length;
    if (bulkSelectCount !== "all") {
      count = Math.min(parseInt(bulkSelectCount, 10), listToSelectFrom.length);
    }

    const idsToSelect = listToSelectFrom.slice(0, count).map(c => c.id);
    setSelectedIds(idsToSelect);
  }

  function handleToggleSelectCandidate(candidateId) {
    setSelectedIds(prev => 
      prev.includes(candidateId) 
        ? prev.filter(cId => cId !== candidateId) 
        : [...prev, candidateId]
    );
  }

  function handleRevokeLink() {
    updateJobFieldsInline({ formLink: "", jobStatus: "Failed" });
    showToast("Application form link revoked.", "error");
  }

  async function updateJobFieldsInline(fields) {
    try {
      const response = await fetch(`/api/jobs?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update job.");
      }

      setJob(result.data);
    } catch (error) {
      console.error(error);
    }
  }

  function handleAddField(type) {
    if (!customForm) return;
    const newField = {
      id: `field_${Date.now()}`,
      type: type,
      label: type === "text" ? "New Text Input" : type === "checkbox" ? "New Checkbox Options" : "New File Upload",
      required: false,
      options: type === "checkbox" ? ["Option 1"] : undefined
    };
    setCustomForm({
      ...customForm,
      fields: [...customForm.fields, newField]
    });
  }

  function handleDeleteField(fieldId) {
    if (fieldId === "name" || fieldId === "email" || fieldId === "resume") {
      showToast("Core fields (Name, Email, Resume) cannot be deleted.", "error");
      return;
    }
    setCustomForm({
      ...customForm,
      fields: customForm.fields.filter(f => f.id !== fieldId)
    });
  }

  function handleUpdateField(fieldId, updates) {
    setCustomForm({
      ...customForm,
      fields: customForm.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f)
    });
  }

  function handleAddOption(fieldId) {
    setCustomForm({
      ...customForm,
      fields: customForm.fields.map(f => {
        if (f.id === fieldId) {
          return { ...f, options: [...(f.options || []), `Option ${(f.options || []).length + 1}`] };
        }
        return f;
      })
    });
  }

  function handleUpdateOption(fieldId, optionIndex, newVal) {
    setCustomForm({
      ...customForm,
      fields: customForm.fields.map(f => {
        if (f.id === fieldId) {
          const nextOptions = [...(f.options || [])];
          nextOptions[optionIndex] = newVal;
          return { ...f, options: nextOptions };
        }
        return f;
      })
    });
  }

  function handleDeleteOption(fieldId, optionIndex) {
    setCustomForm({
      ...customForm,
      fields: customForm.fields.map(f => {
        if (f.id === fieldId) {
          return { ...f, options: (f.options || []).filter((_, idx) => idx !== optionIndex) };
        }
        return f;
      })
    });
  }

  async function handleSaveFormConfig() {
    setSavingForm(true);
    try {
      const res = await fetch(`/api/jobs?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customForm })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save form config.");
      }
      setJob(data.data);
      showToast("Application form saved successfully!");
    } catch (e) {
      console.error(e);
      showToast(e.message, "error");
    } finally {
      setSavingForm(false);
    }
  }

  async function handleUpdateFormStatus(newStatus) {
    let nextForm = { ...customForm, status: newStatus };
    if (newStatus === "regenerate") {
      nextForm = {
        status: "Draft",
        fields: [
          { id: "name", type: "text", label: "Full Name", required: true },
          { id: "email", type: "text", label: "Email Address", required: true },
          { id: "resume", type: "file", label: "Upload Resume", required: true }
        ]
      };
    }
    
    setSavingForm(true);
    try {
      const res = await fetch(`/api/jobs?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customForm: nextForm })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update form status.");
      }
      setJob(data.data);
      setCustomForm(nextForm);
      showToast(newStatus === "regenerate" 
        ? "Form regenerated to default layout!" 
        : `Form is now ${newStatus}!`);
    } catch (e) {
      console.error(e);
      showToast(e.message, "error");
    } finally {
      setSavingForm(false);
    }
  }

  function handleDrop(targetIndex) {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const reorderedFields = [...customForm.fields];
    const [draggedItem] = reorderedFields.splice(draggedIndex, 1);
    reorderedFields.splice(targetIndex, 0, draggedItem);
    setCustomForm({
      ...customForm,
      fields: reorderedFields
    });
  }

  function generateRandomSlug() {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  async function handleRegenerateFormLink() {
    const newSlug = generateRandomSlug();
    setSavingForm(true);
    try {
      const res = await fetch(`/api/jobs?id=${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formSlug: newSlug })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to regenerate form link.");
      }
      setJob(data.data);
      showToast("Shareable link regenerated successfully!");
    } catch (e) {
      console.error(e);
      showToast(e.message, "error");
    } finally {
      setSavingForm(false);
    }
  }

  // Get filtered lists of candidates for each tab
  const appliedCandidates = candidates.filter(c => c.status === "Applied" || !c.status);
  const shortlistedCandidates = candidates.filter(c => c.status === "Screening" || c.status === "Interview");
  const resultCandidates = candidates.filter(c => c.status === "Hired" || c.status === "Rejected");

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-sm text-gray-500 font-medium">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-500 bg-white">
        Job not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full pb-12">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg transition-all duration-300 ${
          toast.type === "error" 
            ? "bg-red-50 border-red-200 text-red-800" 
            : "bg-green-50 border-green-200 text-green-800"
        }`}>
          {toast.type === "error" ? <AlertCircle className="h-5 w-5 text-red-600" /> : <CheckCircle2 className="h-5 w-5 text-green-600" />}
          <span className="text-sm font-semibold">{toast.message}</span>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
        <Link href="/jobs" className="hover:text-gray-700 transition-colors">
          Jobs
        </Link>
        <span>&gt;</span>
        <span className="text-gray-950 font-medium">Job Details</span>
      </div>

      {/* Tabs Navigation (Dashboard styling matching side bar / standard header) */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-px">
        <button
          onClick={() => { setActiveTab("details"); setSelectedIds([]); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === "details"
              ? "border-blue-600 text-blue-600 font-semibold"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Job Details
        </button>
        <button
          onClick={() => { setActiveTab("applied"); setSelectedIds([]); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === "applied"
              ? "border-blue-600 text-blue-600 font-semibold"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Candidate Applied
        </button>
        <button
          onClick={() => { setActiveTab("shortlisted"); setSelectedIds([]); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === "shortlisted"
              ? "border-blue-600 text-blue-600 font-semibold"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Shortlisted
        </button>
        <button
          onClick={() => { setActiveTab("result"); setSelectedIds([]); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
            activeTab === "result"
              ? "border-blue-600 text-blue-600 font-semibold"
              : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Result
        </button>
      </div>

      {/* JOB DETAILS TAB */}
      {activeTab === "details" && customForm && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column - General Details */}
          <div className="flex flex-col gap-6">
            
            {/* Header Info */}
            <div className="flex items-start justify-between bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div>
                <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
                <p className="mt-1 text-sm text-gray-500">{job.department}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs text-gray-500 font-medium">Status</span>
                  <CustomDropdown
                    value={job.status}
                    onChange={(val) => handleStatusChange(val)}
                    options={["Draft", "Active", "Closed"]}
                    className="min-w-[120px]"
                  />
                </div>
              </div>
            </div>

            {/* Analytics Card Row */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 shadow-sm">
                <p className="text-xs text-gray-500 font-medium">Total Candidates</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{candidates.length}</p>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 shadow-sm">
                <p className="text-xs text-gray-500 font-medium">Shortlisted</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{shortlistedCandidates.length}</p>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 shadow-sm">
                <p className="text-xs text-gray-500 font-medium">Selected</p>
                <p className="text-xl font-bold text-gray-900 mt-1">{candidates.filter(c => c.status === "Hired").length}</p>
              </div>
            </div>

            {/* Editable Fields Form */}
            <form onSubmit={handleSaveJobFields} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col gap-6">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-150 pb-2">Job Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500">Job Title</label>
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    placeholder="e.g. Business Development Executive"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500">Department</label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    placeholder="e.g. Sales & Marketing"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500">Location</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    placeholder="e.g. Kaushambi, Ghaziabad"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500">Work Mode</label>
                    <CustomDropdown
                      value={editForm.workMode}
                      onChange={(val) => setEditForm({ ...editForm, workMode: val })}
                      options={["Office", "Remote", "Hybrid"]}
                      className="w-full"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500">Employment Type</label>
                    <CustomDropdown
                      value={editForm.employmentType}
                      onChange={(val) => setEditForm({ ...editForm, employmentType: val })}
                      options={["Full-time", "Part-time", "Internship", "Contract"]}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500">Experience Required</label>
                  <input
                    type="text"
                    value={editForm.experienceRequired}
                    onChange={(e) => setEditForm({ ...editForm, experienceRequired: e.target.value })}
                    placeholder="e.g. 6 months to 2 years"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500">Salary Range</label>
                  <input
                    type="text"
                    value={editForm.salaryRange}
                    onChange={(e) => setEditForm({ ...editForm, salaryRange: e.target.value })}
                    placeholder="e.g. 20k CTC to 30k CTC"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <label className="text-xs font-semibold text-gray-500">Job Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Paste the full job description here"
                    rows={4}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white resize-y text-gray-900 font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500">Number of vacancies</label>
                    <input
                      type="text"
                      value={editForm.vacancies}
                      onChange={(e) => setEditForm({ ...editForm, vacancies: e.target.value })}
                      placeholder="e.g. 5-7"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500">Last date to apply</label>
                    <input
                      type="text"
                      value={editForm.lastDateToApply}
                      onChange={(e) => setEditForm({ ...editForm, lastDateToApply: e.target.value })}
                      placeholder="e.g. within a week"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500">HR contact name</label>
                    <input
                      type="text"
                      value={editForm.contactName}
                      onChange={(e) => setEditForm({ ...editForm, contactName: e.target.value })}
                      placeholder="e.g. Ankita Tiwari"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500">HR contact email</label>
                    <input
                      type="email"
                      value={editForm.contactEmail}
                      onChange={(e) => setEditForm({ ...editForm, contactEmail: e.target.value })}
                      placeholder="e.g. hr@company.in"
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white text-gray-900 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>

          {/* Right Column - Custom Form Builder */}
          <div className="flex flex-col gap-6">
            
            {/* Form Status Card */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-gray-900">Application Form Builder</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Define custom input fields for candidates.</p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                  customForm.status === "Active"
                    ? "bg-green-50 border-green-200 text-green-700"
                    : customForm.status === "Paused"
                    ? "bg-yellow-50 border-yellow-200 text-yellow-700"
                    : "bg-gray-50 border-gray-200 text-gray-700"
                }`}>
                  {customForm.status}
                </span>
              </div>

              {/* Status Controls */}
              <div className="flex flex-wrap items-center gap-2 border-t border-b border-gray-100 py-3">
                {customForm.status !== "Active" ? (
                  <button
                    type="button"
                    onClick={() => handleUpdateFormStatus("Active")}
                    disabled={savingForm}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Start Form
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleUpdateFormStatus("Paused")}
                    disabled={savingForm}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Stop / Revoke Form
                  </button>
                )}
                
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <Eye size={13} />
                  Preview Form
                </button>

                <button
                  type="button"
                  onClick={handleRegenerateFormLink}
                  disabled={savingForm}
                  className="border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ml-auto disabled:opacity-50"
                  title="Regenerate Shareable URL"
                >
                  Regenerate Link
                </button>
              </div>

              {/* Form Shareable Link (if active) */}
              {customForm.status === "Active" && (
                <div className="bg-blue-50/50 border border-blue-200 rounded-lg p-3 flex flex-col gap-2">
                  <span className="text-[10px] uppercase font-bold text-blue-600 tracking-wider">Candidate Apply URL</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`${typeof window !== "undefined" ? window.location.origin : ""}/apply/${job.formSlug || id}`}
                      className="bg-white border border-blue-200 rounded-md px-2.5 py-1 text-xs text-blue-900 font-medium select-all w-full focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/apply/${job.formSlug || id}`;
                        navigator.clipboard.writeText(url);
                        showToast("Copied to clipboard!");
                      }}
                      className="border border-blue-200 bg-white hover:bg-blue-50 text-blue-600 p-1.5 rounded-md transition-colors cursor-pointer"
                      title="Copy Apply URL"
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Form Fields List */}
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-gray-150 pb-2">
                <h3 className="text-sm font-bold text-gray-900">Form Fields</h3>
                <span className="text-xs text-gray-500 font-medium">{customForm.fields.length} Fields</span>
              </div>

              <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
                {customForm.fields.map((field, index) => {
                  const isCore = ["name", "email", "resume"].includes(field.id);
                  return (
                    <div
                      key={field.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedIndex(index);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(index)}
                      onDragEnd={() => setDraggedIndex(null)}
                      className={`border border-gray-150 rounded-lg p-3 bg-gray-50/50 flex flex-col gap-3 transition-all relative ${
                        draggedIndex === index ? "opacity-40 border-blue-400" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 cursor-move" title="Drag to reorder">
                          <GripVertical size={14} className="text-gray-400" />
                          <span className="text-xs font-bold text-gray-400 font-mono">#{index + 1} ({field.type})</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-xs text-gray-600 font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={field.required}
                              onChange={(e) => handleUpdateField(field.id, { required: e.target.checked })}
                              className="h-3.5 w-3.5 border-gray-300 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                            Required
                          </label>

                          {!isCore && (
                            <button
                              type="button"
                              onClick={() => handleDeleteField(field.id)}
                              className="text-red-500 hover:text-red-750 p-1 rounded transition-colors cursor-pointer"
                              title="Delete Field"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Label Edit */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Field Label</label>
                        <input
                          type="text"
                          value={field.label}
                          onChange={(e) => handleUpdateField(field.id, { label: e.target.value })}
                          className="bg-white border border-gray-200 rounded-md px-2.5 py-1 text-xs text-gray-900 w-full focus:outline-none focus:ring-1 focus:ring-blue-600"
                          placeholder="e.g. Current Company"
                        />
                      </div>

                      {/* Checkbox Options Edit */}
                      {field.type === "checkbox" && (
                        <div className="border-t border-gray-200/60 pt-2 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Options</span>
                            <button
                              type="button"
                              onClick={() => handleAddOption(field.id)}
                              className="text-[10px] font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                            >
                              <Plus size={10} /> Add Option
                            </button>
                          </div>
                          
                          <div className="flex flex-col gap-1.5">
                            {(field.options || []).map((opt, optIdx) => (
                              <div key={optIdx} className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => handleUpdateOption(field.id, optIdx, e.target.value)}
                                  className="bg-white border border-gray-200 rounded-md px-2 py-0.5 text-xs text-gray-900 w-full focus:outline-none focus:ring-1 focus:ring-blue-600"
                                  placeholder={`Option ${optIdx + 1}`}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOption(field.id, optIdx)}
                                  className="text-red-500 hover:text-red-750 p-1"
                                  title="Delete Option"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ))}
                            {(field.options || []).length === 0 && (
                              <p className="text-[10px] text-gray-400 italic">No options defined. This will render as a single agreement checkbox.</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Field Buttons */}
              <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-3">
                <button
                  type="button"
                  onClick={() => handleAddField("text")}
                  className="border border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50 py-2 rounded-lg text-xs font-semibold text-gray-600 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={12} /> Text field
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("checkbox")}
                  className="border border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50 py-2 rounded-lg text-xs font-semibold text-gray-600 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={12} /> Checkbox
                </button>
                <button
                  type="button"
                  onClick={() => handleAddField("file")}
                  className="border border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50 py-2 rounded-lg text-xs font-semibold text-gray-600 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus size={12} /> File upload
                </button>
              </div>

              {/* Save Config Button */}
              <div className="flex justify-end pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleSaveFormConfig}
                  disabled={savingForm}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 font-semibold"
                >
                  {savingForm && <Loader2 className="h-3 w-3 animate-spin text-white" />}
                  Save Form Design
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* CANDIDATE APPLIED TAB */}
      {activeTab === "applied" && (
        <div className="flex flex-col gap-6">
          {/* Table Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">Select:</span>
              <CustomDropdown
                value={bulkSelectCount}
                onChange={(val) => setBulkSelectCount(val)}
                options={[
                  { value: "5", label: "5" },
                  { value: "10", label: "10" },
                  { value: "25", label: "25" },
                  { value: "all", label: "All" }
                ]}
                className="w-20"
              />
              <button
                type="button"
                onClick={handleBulkSelectOk}
                className="border border-gray-200 rounded-lg px-3 py-1 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 cursor-pointer transition-colors"
              >
                ok
              </button>
            </div>
            
            <div>
              <button
                type="button"
                onClick={handleBulkShortlist}
                disabled={selectedIds.length === 0}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                move to shortlist --&gt;
              </button>
            </div>
          </div>

          {/* Table Content */}
          {appliedCandidates.length === 0 ? (
            <div className="rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-500 bg-white font-medium">
              No new candidates have applied yet.
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
              <Table>
                <TableHead>
                  <Th>
                    <input
                      type="checkbox"
                      checked={appliedCandidates.length > 0 && selectedIds.length === appliedCandidates.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(appliedCandidates.map(c => c.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                      className="h-4 w-4 border-gray-300 rounded text-blue-600 focus:ring-blue-500"
                    />
                  </Th>
                  <Th>ID</Th>
                  <Th>Candidate Name</Th>
                  <Th>Email</Th>
                  <Th>Resume</Th>
                  <Th>ATS Score</Th>
                  <Th align="right">Action</Th>
                </TableHead>
                <TableBody>
                  {appliedCandidates.map((c) => {
                    const displayId = `CAND-${c.id.substring(c.id.length - 4).toUpperCase()}`;
                    const isChecked = selectedIds.includes(c.id);
                    return (
                      <Tr key={c.id}>
                        <Td>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSelectCandidate(c.id)}
                            className="h-4 w-4 border-gray-300 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </Td>
                        <Td>
                          <span className="font-mono text-xs font-medium text-gray-500">{displayId}</span>
                        </Td>
                        <Td>
                          <span className="font-medium text-gray-900">{c.name}</span>
                        </Td>
                        <Td>{c.email}</Td>
                        <Td>
                          <a
                            href={c.resumeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1 text-xs"
                          >
                            <FileText size={14} className="text-gray-400" />
                            resume_link
                          </a>
                        </Td>
                        <Td>
                          <span className="text-sm font-medium text-gray-900">
                            ats_score : {c.matchScore}%
                          </span>
                        </Td>
                        <Td align="right">
                          <div className="flex items-center justify-end gap-3">
                            <Link
                              href={`/candidates/${c.id}`}
                              className="text-blue-600 text-xs font-semibold hover:underline"
                            >
                              view_details
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleCandidateStatusUpdate(c.id, "Screening")}
                              className="text-green-600 hover:text-green-800 text-xs font-semibold cursor-pointer border border-green-200 hover:bg-green-50 px-2 py-0.5 rounded transition-colors"
                            >
                              Shortlist
                            </button>
                          </div>
                        </Td>
                      </Tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {/* SHORTLISTED TAB */}
      {activeTab === "shortlisted" && (
        <div className="flex flex-col gap-6">
          {/* Table Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">Select:</span>
              <CustomDropdown
                value={bulkSelectCount}
                onChange={(val) => setBulkSelectCount(val)}
                options={[
                  { value: "5", label: "5" },
                  { value: "10", label: "10" },
                  { value: "25", label: "25" },
                  { value: "all", label: "All" }
                ]}
                className="w-20"
              />
              <button
                type="button"
                onClick={handleBulkSelectOk}
                className="border border-gray-200 rounded-lg px-3 py-1 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 cursor-pointer transition-colors"
              >
                ok
              </button>
            </div>
            
            <div>
              <button
                type="button"
                onClick={() => {
                  showToast("Bulk interview schedule emails sent!");
                }}
                disabled={selectedIds.length === 0}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-4 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Notify All
              </button>
            </div>
          </div>

          {/* Table Content */}
          {shortlistedCandidates.length === 0 ? (
            <div className="rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-500 bg-white font-medium">
              No candidates have been shortlisted yet.
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
              <Table>
                <TableHead>
                  <Th>
                    <input
                      type="checkbox"
                      checked={shortlistedCandidates.length > 0 && selectedIds.length === shortlistedCandidates.length}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds(shortlistedCandidates.map(c => c.id));
                        } else {
                          setSelectedIds([]);
                        }
                      }}
                      className="h-4 w-4 border-gray-300 rounded text-blue-600 focus:ring-blue-500"
                    />
                  </Th>
                  <Th>ID</Th>
                  <Th>Candidate Name</Th>
                  <Th>Email</Th>
                  <Th>Resume</Th>
                  <Th>ATS Score</Th>
                  <Th align="right">Selection Stage</Th>
                </TableHead>
                <TableBody>
                  {shortlistedCandidates.map((c) => {
                    const displayId = `CAND-${c.id.substring(c.id.length - 4).toUpperCase()}`;
                    const isChecked = selectedIds.includes(c.id);

                    let selectedStage = "Screening";
                    if (c.status === "Interview") {
                      selectedStage = "Interview";
                    } else if (c.status === "Hired") {
                      selectedStage = "Hired";
                    } else if (c.status === "Rejected") {
                      selectedStage = "Rejected";
                    }

                    return (
                      <Tr key={c.id}>
                        <Td>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSelectCandidate(c.id)}
                            className="h-4 w-4 border-gray-300 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </Td>
                        <Td>
                          <span className="font-mono text-xs font-medium text-gray-500">{displayId}</span>
                        </Td>
                        <Td>
                          <span className="font-medium text-gray-900">{c.name}</span>
                        </Td>
                        <Td>{c.email}</Td>
                        <Td>
                          <a
                            href={c.resumeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1 text-xs"
                          >
                            <FileText size={14} className="text-gray-400" />
                            resume_link
                          </a>
                        </Td>
                        <Td>
                          <span className="text-sm font-medium text-gray-900">
                            ats_score : {c.matchScore}%
                          </span>
                        </Td>
                        <Td align="right">
                          <CustomDropdown
                            value={selectedStage}
                            onChange={(val) => handleCandidateStatusUpdate(c.id, val)}
                            options={[
                              { value: "Screening", label: "not interviewed yet" },
                              { value: "Interview", label: "interviewed" },
                              { value: "Hired", label: "selected" },
                              { value: "Rejected", label: "not selected" }
                            ]}
                            className="min-w-[170px]"
                          />
                        </Td>
                      </Tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {/* RESULT TAB */}
      {activeTab === "result" && (
        <div className="flex flex-col gap-6">
          {/* Table Content */}
          {resultCandidates.length === 0 ? (
            <div className="rounded-xl border border-gray-200 p-10 text-center text-sm text-gray-500 bg-white font-medium">
              No candidates have a final decision yet.
            </div>
          ) : (
            <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
              <Table>
                <TableHead>
                  <Th>ID</Th>
                  <Th>Candidate Name</Th>
                  <Th>Email</Th>
                  <Th>Resume</Th>
                  <Th>ATS Score</Th>
                  <Th>Result Status</Th>
                  <Th align="right">Action</Th>
                </TableHead>
                <TableBody>
                  {resultCandidates.map((c) => {
                    const displayId = `CAND-${c.id.substring(c.id.length - 4).toUpperCase()}`;
                    const isHired = c.status === "Hired";

                    return (
                      <Tr key={c.id}>
                        <Td>
                          <span className="font-mono text-xs font-medium text-gray-500">{displayId}</span>
                        </Td>
                        <Td>
                          <span className="font-medium text-gray-900">{c.name}</span>
                        </Td>
                        <Td>{c.email}</Td>
                        <Td>
                          <a
                            href={c.resumeLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 font-medium hover:underline inline-flex items-center gap-1 text-xs"
                          >
                            <FileText size={14} className="text-gray-400" />
                            resume_link
                          </a>
                        </Td>
                        <Td>
                          <span className="text-sm font-medium text-gray-900">
                            ats_score : {c.matchScore}%
                          </span>
                        </Td>
                        <Td>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            isHired 
                              ? "bg-green-50 border-green-200 text-green-700" 
                              : "bg-red-50 border-red-200 text-red-700"
                          }`}>
                            {isHired ? <UserCheck size={12} /> : <UserX size={12} />}
                            {isHired ? "Selected" : "Not Selected"}
                          </span>
                        </Td>
                        <Td align="right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                showToast(isHired ? `Offer letter generated for ${c.name}!` : `Feedback email generated for ${c.name}!`);
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                                isHired 
                                  ? "bg-blue-600 hover:bg-blue-700 text-white" 
                                  : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                              }`}
                            >
                              {isHired ? "Send Offer Letter" : "Send Feedback"}
                            </button>
                          </div>
                        </Td>
                      </Tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {/* INTERACTIVE PREVIEW MODAL */}
      {previewOpen && customForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white border border-gray-200 rounded-xl shadow-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-150 p-4">
              <h3 className="text-sm font-bold text-gray-900">Application Form Preview</h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-gray-500 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="p-6 flex flex-col gap-6">
              <div className="border-b border-gray-100 pb-3">
                <h2 className="text-base font-bold text-gray-900">{job.title}</h2>
                <p className="text-xs text-gray-500">{job.department} • {job.location || "Remote"}</p>
              </div>

              <div className="flex flex-col gap-4">
                {customForm.fields.map((field) => (
                  <div key={field.id} className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-red-500">*</span>}
                    </label>

                    {field.type === "text" && (
                      <input
                        type="text"
                        disabled
                        placeholder={`Enter your ${field.label.toLowerCase()}`}
                        className="bg-gray-50 border border-gray-250 rounded-lg px-3 py-2 text-xs w-full text-gray-400 font-medium"
                      />
                    )}

                    {field.type === "file" && (
                      <div className="border border-dashed border-gray-250 rounded-lg p-4 flex flex-col items-center justify-center gap-1.5 bg-gray-50">
                        <FileText className="h-6 w-6 text-gray-400" />
                        <span className="text-[10px] font-bold text-gray-500">Click to upload file</span>
                        <span className="text-[9px] text-gray-400 font-medium">PDF, DOCX formats up to 5MB</span>
                      </div>
                    )}

                    {field.type === "checkbox" && (
                      <div className="flex flex-col gap-1.5 pl-0.5">
                        {(field.options || []).length > 0 ? (
                          (field.options || []).map((opt, oIdx) => (
                            <label key={oIdx} className="flex items-center gap-2 text-xs text-gray-600 font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                disabled
                                className="h-4 w-4 border-gray-300 rounded text-blue-650"
                              />
                              {opt}
                            </label>
                          ))
                        ) : (
                          <label className="flex items-center gap-2 text-xs text-gray-600 font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              disabled
                              className="h-4 w-4 border-gray-300 rounded text-blue-650"
                            />
                            I agree / acknowledge
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end p-4 border-t border-gray-150 bg-gray-50 rounded-b-xl">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="bg-blue-650 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}