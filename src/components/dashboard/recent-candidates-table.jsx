import Link from "next/link";
import { StatusBadge, MatchBadge } from "@/components/ui/badge";
import {
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/data-table";

export default function RecentCandidatesTable({ candidates }) {
  return (
    <section>
      <h2 className="text-sm font-semibold text-gray-900 mb-3">
        Recent candidates
      </h2>

      <Table>
        <TableHead>
          <Th>Candidate</Th>
          <Th>Applied for</Th>
          <Th>Match</Th>
          <Th>Status</Th>
          <Th align="right">Action</Th>
        </TableHead>

        <TableBody>
          {candidates.map((candidate) => (
            <Tr key={candidate.id}>
              <Td>
                <span className="font-medium text-gray-900">
                  {candidate.name}
                </span>
              </Td>
              <Td>{candidate.appliedFor}</Td>
              <Td>
                <MatchBadge score={candidate.matchScore} />
              </Td>
              <Td>
                <StatusBadge status={candidate.status} />
              </Td>
              <Td align="right">
                <Link
                  href={`/candidates/${candidate.id}`}
                  className="text-blue-600 text-sm font-medium hover:underline"
                >
                  View
                </Link>
              </Td>
            </Tr>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}