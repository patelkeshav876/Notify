import { NextRequest, NextResponse } from "next/server";
import {
  CORS_HEADERS,
  canManageProperty,
  getServerSupabase,
  verifyAuthRequest,
} from "@/lib/serverAuth";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await verifyAuthRequest(req);
    if (!actor) {
      return NextResponse.json(
        { error: "Unauthorized: Please sign in as Developer or Admin." },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    if (actor.role !== "developer" && actor.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden: Only Developers or Property Admins can delete complaints." },
        { status: 403, headers: CORS_HEADERS }
      );
    }

    const complaintId = decodeURIComponent(params.id || "").trim();
    if (!complaintId) {
      return NextResponse.json(
        { error: "Complaint ID is required." },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const sb = getServerSupabase();
    if (!sb) {
      return NextResponse.json(
        { success: true, id: complaintId, softDeleted: false },
        { headers: CORS_HEADERS }
      );
    }

    const { data: existing, error: fetchErr } = await sb
      .from("complaints")
      .select("id, property_id")
      .eq("id", complaintId)
      .maybeSingle();

    if (fetchErr && fetchErr.code !== "PGRST116") {
      return NextResponse.json(
        { error: `${fetchErr.code || "DB_ERR"}: ${fetchErr.message}` },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    if (existing && !canManageProperty(actor, existing.property_id)) {
      return NextResponse.json(
        { error: "Forbidden: You cannot delete complaints from another hostel." },
        { status: 403, headers: CORS_HEADERS }
      );
    }

    if (existing) {
      // Soft deletion for audit retention
      const { error: softErr } = await sb
        .from("complaints")
        .update({
          deleted_at: new Date().toISOString(),
          deleted_by: actor.email,
        })
        .eq("id", complaintId);

      if (softErr) {
        // Fallback if database migration hasn't added deleted_at/deleted_by columns yet
        if (softErr.code === "42703" || softErr.code === "PGRST204") {
          const { error: hardErr } = await sb
            .from("complaints")
            .delete()
            .eq("id", complaintId);
          if (hardErr) {
            return NextResponse.json(
              { error: `${hardErr.code || "DB_ERR"}: ${hardErr.message}` },
              { status: 500, headers: CORS_HEADERS }
            );
          }
          return NextResponse.json(
            { success: true, id: complaintId, softDeleted: false },
            { headers: CORS_HEADERS }
          );
        }
        return NextResponse.json(
          { error: `${softErr.code || "DB_ERR"}: ${softErr.message}` },
          { status: 500, headers: CORS_HEADERS }
        );
      }
    }

    return NextResponse.json(
      { success: true, id: complaintId, softDeleted: true },
      { headers: CORS_HEADERS }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to delete complaint" },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
