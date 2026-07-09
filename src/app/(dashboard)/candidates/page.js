import Link from "next/link";
import { connectDB } from "@/lib/db";
import Candidate from "@/lib/models/candidate.model";
import { StatusBadge, MatchBadge } from "@/components/ui/badge";
import {
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/data-table";

async function getCandidates() {
  await connectDB();
  const candidates = await Candidate.find().sort({ createdAt: -1 }).lean();

  return candidates.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    appliedFor: c.appliedFor,
    matchScore: c.matchScore,
    status: c.status,
  }));
}

export default async function CandidatesPage() {
  const candidates = await getCandidates();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-gray-900">Candidates</h1>

      {candidates.length === 0 ? (
        <div className="rounded-xl border border-gray-200 px-5 py-10 text-center text-sm text-gray-500">
          No candidates yet. They will appear here once someone applies.
        </div>
      ) : (
        <Table>
          <TableHead>
            <Th>Candidate</Th>
            <Th>Applied for</Th>
            <Th>Match</Th>
            <Th>Status</Th>
            <Th align="right">Action</Th>
          </TableHead>

          <TableBody>
            {candidates.map((c) => (
              <Tr key={c.id}>
                <Td>
                  <span className="font-medium text-gray-900">{c.name}</span>
                </Td>
                <Td>{c.appliedFor}</Td>
                <Td>
                  <MatchBadge score={c.matchScore} />
                </Td>
                <Td>
                  <StatusBadge status={c.status} />
                </Td>
                <Td align="right">
                  <Link
                    href={`/candidates/${c.id}`}
                    className="text-blue-600 text-sm font-medium hover:underline"
                  >
                    View
                  </Link>
                </Td>
              </Tr>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}