import { notFound } from "next/navigation";
import { catalog } from "../../catalog";
import { Gallery } from "../../gallery";
import { Detail } from "../../detail";
import { Docs } from "../../docs";
type Route = { params: Promise<{ path?: string[] }> };
const titles: Record<string, string> = {
  "": "Components",
  components: "Components",
  favorites: "Saved",
  playground: "Playground",
  recent: "Recently viewed",
  docs: "Documentation",
  "docs/installation": "Installation",
  changelog: "Changelog",
};
export async function generateMetadata({ params }: Route) {
  const { path = [] } = await params;
  return {
    title:
      titles[path.join("/")] ??
      catalog.find((i) => i.slug === path[1])?.name ??
      path[1] ??
      "Framekit",
  };
}
export default async function Page({ params }: Route) {
  const { path = [] } = await params;
  const route = path.join("/");
  if (["docs", "docs/installation", "changelog"].includes(route))
    return <Docs page={route} />;
  if (route === "playground")
    return <Detail playground slug={catalog[0].slug} />;
  if (
    path[0] === "components" &&
    path.length === 2 &&
    catalog.some((i) => i.slug === path[1])
  )
    return <Detail slug={path[1]} />;
  if (path[0] === "categories" && path.length === 2) {
    const category = catalog.find(
      (i) => i.category.toLowerCase() === path[1],
    )?.category;
    if (category)
      return <Gallery key={route} initial={category} page="Components" />;
  }
  if (Object.hasOwn(titles,route)) return <Gallery key={route} page={titles[route]} />;
  notFound();
}
