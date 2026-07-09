import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Job from "@/lib/models/job.model";
import Candidate from "@/lib/models/candidate.model";

function serializeJob(job) {
  return {
    id: job._id.toString(),
    title: job.title,
    department: job.department,
    applications: job.applications,
    status: job.status,
    jobStatus: job.jobStatus,
    formLink: job.formLink || "",
    n8nError: job.n8nError || "",
    createdAt: job.createdAt ? new Date(job.createdAt).toISOString() : null,
    updatedAt: job.updatedAt ? new Date(job.updatedAt).toISOString() : null,
    customForm: job.customForm || null,
    formSlug: job.formSlug || "",
  };
}

async function notifyN8nWebhook(job) {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET || "";

  if (!webhookUrl) {
    console.warn("N8N_WEBHOOK_URL is not configured.");
    return;
  }

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": webhookSecret,
      },
      body: JSON.stringify(job),
    });
  } catch (error) {
    console.error("Failed to send job to n8n webhook:", error);
  }
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get("id");

    if (jobId) {
      const job = await Job.findById(jobId).lean();
      if (!job) {
        return NextResponse.json(
          { success: false, error: "Job not found." },
          { status: 404 }
        );
      }

      const candidates = await Candidate.find({ job: jobId })
        .sort({ createdAt: -1 })
        .lean();

      return NextResponse.json({
        success: true,
        data: {
          job: {
            ...serializeJob(job),
            description: job.description || "",
            location: job.location || "",
            workMode: job.workMode || "Office",
            experienceRequired: job.experienceRequired || "",
            salaryRange: job.salaryRange || "",
            employmentType: job.employmentType || "Full-time",
            requiredSkills: job.requiredSkills || "",
            vacancies: job.vacancies || "",
            lastDateToApply: job.lastDateToApply || "",
            contactName: job.contactName || "",
            contactEmail: job.contactEmail || "",
          },
          candidates: candidates.map((candidate) => ({
            id: candidate._id.toString(),
            name: candidate.name,
            matchScore: candidate.matchScore,
            status: candidate.status,
            email: candidate.email || (candidate.name ? `${candidate.name.toLowerCase().replace(/\s+/g, "")}@gmail.com` : "candidate@gmail.com"),
            resumeLink: candidate.resumeLink || (candidate.name ? `https://example.com/resumes/${candidate.name.toLowerCase().replace(/\s+/g, "-")}.pdf` : "https://example.com/resume.pdf"),
          })),
        },
      });
    }

    const jobs = await Job.find().sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      jobs.map((job) => serializeJob(job))
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    await connectDB();
    const data = await request.json();

    if (!data.title?.trim() || !data.department?.trim()) {
      return NextResponse.json(
        { success: false, error: "Job title and department are required." },
        { status: 400 }
      );
    }

    const job = await Job.create({
      ...data,
      title: data.title.trim(),
      department: data.department.trim(),
      status: data.status || "Draft",
      jobStatus: "Processing",
      formLink: data.formLink || "",
      n8nError: data.n8nError || "",
    });

    const jobPayload = job.toObject();
    
    await notifyN8nWebhook(jobPayload);

    return NextResponse.json({
      success: true,
      job: serializeJob(jobPayload),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Job ID is required." },
        { status: 400 }
      );
    }

    const data = await request.json();
    
    // Clean up fields or validate if necessary
    const updatedJob = await Job.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();

    if (!updatedJob) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...serializeJob(updatedJob),
        description: updatedJob.description || "",
        location: updatedJob.location || "",
        workMode: updatedJob.workMode || "Office",
        experienceRequired: updatedJob.experienceRequired || "",
        salaryRange: updatedJob.salaryRange || "",
        employmentType: updatedJob.employmentType || "Full-time",
        requiredSkills: updatedJob.requiredSkills || "",
        vacancies: updatedJob.vacancies || "",
        lastDateToApply: updatedJob.lastDateToApply || "",
        contactName: updatedJob.contactName || "",
        contactEmail: updatedJob.contactEmail || "",
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
