import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy, Profile } from "passport-github2";
import { Strategy as JwtStrategy } from "passport-jwt";
import { User } from "../../features/users";
import { config } from "./config";
import { Request } from "express";

const cookieExtractor = (req: Request) => {
  let token = null;

  if (req && req.cookies) {
    token = req.cookies["auth_token"];
  }

  return token;
};

export const configurePassport = () => {
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: cookieExtractor,
        secretOrKey: config.jwt.secret,
      },

      async (payload, done) => {
        try {
          const user = await User.findById(payload.userId);

          if (user) {
            return done(null, user);
          }

          return done(null, false);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientID,
        clientSecret: config.google.clientSecret,
        callbackURL: "/api/auth/google/callback",
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          if (!profile.emails || !profile.emails[0].value) {
            return done(new Error("Email not provided by Google"), false);
          }

          const existingUser = await User.findOne({
            $or: [
              { email: profile.emails?.[0].value },
              { "providers.google.id": profile.id },
            ],
          });

          if (existingUser) {
            return done(null, existingUser);
          }

          const newUser = new User({
            displayName: profile.displayName,
            email: profile.emails?.[0].value,
            avatar: profile.photos?.[0].value,
            providers: {
              google: {
                id: profile.id,
                email: profile.emails?.[0].value,
                avatar: profile.photos?.[0].value,
              },
            },
            emailVerified: true,
          });

          await newUser.save();
          done(null, newUser);
        } catch (error) {
          done(error as Error);
        }
      }
    )
  );

  passport.use(
    new GitHubStrategy(
      {
        clientID: config.github.clientID,
        clientSecret: config.github.clientSecret,
        callbackURL: "/api/auth/github/callback",
        scope: ["user:email"],
      },
      async (
        accessToken: string,
        refreshToken: string,
        profile: Profile,
        done: Function
      ) => {
        try {
          if (!profile.emails || !profile.emails[0].value) {
            return done(new Error("Email not provided by GitHub"), false);
          }

          const existingUser = await User.findOne({
            $or: [
              { email: profile.emails?.[0].value },
              { "providers.github.id": profile.id },
            ],
          });

          if (existingUser) {
            return done(null, existingUser);
          }

          const newUser = new User({
            displayName: profile.displayName || profile.username,
            email: profile.emails[0].value,
            avatar: profile.photos?.[0].value,
            providers: {
              github: {
                id: profile.id,
                username: profile.username,
                email: profile.emails[0].value,
                avatar: profile.photos?.[0].value,
              },
            },
            emailVerified: true,
          });

          await newUser.save();
          done(null, newUser);
        } catch (error) {
          done(error as Error);
        }
      }
    )
  );
};
