import { unstable_cache } from "next/cache";
import { getAllCategories } from "@/services/category.service";
import Header from "./Header";
import type { NavLink } from "./Header";

const getNavCategories = unstable_cache(
  async () => getAllCategories(false),
  ["header-nav-categories"],
  { revalidate: 300, tags: ["categories"] }
);

export default async function HeaderWrapper() {
  const tree = await getNavCategories();

  const categoryLinks: NavLink[] = tree.map((cat) => ({
    label: cat.name,
    href: `/category/${cat.slug}`,
    hasMega: cat.children.length > 0,
    children: cat.children.map((ch) => ({
      label: ch.name,
      href: `/category/${ch.slug}`,
    })),
  }));

  const navLinks: NavLink[] = [
    { label: "Home", href: "/" },
    ...categoryLinks,
  ];

  return <Header navLinks={navLinks} />;
}
