# OpenVoice — Final Product Requirements Document (PRD)
> **Document status:** Final v1.0
> **Product:** OpenVoice
> **Product type:** Privacy-focused, pseudonymous public-opinion social platform
> **Primary audience:** International public users
> **Implementation language:** JavaScript only — no TypeScript anywhere
> **Frontend:** Next.js latest + App Router, Tailwind CSS latest, React Hook Form, Sonner, Zustand, TanStack React Query, Lucide icons
> **Backend:** Express latest stable, Prisma stable, PostgreSQL
> **Out of scope for this phase:** Admin dashboard, moderator dashboard, private chat/DMs, calls, email/phone registration, social login, image/file uploads

# 1. Purpose of This PRD
This PRD defines the complete A-to-Z product, UX, design-system, frontend, backend, API, data, security, privacy, accessibility and delivery requirements for OpenVoice.

It is intended to be used by:

- Product owners.
- Designers.
- Frontend engineers.
- Backend engineers.
- QA engineers.
- AI coding agents.
- Reviewers and stakeholders.

Every agent connected to this project must be able to understand what to build, how to build it, what is excluded, and how success is measured without ambiguity.

# 2. Product Summary
OpenVoice is a public-opinion platform where users can:

- Register without providing a real name, email address or phone number.
- Create a persistent pseudonymous username.
- Maintain a public profile.
- Discover other public profiles.
- Follow other users or send follow requests where approval is enabled.
- Publish public text opinions.
- Browse public opinion feeds.
- Comment on public posts.
- Reply to comments.
- Agree or disagree with opinions.
- See vote counts and percentage results.
- Receive notifications.
- Search for users and public opinions.
- Share public post URLs externally.
- Manage their own profile, account, security and privacy settings.

OpenVoice is not a private messaging application. It does not include private chat, direct messages, group chat, chat inbox, voice calls, video calls, contact synchronization, email-based registration, phone-based registration or social-login authentication.

There are no normal-user role variations in this phase. All registered users have the same standard account experience. No administrator or moderator dashboard is designed in this phase.

# 3. Privacy Positioning
OpenVoice must communicate privacy responsibly.

The product does not require users to submit real-world identity information for standard registration. However, the interface must never claim or imply:

“100% anonymous.”

“Impossible to trace.”

“Nobody can identify you.”

“Completely untraceable.”

“Government-proof.”

Approved positioning language:

- Pseudonymous identity.
- Data minimization.
- Privacy-focused engineering.
- Responsible security practices.
- No mandatory real name, email or phone for standard registration.
- Public content is public and may be copied or shared outside OpenVoice.

# 4. Brand Identity and Visual Direction
## 4.1 Brand name
Use the exact spelling OpenVoice everywhere.

## 4.2 Brand personality
OpenVoice should feel:

- Independent.
- Trustworthy.
- Intelligent.
- Modern.
- International.
- Neutral.
- Accessible.
- Respectful.
- Privacy-conscious.
- Professional.

It must not look like a political-party website, government portal, news propaganda website or cryptocurrency application.

## 4.3 Logo direction
Create an original and recognizable logo concept using a simple combination of:

- A speech bubble.
- An open circular form.
- A subtle voice or conversation signal.
- Avoid complicated symbols, padlocks, shields, flags and political imagery.

Required logo variants:

- Full horizontal logo.
- Icon-only logo.
- Compact sidebar logo.
- Light-background version.
- Dark-background version.
- Favicon concept.
- Use the same logo consistently across the marketing website and authenticated application.

## 4.4 Visual concept
Use a premium editorial-social interface combining:

- The readability of a modern publishing platform.
- The familiar navigation of a social network.
- The clean component structure of a modern SaaS product.
- The simplicity of a professional discussion application.
- Do not directly copy Facebook, Instagram, Reddit or X. Create an independent visual identity.

## 4.5 Visual style rules
Use:

