import { CollectionsView, collectionsMeta } from "@/views/collections";

export const metadata = collectionsMeta("en");
export default function Page() {
  return <CollectionsView locale="en" />;
}
