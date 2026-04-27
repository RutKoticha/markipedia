import validator from "validator";
import { IUser } from "./users.types";
import { ValidationError } from "../../shared/errors";

export const validateCreateUser = (data: Partial<IUser>) => {
  const errors: { field: string; message: string }[] = [];

  if (!data.email || !validator.isEmail(data.email)) {
    errors.push({ field: "email", message: "A valid email is required" });
  }

  if (!data.displayName || validator.isEmpty(data.displayName)) {
    errors.push({ field: "displayName", message: "Display name is required" });
  }

  if (!data.password || !validator.isLength(data.password, { min: 8 })) {
    errors.push({
      field: "password",
      message: "Password must be at least 8 characters long",
    });
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
};

export const validateUpdateUser = (data: Partial<IUser>) => {
  const errors: { field: string; message: string }[] = [];

  if (data.email && !validator.isEmail(data.email)) {
    errors.push({ field: "email", message: "A valid email is required" });
  }

  if (data.displayName && validator.isEmpty(data.displayName)) {
    errors.push({
      field: "displayName",
      message: "Display name cannot be empty",
    });
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
};