- Clean layouts.
- White and soft-neutral surfaces.
- Strong typography.
- Clear hierarchy.
- Consistent spacing.
- Refined borders.
- Subtle shadows.
- Professional iconography.
- Carefully designed empty states.
- Large readable content areas.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Neon colours.
- Heavy shadows.
- Oversized decorative illustrations.
- Too many cards.
- Unnecessary animations.
- Tiny text.
- Excessive rounded containers.
- Generic dashboard templates.
- Visually crowded feeds.

Use solid colours for the majority of the application. Use subtle gradients only in selected marketing sections, especially the landing-page hero. Never make gradients the dominant design language of the logged-in application.

Design light mode first. Structure the system so a dark theme can be introduced later without rebuilding components.

# 5. Design Tokens and Colour System
Use the following brand palette consistently. This section replaces the previous palette.

| Token | Colour | Usage |
| --- | --- | --- |
| Brand Primary | #111311 | Primary actions, links, active navigation |
| Brand Primary Hover | #2A2E29 | Hover and active action states |
| Brand Accent | #C8F031 | Highlights, active tab marker, “Hot” tags, notification dot |
| Brand Dark | #1A1F14 | Brand emphasis and selected dark surfaces |
| Agree | #2F6B1F | Agree actions and vote results |
| Disagree | #B3383F | Disagree actions and vote results |
| Background | #F6F7F2 | Main application background |
| Surface | #FFFFFF | Cards, navigation and panels |
| Surface Secondary | #ECEEE6 | Secondary backgrounds |
| Text Primary | #111311 | Main content and titles |
| Text Secondary | #5F655C | Supporting information |
| Border | #E2E5DA | Dividers and boundaries |
| Success | #067647 | Successful states |
| Warning | #B45309 | Warning states |
| Danger | #B42318 | Destructive actions and errors |
## 5.1 Colour usage rules
Maintain sufficient colour contrast.

Do not use Agree and Disagree colours for unrelated decorative purposes.

The voting system must be understandable without relying on colour alone. Include text labels and numerical percentages.

Use Brand Accent #C8F031 sparingly: highlights, active tab marker, “Hot” tags, notification dots. Do not use it as a large background or as the default button colour unless contrast is verified.

Use solid colours for most buttons, navigation items and surfaces.

Use only a subtle brand gradient in selected marketing artwork:

- Soft green/neutral to pale accent.
- Very low visual intensity.
- No distracting animated gradients.
- No gradient-filled buttons throughout the dashboard.

## 5.2 CSS token requirement
Create design-tokens.css containing reusable CSS variables for all tokens above, plus typography, spacing, radius, shadows and layout variables.

# 6. Typography
Use Inter or Geist as the primary typeface.

Typography should feel modern, professional and highly readable.

Suggested hierarchy:

- Marketing hero headline: 52–64px desktop.
- Marketing section heading: 32–40px.
- Application page heading: 24–30px.
- Post title: 20–24px.
- Body text: 15–16px.
- Secondary text: 13–14px.
- Metadata: 12–13px.
- Do not make normal feed content excessively small. Use consistent line heights and font weights.

# 7. Spacing, Components and Shape System
Use a consistent 4px spacing foundation.

Preferred spacing values:

- 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px

Suggested component dimensions:

- Standard button height: 40–44px.
- Large CTA button height: 48–52px.
- Input height: 44–48px.
- Navigation header: 64–68px.
- Card padding: 20–24px.
- Desktop sidebar width: 252–260px.
- Collapsed sidebar width: 72–80px.
- Main feed width: 620–720px.
- Right rail width: 280–320px.

Radius system:

- Small controls: 8px.
- Inputs and standard buttons: 10–12px.
- Cards: 14–16px.
- Larger marketing containers: 20–24px.
- Pills: fully rounded.

Use Lucide-style line icons or another consistent minimal icon library. Never mix multiple unrelated icon styles.

# 8. Responsive Layout System
## 8.1 Desktop: 1280px and above
Authenticated application uses a three-column social-platform layout:

