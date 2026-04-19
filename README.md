# 🎵 Playlist Vibe Matcher

A web application that translates human emotions and contexts into curated musical aesthetics. It helps users discover the perfect soundtrack for their current state of mind without the paradox of choice.

## 🌟 Concept

**Input**: User's current emotional state + contextual factors (activity, energy, time of day)  
**Process**: Intelligent matching algorithm + AI-generated descriptions (Anthropic Claude API)  
**Output**: Curated musical aesthetic with search guidance

Rather than giving you standard playlist suggestions, Playlist Vibe Matcher focuses on the *feeling* and the *vibe*, providing poetic AI-generated descriptions that inspire musical discovery.

## ✨ Features (MVP)

1. **Detailed Mood Input**
   - Primary mood selection
   - Activity context (working, relaxing, exercising)
   - Energy level & Time of day inputs
2. **AI-Powered Vibe Generation**
   - Intelligent vibe combinations with poetic descriptions
   - Genres & artist recommendations
3. **Immersive UI/UX**
   - Dynamic gradient backgrounds matching the specific mood
   - Smooth animations
   - Beautiful shared cards

## 🚀 Technology Stack

- **Frontend Framework**: React + Vite
- **Styling**: Tailwind CSS / Vanilla CSS + Framer Motion
- **AI Integration**: Anthropic Claude API (for vibe descriptions)
- **Deployment**: Vercel or Netlify (Serverless functions for API endpoints if needed)

## 🛠️ Getting Started Locally

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd copilot-dev-days
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and configure your API keys (e.g. Anthropic API Key).
   ```bash
   cp .env.example .env
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser to see the app.

## 📄 Documentation Structure

Detailed documents outline the vision, technical approach, and upcoming features:
- [`references/IDEA.md`](./references/IDEA.md): Product Idea, Target Audience & Vision
- [`references/ARCHITECTURE.md`](./references/ARCHITECTURE.md): Technical Architecture Details & API Design
- [`references/ROADMAP.md`](./references/ROADMAP.md): Development Phases & Release Planning

## 📝 License

This project is licensed under the MIT License.
