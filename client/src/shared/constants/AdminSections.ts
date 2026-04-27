interface AdminSection {
  icon: string;
  name: string;
  link: string;
}

export const adminSections = [
  {
    icon: "Home",
    name: "Overview",
    link: "/admin",
  },
  {
    icon: "User",
    name: "Users",
    link: "/admin/users",
  },
  {
    icon: "Doc",
    name: "Posts",
    link: "/admin/posts",
  },
];
