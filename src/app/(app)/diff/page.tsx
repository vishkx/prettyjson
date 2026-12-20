import { JsonDiffFormatter } from "./(components)/json-diff-formatter";
import { DiffPageHeader } from "./(components)/diff-page-header";

export const metadata = {
  title: "Compare JSON",
  description: "Compare two JSON documents side by side and inspect changes in your browser.",
  alternates: {canonical: "/diff"},
};

export default function DiffPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-10">
      <DiffPageHeader />
      <JsonDiffFormatter />
    </div>
  );
}
