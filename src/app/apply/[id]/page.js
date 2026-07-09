"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, FileText, CheckCircle2, AlertCircle } from "lucide-react";

export default function ApplyPage() {
  const params = useParams();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  const [fields, setFields] = useState([]);
  const [status, setStatus] = useState("Draft");
  const [error, setError] = useState(null);
  
  const [formAnswers, setFormAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    async function loadFormConfig() {
      try {
        const res = await fetch(`/api/apply?id=${id}`);
        const result = await res.json();
        if (!res.ok || !result.success) {
          throw new Error(result.error || "Failed to load application form.");
        }
        
        setJob(result.data);
        setStatus(result.data.customForm?.status || "Draft");
        setFields(result.data.customForm?.fields || []);
        
        // Initialize default answers
        const initialAnswers = {};
        (result.data.customForm?.fields || []).forEach(f => {
          initialAnswers[f.id] = "";
        });
        setFormAnswers(initialAnswers);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    void loadFormConfig();
  }, [id]);

  function handleChange(fieldId, value) {
    setFormAnswers(prev => ({ ...prev, [fieldId]: value }));
  }

  function handleFileChange(fieldId, file) {
    if (file) {
      handleChange(fieldId, file.name);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: job.id,
          answers: formAnswers
        })
      });
      
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || "Submission failed.");
      }
      
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-blue-650" />
        <p className="text-sm text-gray-500 font-medium">Loading application form...</p>
      </div>
    );
  }

  if (error && !submitted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <div className="border border-red-200 bg-red-50 p-6 rounded-xl max-w-md text-center flex flex-col items-center gap-3">
          <AlertCircle className="h-10 w-10 text-red-500" />
          <h2 className="text-base font-bold text-red-800">Application Error</h2>
          <p className="text-xs text-red-650 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  if (status !== "Active") {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <div className="border border-gray-200 bg-gray-50 p-6 rounded-xl max-w-md text-center flex flex-col items-center gap-3">
          <AlertCircle className="h-10 w-10 text-gray-400" />
          <h2 className="text-base font-bold text-gray-900">Application Closed</h2>
          <p className="text-xs text-gray-500 font-medium">This job application form is currently closed or inactive.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <div className="border border-green-200 bg-green-50 p-8 rounded-xl max-w-md text-center flex flex-col items-center gap-4 shadow-sm">
          <CheckCircle2 className="h-12 w-12 text-green-500" />
          <div>
            <h2 className="text-lg font-bold text-green-900">Application Submitted!</h2>
            <p className="text-xs text-green-700 font-medium mt-1">Thank you for applying for the position of {job?.title}.</p>
          </div>
          <p className="text-xs text-gray-500">Our hiring team will review your application and contact you soon.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 md:p-8">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column - Job Specifications */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div className="border-b border-gray-150 pb-4">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded">Job Profile</span>
            <h1 className="text-xl font-bold text-gray-900 mt-2.5">{job?.title}</h1>
            <p className="text-xs text-gray-500 mt-1 font-semibold">
              {job?.department} • {job?.location || "Remote"}
            </p>
          </div>

          {/* Key details checklist */}
          <div className="grid grid-cols-2 gap-4 border-b border-gray-100 pb-5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Work Mode</span>
              <span className="text-xs font-semibold text-gray-700">{job?.workMode || "Office"}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Employment</span>
              <span className="text-xs font-semibold text-gray-700">{job?.employmentType || "Full-time"}</span>
            </div>
            <div className="flex flex-col gap-0.5 mt-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Experience</span>
              <span className="text-xs font-semibold text-gray-700">{job?.experienceRequired || "Not specified"}</span>
            </div>
            <div className="flex flex-col gap-0.5 mt-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase">Offered Salary</span>
              <span className="text-xs font-semibold text-gray-700">{job?.salaryRange || "Not disclosed"}</span>
            </div>
          </div>

          {/* Job description */}
          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Description</h3>
            <div className="text-xs text-gray-650 leading-relaxed font-medium whitespace-pre-wrap max-h-[300px] overflow-y-auto pr-1">
              {job?.description || "No description provided."}
            </div>
          </div>
        </div>

        {/* Right Column - Application Form Inputs */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div className="border-b border-gray-150 pb-4">
            <h2 className="text-base font-bold text-gray-900">Candidate Application Form</h2>
            <p className="text-xs text-gray-500 mt-1">Please provide the required details to apply.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {fields.map((field) => (
              <div key={field.id} className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                  {field.label}
                  {field.required && <span className="text-red-500">*</span>}
                </label>

                {field.type === "text" && (
                  <input
                    type="text"
                    required={field.required}
                    value={formAnswers[field.id] || ""}
                    onChange={(e) => handleChange(field.id, e.target.value)}
                    placeholder={`Enter your ${field.label.toLowerCase()}`}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-650 focus:border-blue-650 bg-white text-gray-900 font-medium w-full"
                  />
                )}

                {field.type === "file" && (
                  <div className="flex flex-col gap-2">
                    <div className="border border-dashed border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center gap-1.5 bg-gray-50/50 hover:bg-gray-50 transition-colors relative cursor-pointer">
                      <input
                        type="file"
                        required={field.required && !formAnswers[field.id]}
                        onChange={(e) => handleFileChange(field.id, e.target.files[0])}
                        accept=".pdf,.docx"
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <FileText className="h-6 w-6 text-gray-400" />
                      <span className="text-[10px] font-bold text-gray-600">
                        {formAnswers[field.id] ? formAnswers[field.id] : "Click to select resume"}
                      </span>
                      <span className="text-[9px] text-gray-400 font-medium">PDF or DOCX formats accepted</span>
                    </div>
                  </div>
                )}

                {field.type === "checkbox" && (
                  <div className="flex flex-col gap-2 pl-0.5 mt-1">
                    {(field.options || []).length > 0 ? (
                      (field.options || []).map((opt, oIdx) => (
                        <label key={oIdx} className="flex items-start gap-2.5 text-xs text-gray-600 font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            required={field.required && !formAnswers[field.id]}
                            checked={formAnswers[field.id] === opt}
                            onChange={(e) => handleChange(field.id, e.target.checked ? opt : "")}
                            className="h-4 w-4 border-gray-300 rounded text-blue-650 focus:ring-blue-500 cursor-pointer mt-0.5"
                          />
                          {opt}
                        </label>
                      ))
                    ) : (
                      <label className="flex items-start gap-2.5 text-xs text-gray-600 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          required={field.required}
                          checked={!!formAnswers[field.id]}
                          onChange={(e) => handleChange(field.id, e.target.checked)}
                          className="h-4 w-4 border-gray-300 rounded text-blue-650 focus:ring-blue-500 cursor-pointer mt-0.5"
                        />
                        I agree and confirm all details are accurate
                      </label>
                    )}
                  </div>
                )}
              </div>
            ))}

            {error && <p className="text-xs text-red-650 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="bg-black hover:bg-gray-900 text-white font-bold py-2.5 px-5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer w-full text-sm mt-2 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin text-white" />}
              Submit Application
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
