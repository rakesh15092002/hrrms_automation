import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import Candidate from "@/lib/models/candidate.model";
import { StatusBadge, MatchBadge } from "@/components/ui/badge";

async function getCandidate(id) {
  await connectDB();
  const candidate = await Candidate.findById(id).lean();
  if (!candidate) return null;

  return {
    id: candidate._id.toString(),
    name: candidate.name,
    appliedFor: candidate.appliedFor,
    matchScore: candidate.matchScore,
    status: candidate.status,
  };
}

export default async function CandidateDetailPage({ params }) {
  const { id } = await params;
  const candidate = await getCandidate(id);

  if (!candidate) notFound();

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      <Link href="/candidates" className="text-sm text-gray-500 hover:text-gray-700">
        ← Back to candidates
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            {candidate.name}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Applied for {candidate.appliedFor}
          </p>
        </div>
        <StatusBadge status={candidate.status} />
      </div>

      <div className="rounded-xl bg-gray-50 px-5 py-4 w-fit">
        <p className="text-sm text-gray-500">Match score</p>
        <div className="mt-1">
          <MatchBadge score={candidate.matchScore} />
        </div>
      </div>
    </div>
  );
}