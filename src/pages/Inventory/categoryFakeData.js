/** Single table: root categories have parentCategoryId null; children reference parent id. */
export const FAKE_CATEGORY_RECORDS = [
  {
    id: "c1",
    adminId: "adm-1",
    merchantId: null,
    name: "Electronics",
    parentCategoryId: null,
    description: "Electronic devices and accessories.",
    status: "Active",
    createdAt: "2025-01-01T10:00:00.000Z",
    updatedAt: "2025-01-15T10:00:00.000Z",
  },
  {
    id: "c2",
    adminId: "adm-2",
    merchantId: "mer-2",
    name: "Apparel",
    parentCategoryId: null,
    description: "Clothing and textiles.",
    status: "Active",
    createdAt: "2025-01-02T11:00:00.000Z",
    updatedAt: "2025-02-01T09:00:00.000Z",
  },
  {
    id: "c3",
    adminId: "adm-3",
    merchantId: null,
    name: "Food & Beverage",
    parentCategoryId: null,
    description: "Consumables.",
    status: "Active",
    createdAt: "2025-01-03T08:00:00.000Z",
    updatedAt: "2025-01-20T14:30:00.000Z",
  },
  {
    id: "sc1",
    adminId: "adm-4",
    merchantId: "mer-4",
    name: "Mobile Phones",
    parentCategoryId: "c1",
    description: "Phones and tablets.",
    status: "Active",
    createdAt: "2025-01-04T10:00:00.000Z",
    updatedAt: "2025-01-18T12:00:00.000Z",
  },
  {
    id: "sc2",
    adminId: "adm-5",
    merchantId: null,
    name: "Accessories",
    parentCategoryId: "c1",
    description: "Cables, cases, peripherals.",
    status: "Active",
    createdAt: "2025-01-05T10:00:00.000Z",
    updatedAt: "2025-02-10T11:00:00.000Z",
  },
  {
    id: "sc3",
    adminId: "adm-6",
    merchantId: "mer-6",
    name: "Men",
    parentCategoryId: "c2",
    description: "Men's wear.",
    status: "Active",
    createdAt: "2025-01-06T10:00:00.000Z",
    updatedAt: "2025-01-22T10:00:00.000Z",
  },
  {
    id: "sc4",
    adminId: "adm-1",
    merchantId: null,
    name: "Women",
    parentCategoryId: "c2",
    description: "Women's wear.",
    status: "Active",
    createdAt: "2025-01-07T10:00:00.000Z",
    updatedAt: "2025-01-25T10:00:00.000Z",
  },
  {
    id: "sc5",
    adminId: "adm-2",
    merchantId: "mer-8",
    name: "Dry Goods",
    parentCategoryId: "c3",
    description: "Packaged goods.",
    status: "Inactive",
    createdAt: "2024-12-01T10:00:00.000Z",
    updatedAt: "2025-01-28T16:45:00.000Z",
  },
  {
    id: "c4",
    adminId: "adm-3",
    merchantId: null,
    name: "Raw Materials",
    parentCategoryId: null,
    description: "Inputs consumed by production — not sold directly.",
    status: "Active",
    createdAt: "2025-01-08T10:00:00.000Z",
    updatedAt: "2025-01-08T10:00:00.000Z",
  },
];

export const rootCategories = () =>
  FAKE_CATEGORY_RECORDS.filter((c) => !c.parentCategoryId);

export const childCategories = (parentId) =>
  FAKE_CATEGORY_RECORDS.filter((c) => c.parentCategoryId === parentId);

export const categoryNameById = (id) => {
  if (!id) return "—";
  return FAKE_CATEGORY_RECORDS.find((c) => c.id === id)?.name ?? "—";
};

/** Parent dropdown: only root categories; exclude id when editing self. */
export const parentCategoryOptions = (excludeId) =>
  FAKE_CATEGORY_RECORDS.filter(
    (c) => !c.parentCategoryId && c.id !== excludeId,
  ).map((c) => ({ ...c, title: c.name }));