**LEFT**

Expandable navigation sidebar.

Approximate width 256px.

Collapsible using the hamburger/menu control.

Expanded state displays icons and labels.

Collapsed state displays icons and tooltips.

**CENTER**

Main content and public opinion feed.

Approximate width 650px.

Comfortable reading width.

Clear vertical content rhythm.

**RIGHT**

Trending discussions.

Popular categories.

Suggested public profiles.

Relevant discovery content.

Approximate width 300px.

The layout must work on common 1366px, 1440px and 1920px screens. Do not stretch feed content unnecessarily on wide displays.

## 8.2 Tablet: 768px–1279px
Collapse the sidebar to an icon rail or drawer.

Prioritize main content.

Hide the right discovery panel when space is insufficient.

Keep search and account controls accessible.

## 8.3 Mobile: below 768px
Create a dedicated mobile experience:

- Single-column content.
- Compact top header.
- Bottom navigation.
- Sidebar navigation becomes a drawer.
- No permanently visible right rail.
- Composer becomes a full-screen page or bottom sheet.
- Post discussion remains readable.
- Voting buttons remain easy to tap.
- Forms fit narrow screens.
- No horizontal overflow.

Mobile bottom navigation:

- Home.
- Explore.
- Create.
- Notifications.
- Profile.
- Keep the Create button visually recognizable without making the navigation excessively crowded.

# 9. Complete Screen Inventory — 27 Screen Templates
Design all 27 screen templates below using consistent components and visual tokens.

### Group A — Public Marketing Website
Landing Page — /

About OpenVoice — /about

How It Works — /how-it-works

Privacy and Security Overview — /privacy-and-security

Community Guidelines — /community-guidelines

Terms of Service — /terms

Privacy Policy — /privacy-policy

### Group B — Public Discovery and Content
Explore — /explore

Search Results — /search

Category Feed — /categories/[slug]

Public Post Detail and Discussion — /posts/[postId]

Public User Profile — /u/[username]

### Group C — Authentication and Account Recovery
Registration — /register

Login — /login

Recovery Code Setup — /account/recovery-code

Account Recovery — /account/recover

### Group D — Authenticated OpenVoice Application
Home Feed — /home

Following Feed — /following

Notifications — /notifications

My Profile — /profile

Edit Profile — /settings/profile

Create and Edit Opinion Composer — /compose

Account Settings — /settings/account

Security and Active Sessions — /settings/security

Privacy Settings — /settings/privacy

Blocked Accounts — /settings/blocked

Delete Account — /settings/delete-account

Each screen must follow the detailed requirements from the OpenVoice master UI/UX prompt and use the design tokens in section 5.

# 10. Global Navigation and User Flows
## 10.1 Public visitor flow
Landing Page → Explore → Public Post Detail → Public Profile → Register or Login when an authenticated action is selected.

Public visitors must be allowed to browse public opinions without registering.

## 10.2 Registration flow
Landing Page → Create Account → Registration → Recovery Code Setup → Authenticated Home Feed.

## 10.3 Login flow
Landing Page → Login → Successful Authentication → Home Feed.

When a visitor attempts an action such as commenting, voting or following:

- Redirect to login or registration.
- Preserve the intended destination or action when practical.
- Return the user to the original content after successful authentication.

## 10.4 Main authenticated navigation
Home → Following → Explore → Categories → Notifications → Profile → Settings.

Create Opinion must be available from the sidebar and feed composer entry point.

Settings contains:

- Edit Profile.
- Account.
- Security.
- Privacy.
- Blocked Accounts.
- Delete Account.

# 11. Reusable Overlays and Interaction States
Design these reusable overlays and states:

