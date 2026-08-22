import PublicLayout from "./(public)/layout";
import HomePage from "./(public)/page";

export const dynamic = "force-dynamic";

interface RootPageProps {
  searchParams: { date?: string };
}

export default async function RootPage({ searchParams }: RootPageProps) {
  return (
    <PublicLayout>
      <HomePage searchParams={searchParams} />
    </PublicLayout>
  );
}
