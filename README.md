# Emerald Stream — Spotify-Style Music & Podcast Streaming App (Next.js + TypeScript)

Mobile-first, responsive Spotify-inspired music, podcast, lossless audio, and social streaming application designed with a deep charcoal/black theme (`#121212`) and bright emerald green (`#1DB954`) accents.

## Project Structure

```text
src/
├── app/
│   ├── globals.css           # Dark-emerald tokens, 6-screen styles, responsive desktop & showcase layouts
│   ├── layout.tsx            # Root HTML/Metadata
│   └── page.tsx              # Entry mounting PlayerProvider + SpotifyAppShell
├── contracts/
│   └── api.ts                # Backend interfaces: IAudioStreamingGateway, IRealtimeSocketClient, IAiPersonalizationClient
├── data/
│   └── mockCatalog.ts        # Realistic mock tracks, synced lyrics, playlists, podcast/video episodes, blends, events, Platinum tier
├── services/
│   ├── audioEngine.ts        # Web Audio API 5-band Biquad EQ + Volume Normalization + CDN manifest contract
│   ├── realtimeService.ts    # WebSocket-ready client for Jam sessions, DMs, and Connect device handoff
│   ├── aiService.ts          # AI DJ commentary, Prompt-to-Playlist ("Talk to"), and Blend recomputation
│   └── integrationService.ts # ChatGPT, Instagram Stories, Discord Rich Presence, and DJ bridge payload builders
├── state/
│   └── PlayerContext.tsx     # Global reactive store separating state/effects from UI screens
├── types/
│   └── music.ts              # Complete TypeScript domain schemas
├── components/
│   ├── BottomNav.tsx         # Consistent 4-item navigation (Home, Search, Your Library, Create +)
│   ├── CoverArt.tsx          # Emerald-bordered square/circle cover renderer
│   ├── Icons.tsx             # Custom SVG icon library
│   ├── MiniPlayer.tsx        # Sticky mini-player docked above BottomNav
│   └── SpotifyAppShell.tsx   # Mobile-first shell + Responsive 3-column Desktop + 6-Screen Reference Gallery toggle
├── screens/
│   ├── NowPlayingScreen.tsx      # Screen 1: Context header, cover/video stage, scrubber, transport, peeking green Lyrics card
│   ├── PlaylistDetailScreen.tsx  # Screen 2: Dark-emerald gradient hero, actions, compact track rows, sticky mini-player
│   ├── PodcastDetailScreen.tsx   # Screen 3: Show header, rating, Follow/Bell/Settings, Trailer, tabs, Video Episode + Transcript/Poll/Comments
│   ├── LibraryScreen.tsx         # Screen 4: Avatar, All/Music/Podcasts/Audiobooks chips, 2-col square/circle grid, Picked for you, New releases
│   ├── SearchResultsScreen.tsx   # Screen 5: Search bar + Clear/Cancel, filter tabs, verified artist, featured shelf, track results
│   └── BrowseAllScreen.tsx       # Screen 6: High-contrast white search bar + 2-column emerald/teal/sage Browse All category grid
└── modals/
    ├── AiHubModal.tsx            # AI DJ, Voice/Text Prompt ("Talk to"), BPM/Fade Mix editor, Automated Curations
    ├── AudioQualityModal.tsx     # Lossless 24-bit/44.1kHz FLAC (Platinum), 5-band EQ, Crossfade/Gapless, Exclusive DAC, Offline, Sleep Timer
    ├── ConnectDeviceModal.tsx    # Multi-device Connect picker (Phone, USB DAC, Laptop, Smart TV, Console, Speaker)
    ├── CreateMenuModal.tsx       # Quick launcher from Create (+)
    ├── EcosystemModal.tsx        # Live Events, Audiobooks/Music Videos gating, ChatGPT/IG/Discord/DJ integrations
    ├── LyricsShareModal.tsx      # Real-time synced lyrics + Instagram Stories / DM snippet card builder
    ├── SocialHubModal.tsx        # Jam real-time queue, Blend (2–10 users), Collaborative contributors, In-App DM, Friend Activity & Private Session
    └── WrappedModal.tsx          # 2026 Wrapped / Year in Review summary
```

## Running Locally

> Requires Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. On desktop (`>= 960px`), use the top-right toggle to switch between **App View** (responsive 3-column desktop workspace) and **6-Screen Reference** (side-by-side interactive preview of all 6 reference screens).

## Backend Integration Guide

1. **Audio Streaming CDN**: Implement `IAudioStreamingGateway` in `src/services/audioEngine.ts` to request signed FLAC/OGG stream URLs and persist playback progress.
2. **WebSockets (Jam & Messages)**: Swap `MockRealtimeSocketClient` in `src/services/realtimeService.ts` with a real WebSocket/Socket.IO connection emitting `RealtimeEvent` events.
3. **AI Services**: Replace `MockAiPersonalizationService` in `src/services/aiService.ts` with your LLM/recommendation endpoint.
