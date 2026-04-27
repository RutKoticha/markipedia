export interface ArticleViewData {
  title: string;
  content: string;
//   author: User | string;
//   contributors: (IUser | string)[];
  tags: string[];
  status: "draft" | "published" | "archived";
  version: number;
  slug: string;
}