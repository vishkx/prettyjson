# PrettyJSON

<p align="center">
  <img src="./public/favicon.svg" alt="PrettyJSON Logo" height="80" />
</p>

<h3 align="center">Free Online JSON Formatter & Validator</h3>

<p align="center">
  Format, validate, and beautify your JSON with real-time syntax highlighting and professional features.
</p>

<p align="center">
  <a href="https://nextjs.org">
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white" />
  </a>
  <a href="https://react.dev">
    <img alt="React" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  </a>
  <a href="https://tailwindcss.com">
    <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8" />
  </a>
  <a href="https://ui.shadcn.com">
    <img alt="shadcn/ui" src="https://img.shields.io/badge/shadcn/ui-Components-020817?style=for-the-badge" />
  </a>
</p>

<p align="center">
  <a href="https://prettyjson.vishkx.com">
    <img alt="Live Demo" src="https://img.shields.io/badge/Live-Demo-success?style=flat-square" />
  </a>
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" />
</p>

---

## 🚀 Live Demo

Try it now at **[prettyjson.vishkx.com](https://prettyjson.vishkx.com)**

---

## Preview

<p align="center">
  <img src="./docs/formatter.png" alt="PrettyJSON Preview" />
</p>

---

<details><summary>Explore a JSON graph</summary>

![Graph explorer](./docs/graph.png)

</details>

## ✨ Features

### Core Features

- **Real-time Formatting** — Automatically formats and validates JSON as you type
- **Syntax Highlighting** — Beautiful code highlighting powered by Monaco Editor
- **Pretty Print & Minify** — Toggle between beautified and minified JSON output
- **JSON5 Support** — Detect JSON5 input and export JSON5-compatible files
- **Customizable Indentation** — Configure indent size (2, 4, or custom spaces)
- **Error Detection** — Instant validation with clear error messages

### Editor Features

- **Monaco Editor** — VS Code's powerful editor with IntelliSense and auto-completion
- **Resizable Panels** — Drag to resize editor and output panes on desktop
- **Dark/Light Mode** — System-aware theme with animated toggle
- **Word Wrap Toggle** — Enable/disable word wrapping in the editor
- **Fullscreen Mode** — Expand the editor to fullscreen for focused editing
- **Skeleton Loaders** — Professional loading states for smooth UX

### Input Options

- **File Upload** — Import JSON files directly via file picker
- **Drag & Drop** — Drop JSON files onto the editor
- **Paste Example** — Load sample JSON to explore features
- **Clear Input** — One-click clear button

### Output Options

- **Interactive Tree View** — Collapsible/expandable JSON tree with search
- **Copy to Clipboard** — Quickly copy formatted output
- **Download** — Export as `.json` or `.json5` files with custom filename
- **Share Links** — Generate shareable URLs with expiring links (1 hour, 1 day, 1 week)
- **Customizable Display** — Toggle data types, object sizes, font size, and more

### Progressive Web App (PWA)

- **Installable** — Add to home screen on mobile or desktop
- **Offline Support** — Works without an internet connection
- **Responsive Design** — Optimized for mobile, tablet, and desktop

---

## Local checks and editor tools

Use Bun 1.5.0 with `bun install --frozen-lockfile`, then `bun run check`, `bun audit --prod` and `bun run build`.

Use `bun run format` to apply Bun formatting. The check script runs Bun lint, Bun type checking, TypeScript and tests. Start a production build with `bun run start` to try offline mode. After the first online visit finishes installing the service worker, the formatter, privacy and diff pages can reload offline. Only static assets and page shells are cached. Sharing and URL imports need connectivity.

Use Alt+N to open a tab, Alt+W to close it and Alt+1 through Alt+9 to switch tabs (Option on macOS). Drop a JSON or TXT file on the editor to import it. Inputs of 500,000 characters or more use a plain text editor. Output switches to plain text at 100,000 characters and shows up to that many characters. Copy and download still use the full result.

Repair, Flatten, Unflatten and JSONPath open results in a new in-memory tab. Tabs disappear on reload. Flatten uses bracket paths such as `$["users"][0]["id"]`. Use Schema to validate against a self-contained draft-07 schema. Tool jobs time out after five seconds.

History is off by default. Enabling it stores up to five valid inputs (up to 200,000 characters each) in this browser, excluding shared-link pages. Disable it to clear saved entries. Avoid enabling it for sensitive data.

Share creation accepts a maximum 1 MiB request and allows 20 requests per minute per client per server instance. Local clients share a bucket. Configure CRON_SECRET for scheduled cleanup. Public deletion is disabled. Expired records are excluded from reads even before cleanup runs.

### Commands, precision and privacy

Ctrl+K (Command+K on Mac) opens the tool palette. Search returns matching leaf paths and values. Generate schema infers a draft-07 schema from a sample. Graph lets you browse arrays and objects up to one million input characters. XML uses typed elements and escaped field names. TOML requires a compatible object. JavaScript downloads an ES module.

Pretty printing, minification and JSON downloads retain original number tokens, including large identifiers, exponents and trailing zeros. The tree switches to text when a native conversion would alter a number. Converters that require native numbers report an error in that case.

Restore tabs is an opt-in browser session snapshot limited to two million characters in total. Turning it off deletes the snapshot. Shared links skip automatic storage. Decode JWT reads the header and payload locally without checking the signature. Recognized raw JWTs and marked decoder output are excluded from automatic saves. Edited documents and embedded credentials may still be saved. Leave both storage options off for sensitive documents.

Run `bun run test:browser` after a production build with Chrome installed. The suite checks keyboard commands, precision, graph navigation, search, restoration, token privacy and theme accessibility. CI uses Playwright Chromium.

### Input detection and offline use

Invalid input shows the first error location. JSON5, YAML and JWT hints suggest tools without changing your input. Choose Import YAML to create a JSON tab. In supporting browsers, use Install PrettyJSON in the footer when installation is offered. See [Privacy](https://prettyjson.vishkx.com/privacy) for storage and sharing details.

### Analytics

The production root layout uses Vercel Analytics and one Cloudflare Web Analytics beacon with SPA tracking. Set CLOUDFLARE_WEB_ANALYTICS_TOKEN only in Vercel production using the public site token for prettyjson.vishkx.com. Leave automatic injection off to avoid duplicate views. Shared links, previews and local development skip both scripts.

## 📋 Roadmap / TODO

### Quick Wins

- [x] **Sort Keys** — Alphabetically sort object keys for consistency
- [x] **Escape/Unescape Strings** — Handle escaped JSON strings
- [x] **Keyboard Shortcuts Help** — In-app modal showing all shortcuts (`?` key)
- [ ] **Sync Editor and Output Pane Themes** — Ensure both panes follow the selected global theme
- [ ] **Responsive Dialogs** — Improve UX by using popovers on desktop and drawers on mobile

### Medium Priority

- [x] **Fetch from URL** — Import JSON directly from an API endpoint
- [x] **JSON Repair** — Auto-fix common errors (trailing commas, unquoted keys, single quotes)
- [x] **Recent History** — Store and access last 5 JSONs in localStorage
- [x] **Flatten/Unflatten** — Convert nested objects to flat key-value pairs

### Larger Features

- [x] **JSON Diff/Compare** — Side-by-side comparison of two JSON objects
- [x] **JSON Path Query** — Filter JSON with JSONPath (script expressions disabled)
- [x] **Convert to Other Formats** — Export to YAML, CSV, TypeScript types
- [x] **JSON Schema Validation** — Validate JSON against a schema
- [x] **JWT Decoder** — Decode and display JWT tokens
- [x] **Multiple Tabs** — Work with multiple JSON files simultaneously

### UX Improvements

- [x] **Onboarding Tour** — Guide new users through features
- [x] **Mobile Experience** — Improve touch interactions and layout

---

## 🛠️ Tech Stack

| Category             | Technology                                                                       |
| -------------------- | -------------------------------------------------------------------------------- |
| **Framework**        | [Next.js 16](https://nextjs.org) (App Router, Server Components)                 |
| **Language**         | TypeScript                                                                       |
| **Styling**          | [Tailwind CSS 4](https://tailwindcss.com)                                        |
| **UI Library**       | [shadcn/ui](https://ui.shadcn.com)                                               |
| **Code Editor**      | [Monaco Editor](https://microsoft.github.io/monaco-editor/)                      |
| **JSON Tree View**   | [@uiw/react-json-view](https://github.com/uiwjs/react-json-view)                 |
| **State Management** | [Zustand](https://zustand-demo.pmnd.rs/)                                         |
| **URL State**        | [nuqs](https://nuqs.47ng.com/)                                                   |
| **Database**         | [Neon PostgreSQL](https://neon.tech/) + [Drizzle ORM](https://orm.drizzle.team/) |
| **Hosting**          | [Vercel](https://vercel.com)                                                     |

---

## 🏗️ Architecture

This project follows a **server-first component architecture**:

- **Server Components** (default) — Layouts, pages, headers, footers, and static content
- **Client Components** — Only where interactivity is required (editor, tree view, dialogs)

This maximizes performance by:

- Reducing JavaScript bundle size
- Enabling streaming SSR
- Improving initial page load times

---

## 📦 Getting Started

### Prerequisites

- Node.js 24 and [Bun](https://bun.sh) 1.5.0
- A Neon PostgreSQL database (for share functionality)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/vishkx/prettyjson.git
cd prettyjson
```

2. **Install dependencies**

```bash
bun install --frozen-lockfile
```

3. **Set up environment variables**

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

For sharing and scheduled cleanup, configure the following variables. Local formatting works without them.

```env
# NeonDB Database Configuration
DATABASE_URL=postgresql://username:password@host.neon.tech/database?sslmode=require

# Cron secret required for scheduled cleanup
CRON_SECRET=your-random-secret-here
```

4. **Set up the database**

```bash
bun run db:push
```

5. **Run the development server**

```bash
bun run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

| Script        | Description                     |
| ------------- | ------------------------------- |
| `dev`         | Start development server        |
| `build`       | Create production build         |
| `start`       | Start production server         |
| `lint`        | Run Bun lint                      |
| `db:generate` | Generate Drizzle migrations     |
| `db:migrate`  | Run database migrations         |
| `db:push`     | Push schema changes to database |
| `db:studio`   | Open Drizzle Studio             |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (app)/                    # Main application routes
│   │   ├── (components)/         # Page-specific components
│   │   │   ├── editor-pane.tsx   # Monaco editor (client)
│   │   │   ├── output-pane.tsx   # JSON tree view (client)
│   │   │   ├── json-formatter.tsx # Main formatter logic (client)
│   │   │   ├── page-header.tsx   # Static header (server)
│   │   │   └── shared-json-loader.tsx # URL share loader (client)
│   │   ├── layout.tsx            # App layout (server)
│   │   ├── loading.tsx           # Loading skeleton (server)
│   │   └── page.tsx              # Main page (server)
│   ├── api/
│   │   ├── cron/                 # Scheduled cleanup jobs
│   │   └── share/                # Share link API endpoints
│   ├── layout.tsx                # Root layout with providers
│   ├── manifest.ts               # PWA manifest
│   ├── robots.ts                 # SEO robots.txt
│   └── sitemap.ts                # SEO sitemap
├── components/
│   ├── custom/                   # Custom components
│   │   ├── skeletons.tsx         # Skeleton loaders (server)
│   │   ├── animated-theme-toggler.tsx
│   │   ├── theme-color-toggle.tsx
│   │   └── ...
│   ├── dialogs/                  # Dialog components (share, download)
│   ├── layout/                   # Header & footer (server)
│   ├── seo/                      # SEO components
│   └── ui/                       # shadcn/ui components
├── db/
│   ├── index.ts                  # Database connection
│   └── schema.ts                 # Drizzle schema definitions
├── hooks/                        # Custom React hooks
├── lib/
│   ├── config.ts                 # Site configuration & SEO
│   ├── monaco.ts                 # Monaco editor setup
│   └── utils.ts                  # Utility functions
├── services/                     # API service functions
├── stores/                       # Zustand state stores
│   ├── settings-store.ts         # User preferences
│   └── share-store.ts            # Share functionality state
└── context/                      # React context providers
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut           | Action      |
| ------------------ | ----------- |
| `Ctrl/Cmd + Enter` | Format JSON |
| `Ctrl/Cmd + M`     | Minify JSON |

---

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the repository in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

This is a standard Next.js application and can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- Docker / self-hosted

For platform-specific instructions, see the [Next.js deployment docs](https://nextjs.org/docs/app/building-your-application/deploying).

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 👤 Author

Created and maintained by [vishkx](https://github.com/vishkx).

---

## 🙏 Acknowledgments

- [Monaco Editor](https://microsoft.github.io/monaco-editor/) for the powerful code editor
- [@uiw/react-json-view](https://github.com/uiwjs/react-json-view) for the interactive JSON tree view
- [shadcn/ui](https://ui.shadcn.com) for beautiful UI components
- [Neon](https://neon.tech) for serverless PostgreSQL
- [Vercel](https://vercel.com) for hosting

---

<p align="center">
  Made with ❤️ for the developer community
</p>
