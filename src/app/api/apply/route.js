import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Job from "@/lib/models/job.model";
import Candidate from "@/lib/models/candidate.model";

// Default form structure if none is configured
const DEFAULT_FORM = {
  status: "Draft",
  fields: [
    { id: "name", type: "text", label: "Full Name", required: true },
    { id: "email", type: "text", label: "Email Address", required: true },
    { id: "resume", type: "file", label: "Upload Resume", required: true }
  ]
};

export async function GET(request) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing job ID." },
        { status: 400 }
      );
    }

    let job = null;
    const isObjectId = id.match(/^[0-9a-fA-F]{24}$/);
    if (isObjectId) {
      job = await Job.findById(id).lean();
    } else {
      job = await Job.findOne({ formSlug: { $regex: new RegExp(`^${id}$`, "i") } }).lean();
    }

    if (!job) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 }
      );
    }

    let formStatus = job.customForm?.status || (job.status === "Active" ? "Active" : "Draft");
    if (job.status !== "Active") {
      formStatus = "Draft";
    }
    const customForm = {
      status: formStatus,
      fields: job.customForm?.fields || DEFAULT_FORM.fields
    };

    return NextResponse.json({
      success: true,
      data: {
        id: job._id.toString(),
        title: job.title,
        department: job.department,
        location: job.location,
        workMode: job.workMode || "",
        employmentType: job.employmentType || "",
        experienceRequired: job.experienceRequired || "",
        salaryRange: job.salaryRange || "",
        description: job.description || "",
        status: job.status,
        customForm: customForm
      }
    });

  } catch (error) {
    console.error("Public Apply GET failed:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    
    const body = await request.json();
    const { jobId, answers } = body;

    if (!jobId || !answers) {
      return NextResponse.json(
        { success: false, error: "Missing jobId or answers payload." },
        { status: 400 }
      );
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 }
      );
    }

    // Extract name, email, and resume link from answers mapping
    const name = answers.name || answers.FullName || answers["Full Name"] || "Anonymous Applicant";
    const email = answers.email || answers.EmailAddress || answers["Email Address"] || "";
    const resumeLink = answers.resume || answers.UploadResume || answers["Upload Resume"] || "";

    // Remaining properties go into customData
    const customData = {};
    for (const [key, val] of Object.entries(answers)) {
      if (
        key !== "name" &&
        key !== "email" &&
        key !== "resume" &&
        key !== "FullName" &&
        key !== "EmailAddress" &&
        key !== "UploadResume" &&
        key !== "Full Name" &&
        key !== "Email Address" &&
        key !== "Upload Resume"
      ) {
        customData[key] = val;
      }
    }

    // Generate mock ATS match score (70% - 95%)
    const matchScore = Math.floor(Math.random() * 26) + 70;

    // Create the Candidate document
    const candidate = await Candidate.create({
      name,
      email,
      resumeLink,
      appliedFor: job.title,
      matchScore,
      status: "Applied",
      job: job._id,
      customData
    });

    // Increment application count on the Job
    job.applications = (job.applications || 0) + 1;
    await job.save();

    return NextResponse.json({
      success: true,
      data: {
        id: candidate._id.toString(),
        name: candidate.name,
        matchScore: candidate.matchScore,
        status: candidate.status
      }
    });

  } catch (error) {
    console.error("Public Apply POST failed:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