- Create Opinion modal.
- Edit Opinion modal.
- Share Post modal.
- Report Post dialog.
- Report Comment dialog.
- More Options menu.
- Follow Request confirmation.
- Unfollow confirmation where necessary.
- Vote selected state.
- Vote changed state.
- Delete Post confirmation.
- Delete Account confirmation.
- Logout confirmation if needed.
- Sidebar expanded state.
- Sidebar collapsed state.
- Mobile navigation drawer.
- Notification unread state.
- Search suggestion panel.
- Form validation states.
- Success and error toast notifications.
- All overlays must use the same design tokens and component language.

# 12. Functional Requirements
## 12.1 Authentication and account
Register with username, password, confirm password and terms acceptance.

Do not require email, phone, real name, government identity or social login.

Login with username and password.

Show/hide password.

Rate-limit feedback.

After registration, show recovery-code setup.

Recovery code is displayed once and must not be shown again after leaving the screen.

User must confirm: “I have saved my recovery code.”

Account recovery uses recovery code and new password only.

No email or phone recovery process.

Logout and logout-all-sessions.

Active session list with current-session indicator and revoke actions.

Do not display IP addresses, MAC addresses or device fingerprints as unnecessary tracking features.

## 12.2 Profiles and following
Public profile shows generated avatar, username, optional display name, biography, follower count, following count, follow button/state, public posts and post sorting.

Show states: visitor, logged-in visitor, own profile, follow request pending, already following, blocked/unavailable.

Never expose internal user IDs, session identifiers or private account information.

Follow, following, request sent, request accepted, unfollow.

Follow-request approval where enabled.

Blocked accounts list with unblock action.

## 12.3 Posts and opinions
Create text-only public opinion with title, content, category and language.

Edit own post.

Delete own post with confirmation.

View public post detail.

Share public post URL.

Report post.

More-options menu: owner sees edit/delete; non-owner sees report/block/share where applicable.

No image or file upload in initial release.

Published opinions are public.

Validate title, content, category and language.

Show publishing, cancellation and success states.

## 12.4 Voting
Agree and Disagree only.

Only one option active at once.

Logged-in user can change or remove vote.

Show vote count, agree percentage, disagree percentage and visual distribution bar.

Voting must be understandable without colour alone.

Use text labels and numerical percentages.

Do not add Like/Dislike in addition to Agree/Disagree.

## 12.5 Comments and replies
Comments on public posts.

Nested replies with restrained indentation.

Reply action.

Expand/collapse replies.

Comment action menu.

Report comment.

Total comment count.

Comments visually connected to parent post.

## 12.6 Feeds and discovery
Home feed with Latest and Trending tabs.

Following feed with Latest/Trending filters where appropriate.

Explore public discovery experience accessible without registration.

Category feeds with sort controls.

Search users and public opinions.

Search tabs: Users, Opinions.

Category filters.

Empty state and no-results state.

Infinite scrolling for main feeds.

Numeric pagination for a user’s own profile posts and public profile post lists.

End-of-feed state: “You’re all caught up” or equivalent.

No load-more button required for infinite feeds; numeric pagination uses page numbers on profile post lists.

## 12.7 Notifications
Notification types:

- New follower.
- Follow request.
- Follow request accepted.
- New comment on user’s post.
- Reply to comment.
- Relevant moderation notice.
- Account security event.
- Include unread indicator, mark as read, mark all as read, empty state and grouping by date.
- Do not create a private-message inbox.

## 12.8 Settings
Edit profile: username display or controlled username-change flow, optional display name, optional biography, profile preview, save, cancel.

Account settings: username, account information, change password, recovery options, logout, logout all sessions, account deletion link.

Security: change password, active sessions, current session, revoke individual session, logout all other sessions, recovery-code status, optional MFA/passkey settings only where supported.

Privacy: public profile visibility information, follow-request settings where supported, blocked-user access, account discovery information, data/account deletion information, privacy explanation.

Blocked accounts: list, username, unblock, confirmation, empty state.

Delete account: explanation, posts/comments information, session revocation, recovery limitations, final confirmation, cancel. Use clearly styled destructive confirmation.

