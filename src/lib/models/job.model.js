import mongoose from "mongoose";

const JobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "",
    },
    workMode: {
      type: String,
      enum: ["Remote", "Hybrid", "Office"],
      default: "Office",
    },
    experienceRequired: {
      type: String,
      default: "",
    },
    salaryRange: {
      type: String,
      default: "",
    },
    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time",
    },
    requiredSkills: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    vacancies: {
      type: String,
      default: "",
    },
    lastDateToApply: {
      type: String,
      default: "",
    },
    contactName: {
      type: String,
      default: "",
    },
    contactEmail: {
      type: String,
      default: "",
    },
    applications: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Closed", "Draft"],
      default: "Draft",
    },
    jobStatus: {
      type: String,
      enum: ["Draft", "Processing", "Published", "Failed"],
      default: "Draft",
    },
    formLink: {
      type: String,
      default: "",
    },
    n8nError: {
      type: String,
      default: "",
    },
    customForm: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    formSlug: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Job || mongoose.model("Job", JobSchema);