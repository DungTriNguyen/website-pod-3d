import { CollectionsView, collectionsMeta } from "@/views/collections";

export const metadata = collectionsMeta("vi");
export default function Page() {
  return <CollectionsView locale="vi" />;
}