# 13. Technical Architecture
## 13.1 Frontend
Use:

- Next.js latest stable with App Router.
- JavaScript only — no TypeScript.
- Tailwind CSS latest.
- React Hook Form for all forms and form handling.
- Sonner for toast notifications, customized to the OpenVoice colour scheme.
- Zustand for client/UI state management.
- TanStack React Query for server state, fetching, mutations, caching, invalidation and infinite queries.
- Lucide or equivalent consistent line-icon library.

Frontend rules:

Use React Hook Form built-in features: reset, pending/submission state, validation, field arrays where needed.

Use React Query mutations for create/update/delete/vote/follow/comment.

Use React Query infinite queries for infinite-scroll feeds.

Use numeric pagination queries for profile post lists.

Use professional loading skeletons for feed, post detail, profile, notifications and settings where data loads.

Keep design tokens consistent across all components.

Use client components only where interactivity is required; use server components for static/marketing content where appropriate.

No TypeScript.

No image upload controls in initial release.

No private chat or messaging UI.

No admin/mod dashboard.

## 13.2 Backend
Use:

- Express latest stable — confirm exact stable major at implementation; do not use experimental features.
- Prisma stable version — confirm stable version at implementation; do not use experimental mode.
- PostgreSQL.
- JavaScript only — no TypeScript.

Backend rules:

- Use proper try/catch error handling.
- Return exact structured success and error responses.
- Use proper HTTP status codes.

Use backend validation for critical inputs, while relying on frontend form validation for normal user input.

Use centralized error handler.

Use request IDs for traceability where practical.

Use safe select fields; never return password hashes, recovery-code hashes, session secrets or internal sensitive fields.

Use transactions for vote changes, counter updates and multi-step writes.

Use optimized Prisma queries:

- Select only needed fields.
- Avoid N+1 queries.
- Use indexes.
- Use cursor pagination for infinite feeds.
- Use offset/page pagination for profile post lists.
- Use denormalized counters only if updated transactionally, or compute aggregates efficiently.

For partial updates, update only provided fields. Do not overwrite all fields when only one field changes.

Use API versioning or a clear /api namespace.

Use consistent response envelopes.

## 13.3 Suggested API response envelope
**Success**

```json
{
  "success": true,
  "message": "Post created successfully",
  "data": {},
  "meta": {}
}
```
**Error**

```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [],
  "requestId": "..."
}
```
## 13.4 Core API endpoints
| Area | Endpoint | Purpose |
| --- | --- | --- |
| Auth | POST /api/auth/register | Register pseudonymous account |
| Auth | POST /api/auth/login | Login |
| Auth | POST /api/auth/logout | Logout current session |
| Auth | POST /api/auth/logout-all | Logout all sessions |
| Auth | POST /api/auth/recover | Recover account with recovery code |
| Auth | GET /api/auth/me | Current session user |
| Posts | GET /api/posts | Feed with cursor pagination, sort, category filters |
| Posts | POST /api/posts | Create opinion |
| Posts | GET /api/posts/:postId | Post detail |
| Posts | PATCH /api/posts/:postId | Partial update own post |
| Posts | DELETE /api/posts/:postId | Delete own post |
| Votes | POST /api/posts/:postId/vote | Create/change/remove vote |
| Comments | GET /api/posts/:postId/comments | List comments/replies |
| Comments | POST /api/posts/:postId/comments | Create comment/reply |
| Comments | PATCH /api/comments/:commentId | Partial update own comment if supported |
| Comments | DELETE /api/comments/:commentId | Delete own comment |
| Users | GET /api/users/:username | Public profile |
| Users | GET /api/users/:username/posts | Profile posts with numeric pagination |
| Follows | POST /api/users/:username/follow | Follow or request follow |
| Follows | DELETE /api/users/:username/follow | Unfollow |
| Follows | POST /api/follow-requests/:requestId/accept | Accept follow request |
| Notifications | GET /api/notifications | List notifications |
| Notifications | PATCH /api/notifications/:id/read | Mark one read |
| Notifications | POST /api/notifications/read-all | Mark all read |
| Search | GET /api/search?q=&type= | Search users/opinions |
| Categories | GET /api/categories | List categories |
| Categories | GET /api/categories/:slug/posts | Category feed |
| Reports | POST /api/reports | Report post/comment |
| Blocks | GET /api/blocks | List blocked users |
| Blocks | POST /api/users/:username/block | Block user |
| Blocks | DELETE /api/users/:username/block | Unblock user |
| Settings | PATCH /api/settings/profile | Partial profile update |
| Settings | PATCH /api/settings/account/password | Change password |
| Settings | GET /api/settings/sessions | Active sessions |
| Settings | DELETE /api/settings/sessions/:sessionId | Revoke session |
| Settings | DELETE /api/settings/account | Delete account |
# 14. Data Model — Prisma/PostgreSQL High Level
Core models:

