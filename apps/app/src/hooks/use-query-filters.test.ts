import { expect, it, vi } from "vitest";
import { useQueryFilters } from "./use-query-filters";

const navigation = vi.hoisted(() => ({ replace: vi.fn(), query: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigation.replace }),
  usePathname: () => "/tasks",
  useSearchParams: () => new URLSearchParams(navigation.query),
}));

it("clears only owned filters, preserving repeated unrelated parameters", () => {
  navigation.query = "q=demo&priority=High&view=board&tag=a&tag=b";
  const filters = useQueryFilters(["q", "priority"]);
  expect(filters.hasFilters()).toBe(true);
  filters.clearFilters();
  expect(navigation.replace).toHaveBeenLastCalledWith("/tasks?view=board&tag=a&tag=b", { scroll: false });
  navigation.query = "view=board";
  expect(useQueryFilters(["q"]).hasFilters()).toBe(false);
});
