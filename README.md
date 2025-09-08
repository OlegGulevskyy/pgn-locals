# Chess PGN Translator

A Next.js application for translating chess PGN commentary between English, Russian, and French. This tool is designed to help chess content creators localize their opening analysis and game commentary for different audiences.

## Features

- 🌐 **Multi-language Support**: Translate between English, Russian, and French
- ♟️ **Chess-focused Translation**: Uses specialized prompts for accurate chess terminology
- 🔄 **Flexible Translation**: Translate from any language to the others
- 📋 **Easy Copy/Paste**: One-click copying of translated PGNs
- 👀 **Live Preview**: Formatted preview of all translations for easy comparison
- 🎨 **Modern UI**: Built with Shadcn/UI components and Tailwind CSS

## Prerequisites

- Node.js 18+ installed
- OpenAI API key (for GPT-4 translations)

## Setup

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
Create a `.env.local` file in the root directory:
```bash
OPENAI_API_KEY=your_openai_api_key_here
```

Get your OpenAI API key from: https://platform.openai.com/api-keys

3. **Run the development server:**
```bash
npm run dev
```

4. **Open the application:**
Navigate to `http://localhost:3000` in your browser.

## Usage

### Basic Translation

1. **Input PGN**: Paste your chess PGN with commentary into any of the three language fields (English, Russian, or French).

2. **Translate All**: Click the "Translate All" button to automatically translate your PGN into the other two languages.

3. **Individual Translation**: Use the rotate button (🔄) on each language card to retranslate just that specific language.

4. **Copy Results**: Click the copy button on any language card to copy the translated PGN to your clipboard.

### PGN Format

The application expects standard PGN format with commentary in curly braces:

```
1. e4 e5 { A classic opening move that controls the center } 2. Nf3 Nc6 { Developing knights toward the center } 3. Bb5 { The Spanish Opening, putting pressure on Black's knight }
```

### Features

- **Smart Translation**: Only the commentary text within `{ }` is translated, preserving all chess moves and notation
- **Live Preview**: See formatted versions of your translations in the preview section below
- **Error Handling**: Get feedback when translations fail or succeed
- **Responsive Design**: Works on desktop and mobile devices

## Technical Details

### Architecture

- **Frontend**: Next.js 15 with React 19
- **UI Components**: Shadcn/UI with Tailwind CSS
- **AI Translation**: OpenAI GPT-4 via Vercel AI SDK
- **Styling**: Tailwind CSS with custom design system

### Translation System

The application uses a specialized system prompt that:
- Focuses on chess terminology and jargon
- Maintains conciseness matching the original text length
- Preserves all chess notation (moves, symbols, etc.)
- Uses language-appropriate chess terminology
- Writes translations as if authored by a grandmaster

### API Endpoints

- `POST /api/translate` - Translates PGN commentary to target language

## Development

### Project Structure

```
pgn-localisation/
├── app/
│   ├── api/translate/route.ts    # Translation API endpoint
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main translator interface
├── components/ui/                # Shadcn UI components
├── lib/                          # Utility functions
└── public/                       # Static assets
```

### Key Components

- **Translation Interface**: Main page with three-column layout for language inputs
- **Preview System**: Formatted display of PGN content for easy comparison
- **Toast Notifications**: User feedback for copy/translate operations
- **Loading States**: Visual indicators during translation operations

## Troubleshooting

### Common Issues

1. **Translation fails**: Verify your OpenAI API key is set correctly in `.env.local`
2. **Copy doesn't work**: Ensure you're using HTTPS (required for clipboard API)
3. **Translations are poor**: The system works best with properly formatted PGN commentary

### Environment Variables

Make sure your `.env.local` file contains:
```bash
OPENAI_API_KEY=sk-...your-key-here
```

## Contributing

This is an internal tool, but improvements are welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

Private project - all rights reserved.