// Shared by the live page and the crawlable HTML generated at build time.
export const privacyPolicy = {
  path: '/privacy/',
  title: 'Privacy Policy',
  updated: '2026-12-26',
  updatedLabel: '26 December 2026',
  summary: 'How Tamil Chord Atlas handles account information, song requests, cookies, advertising, analytics, and your privacy choices.',
  intro: 'This policy explains how Tamil Chord Atlas handles information when you browse tamilchordatlas.in, sign in, contribute a chord sheet, or request a song.',
  sections: [
    {
      id: 'information', title: 'Information you provide',
      paragraphs: [
        'You can browse public chord sheets without an account. If you sign in, Google Firebase Authentication processes your email address, password, account identifier, and sign-in information to authenticate you and maintain your session.',
        'When you save a song draft, we store it in Google Firebase under your account so you can continue it on another device. Saved drafts are kept private. When you submit or edit a song, we store the sheet, song details, submission time, and the account identifier associated with the contribution. Published song sheets and their details are public and may appear in search engines. Avoid including personal information in a sheet or footnote.',
        'Song requests include the song title, optional film or album, optional email address, and submission time. We use these details to review requests and, if you provide an email address, to contact you about your request. Request email addresses are available to the site administrator and are not published in the catalog.',
      ],
    },
    {
      id: 'security', title: 'Hosting and abuse prevention',
      paragraphs: [
        'Google Firebase hosts the site and stores account and song data. Cloudflare hosts the song-request service and its database. These providers receive technical information such as IP addresses and browser information when your browser connects to their services, and may process operational and security logs.',
        'The request form uses Cloudflare Turnstile to distinguish people from bots. Turnstile processes technical signals, including IP address and browser or device information. The request service also stores an identifier derived from your IP address and a verification-token fingerprint to limit spam and repeated submissions.',
      ],
      links: [
        { label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy' },
        { label: 'Cloudflare Privacy Policy', href: 'https://www.cloudflare.com/privacypolicy/' },
        { label: 'Cloudflare Turnstile Privacy Addendum', href: 'https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/' },
      ],
    },
    {
      id: 'storage', title: 'Cookies and storage on your device',
      paragraphs: [
        'The site and its providers use cookies and similar technologies, including browser local storage, IndexedDB, and service-worker caches. These support sign-in, remember your theme, and save the app, catalog, and recently viewed public chord sheets for offline reading. Drafts from earlier versions may still be stored in your browser until you save them to your account, submit them, or clear the site’s data.',
        'Google Analytics and advertising services may also use cookies or other identifiers for measurement and advertising. You can manage or clear cookies and site data in your browser. Clearing site data may sign you out and remove preferences and offline copies; blocking storage may affect some features.',
      ],
    },
    {
      id: 'analytics', title: 'Google Analytics',
      paragraphs: [
        'We use Google Analytics through Firebase to understand how visitors use the site and to improve it. Analytics may collect page views and interactions, referring pages, approximate location, browser and device information, and cookie or similar identifiers.',
        'Google processes this information under its own policies. You can use browser privacy controls or Google’s Analytics opt-out browser add-on to limit Analytics collection.',
      ],
      links: [
        { label: 'How Google uses information from sites and apps', href: 'https://policies.google.com/technologies/partner-sites' },
        { label: 'Google Analytics opt-out browser add-on', href: 'https://tools.google.com/dlpage/gaoptout' },
      ],
    },
    {
      id: 'advertising', title: 'Google AdSense and advertising choices',
      paragraphs: [
        'The site is applying to Google AdSense and does not currently load the AdSense advertising script. If advertising is enabled in the future, the following advertising practices may apply. Third-party vendors, including Google, use cookies to serve ads based on your previous visits to this site or other websites. Google’s advertising cookies allow Google and its partners to show ads based on those visits. Other advertising vendors and networks may also place or read cookies, use web beacons, and process IP addresses or other identifiers to deliver and measure advertising and prevent fraud.',
        'You can manage or opt out of personalized advertising in Google’s My Ad Center. You can also visit AboutAds to opt out of personalized advertising from participating third-party vendors. Opting out of personalization does not necessarily stop advertisements or all advertising-related storage.',
        'Where a privacy or consent message is displayed, use its options to make your choices about cookies and data use. Your available choices and the ads shown may depend on your location, consent decisions, browser settings, and the advertising providers involved.',
      ],
      links: [
        { label: 'Google My Ad Center', href: 'https://myadcenter.google.com/' },
        { label: 'AboutAds advertising choices', href: 'https://www.aboutads.info/choices/' },
        { label: 'Google advertising technologies', href: 'https://policies.google.com/technologies/ads' },
        { label: 'Google advertising partners and providers', href: 'https://support.google.com/adsense/answer/9012903' },
      ],
    },
    {
      id: 'providers', title: 'Other providers and international processing',
      paragraphs: [
        'The site loads fonts from Google Fonts, which receives technical request information such as your IP address and browser headers. Links to other websites are governed by those websites’ privacy policies.',
        'Information is shared with the service providers described in this policy to operate, secure, measure, and support the site and its advertising. These providers may process information in countries other than your own. We may also disclose information when required by law or to address abuse and protect the site and its users.',
      ],
      links: [
        { label: 'Google Fonts privacy information', href: 'https://developers.google.com/fonts/faq/privacy' },
      ],
    },
    {
      id: 'retention', title: 'Retention and your choices',
      paragraphs: [
        'Account, contribution, and song-request records are retained to provide the service, manage contributions, respond to requests, and prevent abuse. These records do not have an automatic expiry. Provider logs and backups follow the providers’ retention practices and configured settings.',
        'Signed-in contributors can edit or delete their own songs through My songs. To request access, correction, or deletion of account or request information, or to raise a privacy concern, contact us using the address below. We may need to verify that a request relates to you. Information may need to be retained for legal or security reasons; search engines, other visitors, and backups may retain copies after public content is removed.',
        'Depending on where you live, applicable privacy law may give you additional rights over your information, including rights to object to processing or complain to a privacy regulator. You can contact us to discuss a request. A parent or guardian may also contact us about personal information a child has submitted.',
      ],
    },
    {
      id: 'contact', title: 'Contact and policy updates',
      paragraphs: [
        'For privacy questions or requests, email the Tamil Chord Atlas site operator at me@karthickshiva.dev. Please describe your request and include only the information needed to identify the relevant account or submission; do not send your password.',
        'We may update this policy when the site or its services change. The date at the top of this page identifies the latest update.',
      ],
      links: [
        { label: 'Email me@karthickshiva.dev', href: 'mailto:me@karthickshiva.dev' },
      ],
    },
  ],
}
