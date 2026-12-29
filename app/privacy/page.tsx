import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",

  description:
    "Learn how TwoLumi handles game data, analytics, cookies, multiplayer room information, and privacy.",

  alternates: {
    canonical: "https://twolumi.com/privacy",
  },

  openGraph: {
    title: "Privacy Policy | TwoLumi",

    description:
      "Learn how TwoLumi handles game data, analytics, cookies, multiplayer room information, and privacy.",

    url: "https://twolumi.com/privacy",

    type: "website",
  },
};

export default function PrivacyPage() {
  return (
    <main className="game-page">
      <div className="container">

        {/* ==============================
            Header
        ============================== */}

        <header className="game-page-header">

          <div className="game-kicker">
            Legal
          </div>

          <h1>
            Privacy Policy
          </h1>

          <p className="game-page-description">
            This Privacy Policy explains what information
            TwoLumi may process when you use our website,
            games, quizzes, and multiplayer features.
          </p>

          <p className="game-sub">
            Last updated: December 27, 2026
          </p>

        </header>

        <div className="game-page-content">

          {/* ==============================
              1. Overview
          ============================== */}

          <section className="content-card">

            <h2>
              1. Overview
            </h2>

            <h3>Journey journal</h3>
            <p>Guest entries remain in this browser profile, visible to anyone using it, even after logout. Clearing site data removes local entries only. When signed in, saving stores your account ID, mood, note, prompt number and update time in Cloudflare D1 for cross-device access. Device entries are copied only if you import and save them. Account entries are private by default and are not end-to-end encrypted. Delete them individually in Journey.</p>
            <p>Partner links use account IDs and a one-time code restricted to the intended email. We store hashes for matching, not the raw code or invitation email. Invitations expire after 24 hours. Sharing gives the linked person read access to that entry including its mood and date. Editing, deleting, stopping sharing or unlinking ends future access. Previously viewed copies may remain with the recipient. The optional AI opener sends only the public question as context, excluding your mood and notes.</p>
            <h3>Membership preview</h3>
            <p>The demo uses a fictional email and creates no account. Supabase manages account verification. Resend delivers sign-up and login emails using your email address. A temporary verification value stays in browser storage during login, and a secure sign-in cookie lasts up to one hour. Paddle processes test checkout data. We store account IDs, test transaction references and optional partner links in Cloudflare D1. Invitation codes are stored as hashes and expire after 24 hours. A shared allowance does not share messages. No live payments are accepted.</p>
            <h3>Message Helper</h3>
            <p>Templates and on-device rewriting stay in your browser. If you select “Send to cloud AI”, your draft, chosen task and tone pass through TwoLumi to Cloudflare Workers AI for a single response. We do not save prompts or answers or send them to your partner. We use a daily browser cookie and daily keyed hashes of the cookie and IP address for limits. The cookie expires at midnight UTC and older counters are deleted on the next request. Failed generations can count. This page excludes Google Analytics and Clarity. Clear text clears the editor, not your clipboard or an already transmitted request. See <a href="https://developers.cloudflare.com/workers-ai/platform/data-usage/">Cloudflare’s data terms and exceptions</a>.</p>
            <p>
              TwoLumi provides free online games,
              questions, quizzes, and interactive
              experiences for couples.
            </p>

            <p>
              You can use most TwoLumi features without
              creating an account or providing your name,
              email address, or other profile information.
            </p>

            <p>
              We aim to collect only the information
              reasonably necessary to operate, secure,
              understand, and improve the service.
            </p>

          </section>

          {/* ==============================
              2. Information We Process
          ============================== */}

          <section className="content-card">

            <h2>
              2. Information We Process
            </h2>

            <h3>
              Multiplayer room information
            </h3>

            <p>
              When you create or join a multiplayer room,
              TwoLumi may process temporary technical and
              game information such as:
            </p>

            <ul>

              <li>
                A temporary room code
              </li>

              <li>
                Temporary participant identifiers or tokens
              </li>

              <li>
                The game being played
              </li>

              <li>
                Question or round progress
              </li>

              <li>
                Answers or choices submitted during the game
              </li>

              <li>
                Room status and timestamps
              </li>

            </ul>

            <p>
              This information is used to synchronize the
              experience between two devices and operate
              multiplayer games. Multiplayer rooms are
              designed to expire, and expired room records
              may be removed from the service.
            </p>
            <h3>Open When Letters and Couple Escape Room</h3>
            <p>Letter text is encrypted in your browser. The key travels in the link fragment. Anyone with the complete link can open the letter after unlock. We store the encrypted message, selected occasion and timing in Cloudflare D1. Access expires 30 days after unlock. Escape rooms store hashed player keys, puzzle progress and times for 24 hours. A random player key stays in your browser. Expired entries are removed when another letter or room is created.</p>
            <h3>Daily Secret Question and Our Next Hug</h3>
            <p>Daily questions and replies are stored on Cloudflare D1, accessible for 48 hours and cleared when new rounds are created after expiry. Replies are not end-to-end encrypted. A random browser key and your latest round reference are stored locally. Anyone with an unclaimed invitation can submit the second answer and see both replies. Share privately. Clearing site data removes your access. Countdown dates are saved locally and included in links you choose to share.
            </p>

            <h3>
              Analytics information
            </h3>

            <p>
              With your permission, TwoLumi uses Google Analytics and Microsoft Clarity to understand
              how visitors use the website and which games
              and features are useful. Clarity can record interactions such as clicks and scrolling on selected public pages with text masking. We exclude private rooms and letters. Use Analytics settings at the bottom of the home page to change your choice.
            </p>

            <p>
              Analytics information may include information
              such as:
            </p>

            <ul>

              <li>
                Pages viewed
              </li>

              <li>
                Game or feature interactions
              </li>

              <li>
                Approximate device and browser information
              </li>

              <li>
                General geographic information
              </li>

              <li>
                Referral source
              </li>

              <li>
                Session and usage information
              </li>

            </ul>

            <p>
              We use analytics primarily in aggregated form
              to understand performance and improve the
              TwoLumi experience.
            </p>

            <h3>
              Technical information
            </h3>

            <p>
              Our hosting, infrastructure, security, and
              analytics providers may automatically process
              technical information required to deliver the
              website, such as IP address, browser type,
              request information, timestamps, and error or
              security logs.
            </p>

          </section>

                      <section>

              <h2>
                Feedback and Comments
              </h2>

              <p>
                If you voluntarily submit feedback
                after using a TwoLumi game, we may
                store the rating you select, the
                feedback categories you choose,
                an optional written comment, the
                game or page associated with the
                feedback, whether you allow the
                feedback to be featured publicly,
                and the time the feedback was
                submitted.
              </p>

              <p>
                Written feedback is used to improve
                TwoLumi, identify problems, understand
                what couples would like us to build
                next, and evaluate existing games
                and features. Please do not include
                sensitive information or personally
                identifying information in feedback.
              </p>

              <p>
                Feedback comments are stored in our
                database and are not sent to Google
                Analytics. We may send non-text
                analytics information such as the
                game name, rating, or selected
                feedback category to help us
                understand general usage patterns.
              </p>

              <p>
                Feedback is private by default.
                If you specifically select the
                option allowing TwoLumi to feature
                your feedback, we may display an
                excerpt anonymously after review.
                We will not publicly display feedback
                that has not been approved for
                public use.
              </p>

            </section>

          {/* ==============================
              3. How We Use Information
          ============================== */}

          <section className="content-card">

            <h2>
              3. How We Use Information
            </h2>

            <p>
              We may use information processed through
              TwoLumi to:
            </p>

            <ul>

              <li>
                Provide and operate games and website features
              </li>

              <li>
                Create, join, and synchronize multiplayer rooms
              </li>

              <li>
                Display game results and answer reveals
              </li>

              <li>
                Understand how visitors use TwoLumi
              </li>

              <li>
                Improve games, questions, quizzes, and usability
              </li>

              <li>
                Diagnose technical problems
              </li>

              <li>
                Protect the website from abuse, fraud, or
                security threats
              </li>

              <li>
                Comply with applicable legal obligations
              </li>

            </ul>

          </section>

          {/* ==============================
              4. Cookies
          ============================== */}

          <section className="content-card">

            <h2>
              4. Cookies and Similar Technologies
            </h2>

            <p>
              Third-party analytics services such as Google
              Analytics may use cookies or similar
              technologies to measure website usage and
              understand visitor activity.
            </p>

            <p>
              Your browser may allow you to block or delete
              cookies. Doing so may affect analytics or some
              website functionality.
            </p>

          </section>

          {/* ==============================
              5. Third Party Services
          ============================== */}

          <section className="content-card">

            <h2>
              5. Third-Party Service Providers
            </h2>

            <p>
              TwoLumi relies on third-party providers to
              operate parts of the service. These may
              include:
            </p>

            <ul>

              <li>
                Google Analytics and Microsoft Clarity for website analytics
              </li>

              <li>
                Supabase for multiplayer room infrastructure
                and game data
              </li>

              <li>
                Hosting and infrastructure providers used to
                deliver the TwoLumi website
              </li>

            </ul>

            <p>
              These providers may process information
              according to their own privacy policies and
              terms when providing services to TwoLumi.
            </p>

          </section>

          {/* ==============================
              6. Sharing
          ============================== */}

          <section className="content-card">

            <h2>
              6. How Information May Be Shared
            </h2>

            <p>
              TwoLumi does not sell your personal
              information.
            </p>

            <p>
              Information may be shared with service
              providers when necessary to host, operate,
              analyze, secure, or maintain the website.
            </p>

            <p>
              We may also disclose information when required
              by law, legal process, or when reasonably
              necessary to protect the rights, security, or
              integrity of TwoLumi, our users, or others.
            </p>

          </section>

          {/* ==============================
              7. Data Retention
          ============================== */}

          <section className="content-card">

            <h2>
              7. Data Retention
            </h2>

            <p>
              Multiplayer room information is intended to be
              temporary and rooms are designed to expire.
              Expired data may be periodically removed.
            </p>

            <p>
              Analytics and technical information may be
              retained according to our analytics,
              infrastructure, and hosting providers&apos;
              retention settings and policies.
            </p>

            <p>
              We may retain information for longer when
              reasonably necessary for security, legal, or
              operational purposes.
            </p>

          </section>

          <section className="content-card">
          <h2>Real-Time Room Chat</h2>

          <p>
            When both participants are in a private room,
            TwoLumi may transmit text messages in real time
            using a realtime infrastructure provider.
            TwoLumi does not store room chat messages in its
            application database or provide chat history.
          </p>

          <p>
            Messages are intended for the active session and
            disappear from the TwoLumi interface when the page
            is refreshed or the room is left. Limited technical
            metadata may be processed by service providers to
            deliver and secure the realtime service.
          </p>
        </section>

          {/* ==============================
              8. International Processing
          ============================== */}

          <section className="content-card">

            <h2>
              8. International Data Processing
            </h2>

            <p>
              TwoLumi is available online and may use
              service providers located in different
              countries.
            </p>

            <p>
              As a result, information may be processed or
              stored outside the country where you live,
              subject to applicable laws and the safeguards
              used by our service providers.
            </p>

          </section>

          {/* ==============================
              9. Rights
          ============================== */}

          <section className="content-card">

            <h2>
              9. Your Privacy Rights
            </h2>

            <p>
              Depending on where you live, applicable law
              may give you rights relating to personal
              information, including rights to request
              access, correction, deletion, restriction, or
              information about how certain data is used.
            </p>

            <p>
              Because TwoLumi currently does not require
              user accounts, we may not always be able to
              associate anonymous game or analytics data
              with a specific individual.
            </p>

          </section>

          {/* ==============================
              10. Children
          ============================== */}

          <section className="content-card">

            <h2>
              10. Children&apos;s Privacy
            </h2>

            <p>
              TwoLumi is not directed to children under the
              age of 13.
            </p>

            <p>
              If you believe that a child has provided
              personal information to TwoLumi in a way that
              requires removal under applicable law, please
              contact us so the matter can be reviewed.
            </p>

          </section>

          {/* ==============================
              11. Security
          ============================== */}

          <section className="content-card">

            <h2>
              11. Security
            </h2>

            <p>
              We use reasonable technical and organizational
              measures intended to protect the service and
              information processed through it.
            </p>

            <p>
              However, no website, network, or storage
              system can guarantee absolute security.
            </p>

          </section>

          {/* ==============================
              12. Changes
          ============================== */}

          <section className="content-card">

            <h2>
              12. Changes to This Privacy Policy
            </h2>

            <p>
              We may update this Privacy Policy when
              TwoLumi changes, when new features or
              providers are introduced, or when legal
              requirements change.
            </p>

            <p>
              The date at the top of this page will be
              updated when material changes are published.
            </p>

          </section>

          <section className="content-card">

            <h2>
              13. Contact Us
            </h2>

            <p>
              If you have questions about this Privacy Policy,
              privacy requests, or how TwoLumi handles information,
              you can contact us at:
            </p>

            <p>
              <a href="mailto:privacy@twolumi.com">
                privacy@twolumi.com
              </a>
            </p>

          </section>

        </div>

      </div>
    </main>
  );
}