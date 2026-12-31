# impromptunotes.com

Impromptu's website: a static site on GitHub Pages.

- `/` is the landing page: the showcase video, features and the iOS waitlist. Sign-ups go to PostHog (EU, Impromptu project) as an `ios_waitlist_joined` event and a person with `ios_waitlist: true`, with no cookies.
- `/get?s=NAME` is the one link for bios, posts and creators. Android goes to Google Play, everything else to the App Store, each with NAME (letters, numbers, `-`, `_`; 30 at most) as the campaign: see Play Console, and App Store Connect → Analytics → Campaigns (shown once 5 people have installed). Every click is a `site_get_link` event in PostHog, with `source` and `store`.
- `/google-keep-alternative/` is a comparison page for search.

Media comes from the app repo: `assets/marketing/shots/` and the Remotion showcase in `marketing/video`.
