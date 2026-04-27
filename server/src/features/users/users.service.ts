import { UserRepository, userRepository } from "./users.repository";
import { IUser } from "./users.types";
import { NotFoundError } from "../../shared/errors";
import { validateCreateUser, validateUpdateUser } from "./users.validations";

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async createUser(userData: Partial<IUser>): Promise<IUser> {
    validateCreateUser(userData);
    return this.userRepository.create(userData);
  }

  async getUserById(id: string): Promise<IUser> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }

    return user;
  }

  async getAllUsers(limit: number = 10, page: number = 1): Promise<IUser[]> {
    return this.userRepository.findAll(limit, page);
  }

  async updateUser(id: string, updateData: any): Promise<IUser> {
    const user = await this.userRepository.update(id, updateData);

    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }

    return user;
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.delete(id);

    if (!user) {
      throw new NotFoundError(`User with id ${id} not found`);
    }
  }
}

export const userService = new UserService(userRepository);
