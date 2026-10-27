import { redirect } from "next/navigation";

// The blogs list has no dedicated editor page for new posts: creation goes
// through the "New Blog" dialog on /admin/blogs (quickCreate opens it).
// This page exists so the empty-state "Create your first blog" link and any
// direct visit to /admin/blogs/new land on that flow instead of a 404.
export default function NewBlogPage() {
  redirect("/admin/blogs?quickCreate=true");
}
