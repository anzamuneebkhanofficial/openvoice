# OpenVoice — User-Flow Map & Component Inventory

## 1. Global Navigation & User Journeys

### A. Public Visitor Flow
1. **Landing Page** (`/`) → Explore Opinions CTA → **Explore** (`/explore`)
2. **Explore** (`/explore`) → Category filter → **Category Feed** (`/categories/[slug]`)
3. **Explore / Search** (`/search`) → Click opinion card → **Public Post Detail** (`/posts/[postId]`)
4. **Public Post Detail** (`/posts/[postId]`) → Click author handle → **Public User Profile** (`/u/[username]`)
5. **Protected Action Gate**: Clicking *Agree*, *Disagree*, *Reply*, *Comment*, or *Follow* while signed out prompts **Login** (`/login`) or **Registration** (`/register`) and returns the user to the original discussion after authentication.

### B. Pseudonymous Registration & Recovery Flow
1. **Landing Page** (`/`) → *Create Account* → **Registration** (`/register`)
   - Required: Pseudonymous username, Password, Confirm Password, Terms acceptance.
   - Excluded: No real name, email, phone, or third-party social login.
2. **Registration** → *Create Pseudonymous Account* → **Recovery Code Setup** (`/account/recovery-code`)
   - Displays one-time generated recovery code (`OV-XXXX-XXXX-XXXX`), Copy & Download options, and mandatory confirmation checkbox: *"I have saved my recovery code."*
3. **Recovery Code Setup** → *Continue to OpenVoice* → **Home Feed** (`/home`)
4. **Account Recovery** (`/login` → *Forgot password? Use recovery code* → `/account/recover`):
   - Recovery code + New password + Confirm password → Password reset → **Login** (`/login`).

### C. Authenticated Application Flow
Global 3-column desktop shell (`256px` collapsible sidebar / `650px` feed / `300px` discovery rail), tablet icon rail (`76px`), and mobile 5-tab bottom navigation (`Home`, `Explore`, `Create`, `Notifications`, `Profile`):
- **Home Feed** (`/home`) ↔ **Following Feed** (`/following`) ↔ **Explore** (`/explore`) ↔ **Categories** (`/categories/[slug]`)
- **Create Opinion** (`/compose`) — Modal on desktop, full-screen composer on mobile → Publishes directly to **Public Post Detail** (`/posts/[postId]`)
- **Notifications** (`/notifications`) — Unread badge dot (`#C8F031`), date grouping, mark as read / mark all as read
- **My Profile** (`/profile`) → **Edit Profile** (`/settings/profile`)
- **Settings Hub**:
  - **Account Settings** (`/settings/account`)
  - **Security & Active Sessions** (`/settings/security`)
  - **Privacy Settings** (`/settings/privacy`)
  - **Blocked Accounts** (`/settings/blocked`)
  - **Delete Account** (`/settings/delete-account`)

---

## 2. Screen Inventory (All 27 Templates)

