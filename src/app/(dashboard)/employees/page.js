import { connectDB } from "@/lib/db";
import Employee from "@/lib/models/employee.model";
import { StatusBadge } from "@/components/ui/badge";
import {
  Table,
  TableHead,
  Th,
  TableBody,
  Tr,
  Td,
} from "@/components/ui/data-table";

async function getEmployees() {
  await connectDB();
  const employees = await Employee.find().sort({ createdAt: -1 }).lean();

  return employees.map((e) => ({
    id: e._id.toString(),
    name: e.name,
    email: e.email,
    role: e.role,
    department: e.department,
    status: e.status,
  }));
}

export default async function EmployeesPage() {
  const employees = await getEmployees();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-gray-900">Employees</h1>

      {employees.length === 0 ? (
        <div className="rounded-xl border border-gray-200 px-5 py-10 text-center text-sm text-gray-500">
          No employees added yet.
        </div>
      ) : (
        <Table>
          <TableHead>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th>Department</Th>
            <Th>Email</Th>
            <Th>Status</Th>
          </TableHead>

          <TableBody>
            {employees.map((e) => (
              <Tr key={e.id}>
                <Td>
                  <span className="font-medium text-gray-900">{e.name}</span>
                </Td>
                <Td>{e.role}</Td>
                <Td>{e.department}</Td>
                <Td>{e.email}</Td>
                <Td>
                  <StatusBadge status={e.status} />
                </Td>
              </Tr>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}