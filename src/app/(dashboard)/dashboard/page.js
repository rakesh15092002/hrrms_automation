import { connectDB } from "@/lib/db";
import Job from "@/lib/models/job.model";
import Candidate from "@/lib/models/candidate.model";

import StatRow from "@/components/dashboard/stat-row";
import RecentJobsTable from "@/components/dashboard/recent-jobs-table";
import RecentCandidatesTable from "@/components/dashboard/recent-candidates-table";

async function getDashboardData() {
  await connectDB();

  const [activeJobs, totalCandidates, interviews, hired, recentJobs, recentCandidates] =
    await Promise.all([
      Job.countDocuments({ status: "Active" }),
      Candidate.countDocuments(),
      Candidate.countDocuments({ status: "Interview" }),
      Candidate.countDocuments({ status: "Hired" }),
      Job.find().sort({ createdAt: -1 }).limit(5).lean(),
      Candidate.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  return {
    stats: [
      { label: "Active jobs", value: activeJobs },
      { label: "Total candidates", value: totalCandidates },
      { label: "Interviews scheduled", value: interviews },
      { label: "Hired this month", value: hired },
    ],
    jobs: recentJobs.map((job) => ({
      id: job._id.toString(),
      title: job.title,
      department: job.department,
      applications: job.applications,
      status: job.status,
      createdAt: job.createdAt ? job.createdAt.toISOString() : null,
      updatedAt: job.updatedAt ? job.updatedAt.toISOString() : null,
    })),
    candidates: recentCandidates.map((candidate) => ({
      id: candidate._id.toString(),
      name: candidate.name,
      appliedFor: candidate.appliedFor,
      matchScore: candidate.matchScore,
      status: candidate.status,
    })),
  };
}

export default async function DashboardPage() {
  const { stats, jobs, candidates } = await getDashboardData();

  return (
    <div className="flex flex-col gap-8">
      <StatRow stats={stats} />
      <RecentJobsTable jobs={jobs} />
    </div>
  );
}