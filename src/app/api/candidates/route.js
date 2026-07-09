import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Candidate from "@/lib/models/candidate.model";

export async function PUT(request) {
  try {
    await connectDB();
    const data = await request.json();

    // Bulk update support
    if (data.ids && Array.isArray(data.ids)) {
      const { ids, status } = data;
      if (!status) {
        return NextResponse.json(
          { success: false, error: "Status is required for bulk update." },
          { status: 400 }
        );
      }

      await Candidate.updateMany(
        { _id: { $in: ids } },
        { $set: { status } }
      );

      return NextResponse.json({
        success: true,
        message: `Successfully updated ${ids.length} candidates to status: ${status}`,
      });
    }

    // Individual update support
    const { id, status } = data;
    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "Candidate ID and status are required." },
        { status: 400 }
      );
    }

    const updatedCandidate = await Candidate.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true }
    ).lean();

    if (!updatedCandidate) {
      return NextResponse.json(
        { success: false, error: "Candidate not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedCandidate,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
