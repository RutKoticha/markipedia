import { UnauthorizedError } from "../../shared/errors";
import { IUserDocument } from "../../features/users/users.model";
import { userRepository } from "../users";
import { validateLogin } from "./auth.validation";

export class AuthService {
  public async login(
    email: string,
    password: string
  ): Promise<{ token: string; user: IUserDocument }> {
    validateLogin(email, password);

    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError("User with email not found.");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const token = user.generateAuthToken();
    return { token, user };
  }

  public socialLogin(user: IUserDocument): string {
    return user.generateAuthToken();
  }
}

export const authService = new AuthService();
