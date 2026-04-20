import { categoryService } from "../services/categoryService.js";

const handle = (fn) => async (req, res, next) => {
  try {
    const result = await fn(req, res, next);
    if (!res.headersSent) res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const listCategories = handle(async () => categoryService.listActive());
export const listAllCategories = handle(async () => categoryService.listAll());
export const getCategoryById = handle(async (req) => categoryService.getById(req.params.id));
export const createCategory = handle(async (req, res) => {
  res.status(201);
  return categoryService.createCategory(req.body);
});
export const updateCategory = handle(async (req) => categoryService.updateCategory(req.params.id, req.body));
export const deleteCategory = handle(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  return { message: "Category deleted" };
});
