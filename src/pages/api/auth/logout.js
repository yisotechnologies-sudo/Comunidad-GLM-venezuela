export const GET = async ({ cookies, redirect }) => {
  cookies.delete("session", { path: "/" });
  return redirect("/");
};