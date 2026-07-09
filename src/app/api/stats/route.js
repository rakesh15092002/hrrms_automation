import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Job from "@/lib/models/job.model";
import Candidate from "@/lib/models/candidate.model";

export async function GET() {
  try {
    await connectDB();

    const [activeJobs, totalCandidates, interviews, hired] = await Promise.all([
      Job.countDocuments({ status: "Active" }),
      Candidate.countDocuments(),
      Candidate.countDocuments({ status: "Interview" }),
      Candidate.countDocuments({ status: "Hired" }),
    ]);

    return NextResponse.json({
      success: true,
      data: [
        { label: "Active jobs", value: activeJobs },
        { label: "Total candidates", value: totalCandidates },
        { label: "Interviews scheduled", value: interviews },
        { label: "Hired this month", value: hired },
      ],
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}