User: id, username, passwordHash, displayName, bio, avatarSeed/generatedAvatar, createdAt, updatedAt, followApprovalRequired, isDeleted.

Session: id, userId, sessionTokenHash, createdAt, expiresAt, revokedAt, lastSeenAt, current indicator derived per request. Do not expose IP/MAC/device fingerprint to users.

RecoveryCode: id, userId, codeHash, usedAt, createdAt. Displayed once only.

Post: id, authorId, title, content, categoryId, language, createdAt, updatedAt, deletedAt.

Category: id, name, slug, description.

Comment: id, postId, authorId, parentId, content, createdAt, updatedAt, deletedAt.

Vote: id, postId, userId, value AGREE | DISAGREE, createdAt, updatedAt. Unique constraint on (postId, userId).

Follow: id, followerId, followingId, status FOLLOWING | PENDING | BLOCKED, createdAt, updatedAt. Unique constraint on (followerId, followingId).

Notification: id, userId, type, actorId, postId, commentId, requestId, readAt, createdAt.

Block: id, blockerId, blockedId, createdAt. Unique constraint on (blockerId, blockedId).

Report: id, reporterId, targetType POST | COMMENT, targetId, reason, details, status, createdAt.

PostCounter / CommentCounter optional denormalized counters only if updated transactionally.

Recommended indexes:

- Post(createdAt), Post(categoryId, createdAt), Post(authorId, createdAt).
- Comment(postId, createdAt), Comment(parentId).
- Vote(postId), unique Vote(postId, userId).
- Follow(followerId), Follow(followingId), unique pair.
- Notification(userId, readAt, createdAt).
- Block(blockerId, blockedId).
- User(username) unique.

# 15. Pagination and Feed Behaviour
## 15.1 Infinite scrolling feeds
Use cursor-based pagination from backend:

`GET /api/posts?cursor=&limit=&sort=latest|trending&category=&authorId=`

Response includes:

- items
- nextCursor
- hasMore

Frontend uses React Query infinite query and IntersectionObserver. When no more data: show “You’re all caught up” or equivalent. Do not require a load-more button for main feeds.

## 15.2 Numeric pagination for profile posts
Use page-based pagination:

`GET /api/users/:username/posts?page=&limit=&sort=latest|trending`

Response includes:

- items
- page
- limit
- total
- totalPages
- Use numeric pagination on My Profile and public profile post lists.

# 16. Validation and Error Handling
## 16.1 Frontend
Use React Hook Form for all forms.

Use built-in pending/submission states.

Use field-level validation messages.

Use Sonner toasts for success and error feedback.

Customize Sonner to match OpenVoice colour tokens.

Show loading skeletons for asynchronous content.

Show empty, error and success states.

## 16.2 Backend
Validate critical inputs: username, password, post title/content, category, language, comment content, vote value, pagination params.

Return structured errors with proper status codes.

Use centralized error handler.

Use try/catch consistently.

Do not leak stack traces or sensitive details in production.

