import { redirect } from "next/navigation";

type PageProps = {
  params: { id: string };
};

export default function CategoryProductsPage({ params }: PageProps) {
  redirect(`/product?category=${params.id}`);
}