| Group | # | Screen | Route | File |
| :--- | :--- | :--- | :--- | :--- |
| **01-Marketing** | 01 | Landing Page | `/` | `screens/01-landing-page/LandingPage.html` |
| **01-Marketing** | 02 | About OpenVoice | `/about` | `screens/02-about/AboutOpenVoice.html` |
| **01-Marketing** | 03 | How It Works | `/how-it-works` | `screens/03-how-it-works/HowItWorks.html` |
| **01-Marketing** | 04 | Privacy & Security Overview | `/privacy-and-security` | `screens/04-privacy-security/PrivacyAndSecurity.html` |
| **01-Marketing** | 05 | Community Guidelines | `/community-guidelines` | `screens/05-community-guidelines/CommunityGuidelines.html` |
| **01-Marketing** | 06 | Terms of Service | `/terms` | `screens/06-terms/TermsOfService.html` |
| **01-Marketing** | 07 | Privacy Policy | `/privacy-policy` | `screens/07-privacy-policy/PrivacyPolicy.html` |
| **02-Public-Discovery** | 08 | Explore | `/explore` | `screens/08-explore/Explore.html` |
| **02-Public-Discovery** | 09 | Search Results | `/search` | `screens/09-search/SearchResults.html` |
| **02-Public-Discovery** | 10 | Category Feed | `/categories/[slug]` | `screens/10-category-feed/CategoryFeed.html` |
| **02-Public-Discovery** | 11 | Public Post Detail & Discussion | `/posts/[postId]` | `screens/11-post-detail/PostDetail.html` |
| **02-Public-Discovery** | 12 | Public User Profile | `/u/[username]` | `screens/12-public-profile/PublicProfile.html` |
| **03-Authentication** | 13 | Registration | `/register` | `screens/13-register/Registration.html` |
| **03-Authentication** | 14 | Login | `/login` | `screens/14-login/Login.html` |
| **03-Authentication** | 15 | Recovery Code Setup | `/account/recovery-code` | `screens/15-recovery-code/RecoveryCodeSetup.html` |
| **03-Authentication** | 16 | Account Recovery | `/account/recover` | `screens/16-account-recovery/AccountRecovery.html` |
| **04-Authenticated-App** | 17 | Home Feed | `/home` | `screens/17-home-feed/HomeFeed.html` |
| **04-Authenticated-App** | 18 | Following Feed | `/following` | `screens/18-following-feed/FollowingFeed.html` |
| **04-Authenticated-App** | 19 | Notifications | `/notifications` | `screens/19-notifications/Notifications.html` |
| **04-Authenticated-App** | 20 | My Profile | `/profile` | `screens/20-my-profile/MyProfile.html` |
| **04-Authenticated-App** | 21 | Edit Profile | `/settings/profile` | `screens/21-edit-profile/EditProfile.html` |
| **04-Authenticated-App** | 22 | Create & Edit Opinion Composer | `/compose` | `screens/22-compose/CreateOpinion.html` |
| **04-Authenticated-App** | 23 | Account Settings | `/settings/account` | `screens/23-account-settings/AccountSettings.html` |
| **04-Authenticated-App** | 24 | Security & Active Sessions | `/settings/security` | `screens/24-security-sessions/SecuritySessions.html` |
| **04-Authenticated-App** | 25 | Privacy Settings | `/settings/privacy` | `screens/25-privacy-settings/PrivacySettings.html` |
| **04-Authenticated-App** | 26 | Blocked Accounts | `/settings/blocked` | `screens/26-blocked-accounts/BlockedAccounts.html` |
| **04-Authenticated-App** | 27 | Delete Account | `/settings/delete-account` | `screens/27-delete-account/DeleteAccount.html` |

---

## 3. Reusable Component Inventory

- **Brand:** Full Horizontal Logo (Light/Dark), Icon-Only Mark, Compact Sidebar Mark, Favicon (`html/BrandIdentity.html`)
- **Navigation:** Marketing Navbar (`64px`), Collapsible Desktop Sidebar (`256px` / `76px` with tooltips), Tablet Icon Rail, Mobile Bottom Navigation (5 tabs), Mobile Slide-Out Drawer, Settings Sub-Navigation
- **Content:** Opinion Post Card, Featured Opinion Card, Generated Pseudonymous Avatar (`components/avatar.html`), User Profile Header, Category Badge (`components/badge.html`), Timestamp Metadata, Threaded Comment & Nested Reply, Feed Tabs (`components/tabs.html`), Search Input (`components/input-field.html`)
- **Voting:** Agree Button (`#2F6B1F`), Disagree Button (`#B3383F`), Visual Vote Distribution Bar, Tabular Percentages & Total Votes (`components/button.html`, `components/card.html`)
- **Overlays & Feedback:** Create/Edit Opinion Modal, Share Post Modal, Report Post/Comment Dialog, Delete Post/Account Confirmation (`components/modal.html`), More Options Menu, Toast Notifications, Empty & Loading States
