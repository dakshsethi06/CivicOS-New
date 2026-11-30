import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { createClient } from "@/lib/supabase/client";

/**
 * Opens a cited source document: a short-lived signed link to the private file, at the cited page for PDFs.
 * Runs with the signed-in user's session, so Storage policies decide whether the file can be read.
 */
export default function OpenDocumentPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const { data: doc } = await supabase.from("documents").select("storage_path, mime_type").eq("id", id).maybeSingle();
      if (!doc?.storage_path) return !cancelled && setError("Document not found.");
      const { data, error: signError } = await supabase.storage.from("documents").createSignedUrl(doc.storage_path, 300);
      if (signError || !data) return !cancelled && setError("The document could not be opened.");
      const page = Number(params.get("page"));
      const isPdf = doc.mime_type === "application/pdf" || doc.storage_path.toLowerCase().endsWith(".pdf");
      if (!cancelled) window.location.replace(isPdf && page > 0 ? `${data.signedUrl}#page=${page}` : data.signedUrl);
    })();
    return () => { cancelled = true; };
  }, [id, params]);

  return (
    <p role="status" className="p-6 text-sm text-muted">
      {error ?? "Opening the document…"}
    </p>
  );
}