Return exact success messages and data.

# 17. Accessibility and UX Quality
Include:

- Keyboard-friendly navigation.
- Visible focus indicators.
- Accessible form labels.
- Proper contrast.
- Readable typography.
- Screen-reader-friendly controls.
- Clear interaction feedback.
- Touch-friendly mobile controls.
- Descriptive error messages.
- Loading and empty states.
- Do not use colour as the only method to communicate voting or status.
- Avoid unnecessary animation.

# 18. Data and Content Rules
Use carefully written sample content to demonstrate the experience.

Example post:

- Title: “Should public transport receive greater investment?”
- Category: Public Services.
- Example results: Agree 72%, Disagree 28%, Total votes 500.
- Clearly treat these as fictional demonstration values.
- Use varied pseudonymous handles. Do not use real people’s private information.

Do not fabricate:

- Real user counts.
- Actual testimonials.
- Media endorsements.
- Real security audit results.
- Government partnerships.
- Official certifications.
- Real trending statistics.
- Use neutral sample discussions covering education, technology, public services, society and environment.

# 19. Design Outputs Required
Produce:

Complete design system — DESIGN.md with brand identity, colour tokens, typography, spacing, radius, shadows, layout rules, responsive breakpoints, component rules, button variants, form styles, navigation styles, accessibility guidance, icon style and light/future dark-theme considerations.

Design tokens — design-tokens.css with reusable CSS variables.

Complete screen collection — all 27 screen templates organized into:

- 01-Marketing
- 02-Public-Discovery
- 03-Authentication
- 04-Authenticated-App
- 05-Reusable-Components

Responsive variants — desktop and mobile variants for Landing Page, Registration, Login, Explore, Home Feed, Post Detail, Public Profile, Create Opinion, Notifications and Settings. Remaining screens must also adapt responsively.

User-flow map — clear navigation and screen-transition map.

Interactive prototype — connect main user journeys so design can be tested by clicking through.

Component inventory — document all reusable components and variants.

# 20. Definition of Done
A feature is done only when:

- It follows the design tokens in section 5.
- It works on desktop, tablet and mobile.
- It uses JavaScript only.
- It uses the agreed libraries.
- It handles loading, empty, error and success states.
- It returns structured API responses.
- It does not expose sensitive fields.
- It has proper validation and error handling.
- It does not add out-of-scope features.
- It meets accessibility requirements.
- It has been tested for the main user flow.

# 21. Delivery Milestones
M0 — Project setup: Next.js App Router, Tailwind, design tokens, Express, Prisma, PostgreSQL, base API envelope, error handler.

M1 — Design system and marketing: Logo, tokens, components, landing page, about, how it works, privacy overview, guidelines, terms, privacy policy.

M2 — Authentication: Register, login, recovery code setup, recovery, sessions, logout.

M3 — Posts, feeds and voting: Create/edit/delete post, home feed, explore, category feed, post detail, voting, comments/replies, infinite scroll.

M4 — Profiles, following, search and notifications: Public profile, my profile, edit profile, follow/request, search, notifications, numeric pagination on profile posts.

M5 — Settings and safety: Account settings, security/sessions, privacy settings, blocked accounts, delete account, reports.

M6 — Hardening: Performance, indexes, query optimization, accessibility, error handling, skeletons, QA and acceptance testing.

# 22. Final Instruction to All Agents
Build one complete, consistent product called OpenVoice, not a collection of unrelated mockups or endpoints.

First establish the complete OpenVoice visual identity and design system using the section 5 palette.

Then create the marketing website and public content experience.

Then create registration, login and recovery.

Then create the authenticated social application and its full set of screens.

Finally, connect everything into a coherent interactive prototype and production-ready architecture.

Do not create an admin dashboard. Do not create private chat. Do not add unnecessary account fields. Do not use TypeScript. Do not use experimental Prisma features. Do not expose sensitive account or technical information. Keep every screen in the same design language.

End of PRD.
