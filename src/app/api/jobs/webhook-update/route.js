import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Job from "@/lib/models/job.model";

export async function PATCH(request) {
  try {
    const providedSecret = request.headers.get("x-webhook-secret") || "";
    if (providedSecret !== process.env.N8N_WEBHOOK_SECRET) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { jobId, description, formLink, jobStatus, n8nError } = body || {};

    if (!jobId) {
      return NextResponse.json(
        { success: false, error: "jobId is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const updates = {};
    if (typeof description === "string") updates.description = description;
    if (typeof formLink === "string") updates.formLink = formLink;
    if (jobStatus === "Published" || jobStatus === "Failed") {
      updates.jobStatus = jobStatus;
    }
    if (typeof n8nError === "string") updates.n8nError = n8nError;

    const updatedJob = await Job.findByIdAndUpdate(jobId, updates, { new: true }).lean();

    if (!updatedJob) {
      return NextResponse.json(
        { success: false, error: "Job not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: updatedJob._id.toString(),
        title: updatedJob.title,
        department: updatedJob.department,
        applications: updatedJob.applications,
        status: updatedJob.status,
        jobStatus: updatedJob.jobStatus,
        formLink: updatedJob.formLink || "",
        n8nError: updatedJob.n8nError || "",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update job." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  return PATCH(request);
}
