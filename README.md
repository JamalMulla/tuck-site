# impromptunotes.com

Impromptu's website: a static site on GitHub Pages.

- `/` is the landing page: the showcase video, features and the iOS waitlist. Sign-ups go to PostHog (EU, Impromptu project) as an `ios_waitlist_joined` event and a person with `ios_waitlist: true`, with no cookies.
- `/get` is the one link for bios and posts. Android goes to Google Play with the `?s=` source passed through as a referrer. Everything else goes to the waitlist. Switch iOS to the App Store link at launch.
- `/google-keep-alternative/` is a comparison page for search.

Media comes from the app repo: `assets/marketing/shots/` and the Remotion showcase in `marketing/video`.
