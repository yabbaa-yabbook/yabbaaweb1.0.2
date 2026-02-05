import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface KYCSubmission {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  countryOfResidence: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  phoneNumber: string;
}

interface DocumentUpload {
  verificationId: string;
  documentType: string;
  documentNumber?: string;
  issuingCountry?: string;
  issueDate?: string;
  expiryDate?: string;
  fileUrl: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization")! },
        },
      }
    );

    const {
      data: { user },
    } = await supabaseClient.auth.getUser();

    if (!user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const url = new URL(req.url);
    const path = url.pathname.split("/").pop();

    switch (path) {
      case "submit":
        return await handleSubmitKYC(req, supabaseClient, user.id);

      case "upload-document":
        return await handleUploadDocument(req, supabaseClient, user.id);

      case "status":
        return await handleGetStatus(supabaseClient, user.id);

      case "documents":
        return await handleGetDocuments(supabaseClient, user.id);

      default:
        return new Response(
          JSON.stringify({ error: "Invalid endpoint" }),
          {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
    }
  } catch (error) {
    console.error("KYC Error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

async function handleSubmitKYC(req: Request, supabase: any, userId: string) {
  const body: KYCSubmission = await req.json();

  const { data: existing } = await supabase
    .from("kyc_verifications")
    .select("id, status")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing && existing.status === "approved") {
    return new Response(
      JSON.stringify({ error: "KYC already approved" }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const verificationData = {
    user_id: userId,
    first_name: body.firstName,
    last_name: body.lastName,
    date_of_birth: body.dateOfBirth,
    nationality: body.nationality,
    country_of_residence: body.countryOfResidence,
    address_line1: body.addressLine1,
    address_line2: body.addressLine2,
    city: body.city,
    state_province: body.stateProvince,
    postal_code: body.postalCode,
    phone_number: body.phoneNumber,
    status: "pending",
    tier: "tier_1",
    submitted_at: new Date().toISOString(),
  };

  let result;
  if (existing) {
    result = await supabase
      .from("kyc_verifications")
      .update(verificationData)
      .eq("id", existing.id)
      .select()
      .single();
  } else {
    result = await supabase
      .from("kyc_verifications")
      .insert(verificationData)
      .select()
      .single();
  }

  if (result.error) {
    throw new Error(result.error.message);
  }

  await supabase.from("kyc_audit_log").insert({
    user_id: userId,
    verification_id: result.data.id,
    action: existing ? "UPDATE" : "CREATE",
    actor_id: userId,
    new_status: "pending",
  });

  return new Response(
    JSON.stringify({
      success: true,
      verificationId: result.data.id,
      status: result.data.status,
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleUploadDocument(req: Request, supabase: any, userId: string) {
  const body: DocumentUpload = await req.json();

  const { data: verification } = await supabase
    .from("kyc_verifications")
    .select("id, user_id")
    .eq("id", body.verificationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!verification) {
    return new Response(
      JSON.stringify({ error: "Verification not found or unauthorized" }),
      {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const documentData = {
    verification_id: body.verificationId,
    document_type: body.documentType,
    document_number: body.documentNumber,
    issuing_country: body.issuingCountry,
    issue_date: body.issueDate,
    expiry_date: body.expiryDate,
    file_url: body.fileUrl,
    status: "pending",
  };

  const { data, error } = await supabase
    .from("kyc_documents")
    .insert(documentData)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return new Response(
    JSON.stringify({
      success: true,
      documentId: data.id,
      status: data.status,
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleGetStatus(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("kyc_verifications")
    .select(`
      *,
      kyc_documents (
        id,
        document_type,
        status,
        created_at
      ),
      aml_checks (
        id,
        risk_level,
        passed,
        checked_at
      )
    `)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return new Response(
    JSON.stringify({
      verification: data || { status: "not_started" },
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}

async function handleGetDocuments(supabase: any, userId: string) {
  const { data: verification } = await supabase
    .from("kyc_verifications")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!verification) {
    return new Response(
      JSON.stringify({ documents: [] }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }

  const { data, error } = await supabase
    .from("kyc_documents")
    .select("*")
    .eq("verification_id", verification.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return new Response(
    JSON.stringify({ documents: data }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
}
