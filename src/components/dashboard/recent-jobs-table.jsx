import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import {
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/data-table";

function formatDate(dateString) {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch (e) {
    return "-";
  }
}

export default function RecentJobsTable({ jobs }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-900">
          Recent jobs
        </h2>
        <Link
          href="/jobs/new"
          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
        >
          New job
        </Link>
      </div>

      <Table>
        <TableHead>
          <Th>Job title</Th>
          <Th>Department</Th>
          <Th>Applications</Th>
          <Th>Status</Th>
          <Th>Created At</Th>
          <Th>Updated At</Th>
          <Th align="right">Action</Th>
        </TableHead>

        <TableBody>
          {jobs.map((job) => (
            <Tr key={job.id}>
              <Td>
                <span className="font-medium text-gray-900">
                  {job.title}
                </span>
              </Td>
              <Td>{job.department}</Td>
              <Td>{job.applications}</Td>
              <Td>
                <StatusBadge status={job.status} />
              </Td>
              <Td>
                <span className="text-gray-500 font-medium text-xs">{formatDate(job.createdAt)}</span>
              </Td>
              <Td>
                <span className="text-gray-500 font-medium text-xs">{formatDate(job.updatedAt)}</span>
              </Td>
              <Td align="right">
                <Link
                  href={`/jobs/${job.id}`}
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