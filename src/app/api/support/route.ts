import type { NextRequest } from "next/server";
import { submitMessage } from "@/lib/messages";

// Saves the form in the database (Admin → Messages) and returns the visitor to the form.
export async function POST(req: NextRequest) {
  return submitMessage(req, "support");
}
