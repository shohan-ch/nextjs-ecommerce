type SortItems = {
  id?: number;
  name?: string;
  label?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  status?: number;
};

export function sortItems<T extends SortItems>(
  items: T[],
  sortField: "id" | "name" | "label",
  sort: "ASC" | "DESC" = "ASC",
): T[] {
  return items
    .filter((i) => i.status)
    .sort((a, b) => {
      if (sortField == "id") {
        return sort == "ASC" ? a.id! - b.id! : b.id! - a.id!;
      } else {
        return sort == "ASC"
          ? a[sortField]!?.localeCompare(b[sortField]!)
          : b[sortField]!?.localeCompare(a[sortField]!);
      }
    });
}
