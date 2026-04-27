import validator from "validator";
import { ValidationError } from "../../shared/errors";

export const validateLogin = (email:string, password:string) => {
  const errors: { field: string; message: string }[] = [];

  if (!email || !validator.isEmail(email)) {
    errors.push({ field: "email", message: "A valid email is required" });
  }

  if (!password) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
};
