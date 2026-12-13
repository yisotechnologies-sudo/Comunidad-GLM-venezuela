export const GET = async ({ redirect, url }) => {
  const clientId = import.meta.env.GITHUB_CLIENT_ID;
  const redirectUri = `${url.origin}/api/auth/callback`;
  const scope = "read:user";
  
  return redirect(`https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`);
};