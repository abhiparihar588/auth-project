import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import crypto from 'crypto';
import { User } from '../models/user.model.js';
import { ENV } from './env.js';

// If Google Client keys aren't provided yet, we shouldn't crash the server.
if (ENV.GOOGLE_CLIENT_ID && ENV.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: ENV.GOOGLE_CLIENT_ID,
        clientSecret: ENV.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists
          let user = await User.findOne({ email: profile.emails[0].value });

          if (!user) {
            // Create user automatically
            const randomPassword = crypto.randomBytes(16).toString('hex');
            user = await User.create({
              name: profile.displayName,
              email: profile.emails[0].value,
              password: randomPassword, // Required by schema, but irrelevant for OAuth
              isVerified: true, // OAuth verification handles it
            });
          }

          // Pass user object to the next step
          return done(null, user);
        } catch (error) {
          return done(error, false);
        }
      }
    )
  );
} else {
  console.warn('⚠️ Google OAuth parameters are missing from .env. Google login will fail.');
}

export default passport;
