import validator from "validator";
import { IArticle } from "./articles.types";
import { ValidationError } from "../../shared/errors";

export const validateCreateArticle = (data: Partial<IArticle>) => {
  const errors: { field: string; message: string }[] = [];

  if (!data.title || validator.isEmpty(data.title)) {
    errors.push({ field: "title", message: "Title is required" });
  }

  if (!data.content || validator.isEmpty(data.content)) {
    errors.push({ field: "content", message: "Content is required" });
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
};

export const validateUpdateArticle = (data: Partial<IArticle>) => {
  const errors: { field: string; message: string }[] = [];

  if (data.title && validator.isEmpty(data.title)) {
    errors.push({ field: "title", message: "Title cannot be empty" });
  }

  if (data.content && validator.isEmpty(data.content)) {
    errors.push({ field: "content", message: "Content cannot be empty" });
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
};
