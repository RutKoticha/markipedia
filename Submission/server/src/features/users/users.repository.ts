import { User, IUserDocument } from "./users.model";
import { IUser } from "./users.types";

export class UserRepository {
  async create(userData: Partial<IUser>): Promise<IUserDocument> {
    const user = new User(userData);
    return user.save();
  }

  async findById(id: string): Promise<IUserDocument | null> {
    return User.findById(id).exec();
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return User.findOne({ email }).select("+password").exec();
  }

  async findAll(limit: number, page: number): Promise<IUserDocument[]> {
    return User.find()
      .limit(limit)
      .skip(limit * (page - 1))
      .exec();
  }

  async update(
    id: string,
    updateData: any
  ): Promise<IUserDocument | null> {
    return User.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  async delete(id: string): Promise<IUserDocument | null> {
    return User.findByIdAndDelete(id).exec();
  }
}

export const userRepository = new UserRepository();
