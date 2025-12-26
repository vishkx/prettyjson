import { JsonFormatter } from "./(components)/json-formatter";
import { PageHeader } from "./(components)/page-header";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8 xl:px-12 py-6 sm:py-10">
      <PageHeader />
      <JsonFormatter />
    </div>
  );
}
