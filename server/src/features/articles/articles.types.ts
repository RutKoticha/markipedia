import { IUser } from "../users/users.types";
import { IBaseDocument } from "../../shared/base/base.model";

export interface IArticle extends IBaseDocument {
  title: string;
  content: string;
  author: IUser | string;
  tags: string[];
  status: "draft" | "published" | "archived";
  version: number;
  viewCount: number;
  slug: string;
}
