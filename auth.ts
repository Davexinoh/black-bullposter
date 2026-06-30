import NextAuth from "next-auth"
import Twitter from "next-auth/providers/twitter"

// Extend the built-in types
declare module "next-auth" {
  interface User {
    handle?: string
  }
  interface Session {
    user: {
      id?: string
      name?: string | null
      email?: string | null
      image?: string | null
      handle?: string
    }
  }
}

const twitterProvider = process.env.TWITTER_CLIENT_ID && process.env.TWITTER_CLIENT_SECRET
  ? Twitter({
      clientId: process.env.TWITTER_CLIENT_ID,
      clientSecret: process.env.TWITTER_CLIENT_SECRET,
      // X (Twitter) OAuth 2.0 profile shape
      profile(profile: any) {
        // X returns the user object under .data for OAuth 2.0
        const p = profile?.data || profile || {};
        return {
          id: p.id,
          name: p.name || profile?.name,
          handle: p.username ? `@${p.username}` : undefined,
          image: p.profile_image_url || profile?.profile_image_url,
        }
      },
    })
  : null;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: twitterProvider ? [twitterProvider] : [],
  callbacks: {
    async jwt({ token, user, profile }) {
      if (user) {
        token.id = user.id
        token.handle = (user as { handle?: string }).handle
      }
      if (profile) {
        // Fallback for X OAuth profile shape
        const p = profile as { data?: { username?: string } }
        token.handle = token.handle || (p.data?.username ? `@${p.data.username}` : undefined)
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; handle?: string }).id = token.id as string
        ;(session.user as { id?: string; handle?: string }).handle = token.handle as string | undefined
      }
      return session
    },
  },
  pages: {
    signIn: "/", // We handle the UI ourselves in the Studio
  },
})
