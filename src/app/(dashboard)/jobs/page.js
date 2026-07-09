"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import {
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/data-table";

function renderJobStatus(jobStatus) {
  switch (jobStatus) {
    case "Processing":
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500">
          <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          Processing
        </span>
      );
    case "Published":
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-green-600">
          <CheckCircle2 className="h-4 w-4" />
          Published
        </span>
      );
    case "Failed":
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600">
          <AlertCircle className="h-4 w-4" />
          Failed
          <button
            type="button"
            className="ml-1 text-xs font-medium text-red-600 hover:underline"
          >
            Retry
          </button>
        </span>
      );
    default:
      return (
        <span className="text-sm font-medium text-gray-500">
          {jobStatus || "Draft"}
        </span>
      );
  }
}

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

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("Active"); // "Active", "Draft", "Closed", "All"

  const refreshJobs = async () => {
    try {
      const response = await fetch("/api/jobs");
      const data = await response.json();
      setJobs(Array.isArray(data) ? data : data.jobs || []);
    } catch (error) {
      console.error("Failed to load jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    const loadJobs = async () => {
      setLoading(true);
      try {
        await refreshJobs();
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    void loadJobs();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!jobs.some((job) => job.jobStatus === "Processing")) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      void refreshJobs();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [jobs]);

  const filteredJobs = jobs.filter((job) => {
    if (filter === "All") return true;
    return job.status === filter;
  });

  return (
    <div className="flex flex-col gap-6 w-full pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Jobs</h1>
          <p className="mt-1 text-sm text-gray-500">Manage all job descriptions and application forms</p>
        </div>
        <Link
          href="/jobs/new"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          New job
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-px mb-1">
        {["Active", "Draft", "Closed", "All"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-all cursor-pointer ${
              filter === tab
                ? "border-blue-600 text-blue-600 font-semibold"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-xl border border-gray-200 px-5 py-10 text-center text-sm text-gray-500 bg-white">
          Loading jobs...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-xl border border-gray-200 px-5 py-10 text-center text-sm text-gray-500 bg-white">
          No {filter !== "All" ? filter.toLowerCase() : ""} jobs found.
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
          <Table>
            <TableHead>
              <Th>Job title</Th>
              <Th>Department</Th>
              <Th>Applications</Th>
              <Th>Status</Th>
              <Th>Job status</Th>
              <Th>Created At</Th>
              <Th>Updated At</Th>
              <Th align="right">Action</Th>
            </TableHead>

            <TableBody>
              {filteredJobs.map((job) => (
                <Tr key={job.id}>
                  <Td>
                    <span className="font-semibold text-gray-900">{job.title}</span>
                  </Td>
                  <Td>{job.department}</Td>
                  <Td>{job.applications}</Td>
                  <Td>
                    <StatusBadge status={job.status} />
                  </Td>
                  <Td>{renderJobStatus(job.jobStatus)}</Td>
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
                      View Details
                    </Link>
                  </Td>
                </Tr>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
