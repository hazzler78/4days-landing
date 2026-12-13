import { NextResponse } from "next/server";
import { subscriberGroupIds } from "@/lib/server/subscriber-groups";

const MAILERLITE_API = "https://connect.mailerlite.com/api/subscribers";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export async function POST(request: Request) {
  const token = process.env.MAILERLITE_API_TOKEN;
  if (!token) {
    console.error("MAILERLITE_API_TOKEN saknas");
    return NextResponse.json(
      { error: "Serverkonfiguration saknas." },
      { status: 500 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Ogiltigt JSON-format." },
      { status: 400 }
    );
  }

  const email = String(body.email || "")
    .trim()
    .toLowerCase();
  const firstName = String(body.first_name || body.firstName || "").trim();
  const lastName = String(body.last_name || body.lastName || "").trim();
  const company = String(body.company || "").trim();
  const role = String(body.role || "").trim();
  const employees = String(body.employees || "").trim();
  const phoneRaw = String(body.phone || "").trim();
  const phone = phoneRaw ? normalizePhone(phoneRaw) : "";
  const consent = body.consent === "yes" || body.consent === true;

  let name = firstName;
  let last_name = lastName;
  if (!name && !last_name && body.name) {
    const parts = String(body.name).trim().split(/\s+/).filter(Boolean);
    name = parts[0] || "";
    last_name = parts.slice(1).join(" ") || "";
  }

  if (!email || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Ange en giltig e-postadress." },
      { status: 400 }
    );
  }
  if (!name) {
    return NextResponse.json({ error: "Förnamn krävs." }, { status: 400 });
  }
  const source = String(body.source || "").trim();
  const tags = String(body.tags || "").trim();
  const newsletterOptIn =
    body.newsletter === true || body.newsletter === "yes";
  // Nyhetsbrev och Publiceringslistan frågar inte efter efternamn.
  const lastNameOptional =
    source === "nyhetsbrev" || source === "publiceringslista";
  if (!last_name && !lastNameOptional) {
    return NextResponse.json({ error: "Efternamn krävs." }, { status: 400 });
  }
  // Företag är valfritt för webbinar, nyhetsbrev och Publiceringslistan.
  const companyOptional =
    source === "webbinar" ||
    source === "nyhetsbrev" ||
    source === "publiceringslista";
  if (!company && !companyOptional) {
    return NextResponse.json({ error: "Företag krävs." }, { status: 400 });
  }
  if (!consent) {
    return NextResponse.json(
      { error: "Du måste godkänna att ta emot tips." },
      { status: 400 }
    );
  }
  if (phone && !isValidPhone(phone)) {
    return NextResponse.json(
      {
        error:
          "Ange ett giltigt telefonnummer eller lämna fältet tomt.",
      },
      { status: 400 }
    );
  }

  const fields: Record<string, string> = {
    name,
  };
  // MailerLite: first name is `name`. `source` is reserved, so the signup
  // origin is the custom field `signup_source`. Role is stored as `roll`.
  if (last_name) fields.last_name = last_name;
  if (company) fields.company = company;
  if (role) fields.roll = role;
  if (employees) fields.employees = employees;
  if (phone) fields.phone = phone;
  if (source) fields.signup_source = source;
  if (tags) fields.tags = tags;

  const payload: Record<string, unknown> = {
    email,
    fields,
    status: "unconfirmed",
    resubscribe: true,
  };

  const groupIds = subscriberGroupIds(source, { newsletterOptIn });
  if (
    source === "webbinar" &&
    !process.env.MAILERLITE_WEBINAR_GROUP_ID?.trim()
  ) {
    console.error(
      "MAILERLITE_WEBINAR_GROUP_ID saknas. Webbinaranmälan läggs inte i Nyhetsbrev."
    );
  }
  if (
    source === "publiceringslista" &&
    !process.env.MAILERLITE_LEADMAGNET_GROUP_ID?.trim()
  ) {
    console.error(
      "MAILERLITE_LEADMAGNET_GROUP_ID saknas. Publiceringslistan läggs bara i Nyhetsbrev."
    );
  }
  if (groupIds.length > 0) {
    payload.groups = groupIds;
  }

  try {
    const mlRes = await fetch(MAILERLITE_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const mlData = await mlRes.json().catch(() => ({}));

    if (!mlRes.ok) {
      console.error("MailerLite error", mlRes.status, mlData);
      if (mlRes.status === 422) {
        return NextResponse.json(
          {
            error:
              "Kunde inte registrera adressen. Kontrollera uppgifterna och försök igen.",
          },
          { status: 400 }
        );
      }
      return NextResponse.json(
        {
          error: "Kunde inte nå e-posttjänsten. Försök igen om en stund.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Subscribe error", err);
    return NextResponse.json(
      { error: "Ett tekniskt fel uppstod. Försök igen om en stund." },
      { status: 500 }
    );
  }
}
