import { connectDB } from "./db.js";
import Job from "./models/job.model.js";
import Candidate from "./models/candidate.model.js";

async function seed() {
  await connectDB();

  await Job.deleteMany({});
  await Candidate.deleteMany({});

  const jobs = await Job.insertMany([
    { title: "AI Engineer", department: "Engineering", applications: 14, status: "Active" },
    { title: "Product Designer", department: "Design", applications: 9, status: "Active" },
    { title: "HR Executive", department: "People", applications: 19, status: "Closed" },
  ]);

  await Candidate.insertMany([
    { name: "Riya Sharma", appliedFor: "AI Engineer", matchScore: 88, status: "Interview", job: jobs[0]._id },
    { name: "Karan Mehta", appliedFor: "Product Designer", matchScore: 64, status: "Screening", job: jobs[1]._id },
    { name: "Ananya Rao", appliedFor: "AI Engineer", matchScore: 41, status: "Applied", job: jobs[0]._id },
  ]);

  console.log("Seed data inserted successfully.");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});