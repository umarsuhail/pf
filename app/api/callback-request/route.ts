import { NextResponse } from "next/server";
import { getDatabase } from "../../lib/mongodb";

type CallbackRequestBody = {
  name?: string;
  phone?: string;
  email?: string;
  preferredTime?: string;
  message?: string;
  topic?: string;
};

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as CallbackRequestBody | null;

  if (!body?.name?.trim() || !(body.phone?.trim() || body.email?.trim())) {
    return NextResponse.json(
      { success: false, error: "Name and a phone number or email are required." },
      { status: 400 },
    );
  }

  try {
    const db = await getDatabase();
    const collection = db.collection(
      process.env.MONGODB_CALLBACK_COLLECTION || "callback_requests",
    );

    await collection.insertOne({
      name: body.name.trim(),
      phone: body.phone?.trim() || null,
      email: body.email?.trim() || null,
      preferredTime: body.preferredTime?.trim() || null,
      message: body.message?.trim() || null,
      topic: body.topic?.trim() || null,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Callback request error:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      { success: false, error: "Failed to save callback request." },
      { status: 500 },
    );
  }
}
