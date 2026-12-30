"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";

const EMAIL_ENDPOINT = "https://formsubmit.co/ajax/io.sachinruhela@gmail.com";

async function post(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok || String(result.success) === "false") throw new Error(result.error || result.message);
}

// Saves a website enquiry for the admin panel and also emails it, as before.
export default function useQuerySubmit(source) {
  const router = useRouter();
  const busy = useRef(false);

  return async (event) => {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;

    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const results = await Promise.allSettled([
      post("/api/queries", {
        source,
        name: fields["Full Name"],
        email: fields["Email"],
        phone: fields["Phone Number"],
        subject: fields["Subject"],
        product: fields["Product Interest"] || fields["Product Type"] || fields["Service"],
        message: fields["Message"],
      }),
      post(EMAIL_ENDPOINT, { ...fields, _subject: `New ${source} enquiry - Berc Group`, _captcha: "false" }),
    ]);
    busy.current = false;

    if (results.some((r) => r.status === "fulfilled")) router.push("/thankyou");
    else alert("Message send nahi ho paya. Please call karein: +91 9760401780");
  };
}
