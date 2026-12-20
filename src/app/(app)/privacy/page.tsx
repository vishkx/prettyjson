export const metadata = {
  title: "Privacy",
  alternates: { canonical: "/privacy" },
};

const sections = [
  [
    "Working with documents",
    "Formatting, comparison, search, conversion and token decoding run in your browser. Opening a file does not upload it. Importing a URL sends a request to the address you enter. That site receives your IP address and the requested URL.",
  ],
  [
    "Browser storage",
    "Settings stay in your browser. Restore tabs saves documents in session storage. Save last 5 locally keeps recent valid documents in local storage across visits. Both document options start off. Switch each off to remove its saved data. Browser session recovery may restore session storage. Avoid both options on shared devices or with sensitive documents.",
  ],
  [
    "Sharing",
    "Creating a link sends the document, title and optional expiry to our server for storage in PostgreSQL. Anyone with the link can read it. Each successful read increments a counter. Expired links stop working immediately and scheduled cleanup removes expired records. Links without an expiry may remain available indefinitely. Never share passwords, access tokens or private information.",
  ],
  [
    "Offline access and hosting",
    "PrettyJSON caches page templates and static files for offline use. The offline cache excludes API responses. Clear site data in your browser to remove local caches and settings. Vercel hosts the app and can process request information such as IP addresses and URLs. The production site uses Vercel Web Analytics and Cloudflare Web Analytics to measure visits and page performance. We skip both scripts when you open a shared document. Editor contents are not sent to analytics. Treat shared URLs as public.",
  ],
];
export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Privacy at PrettyJSON</h1>
      {sections.map(([heading, body]) => (
        <section className="mt-8" key={heading}>
          <h2 className="mb-2 text-lg font-medium">{heading}</h2>
          <p className="text-muted-foreground leading-7">{body}</p>
        </section>
      ))}
    </article>
  );
}
