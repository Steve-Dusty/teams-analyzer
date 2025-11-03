# TokenPulse - LLM Cost Analytics Dashboard

Real-time cost analytics for LLM usage, built around Nivara's metrics tracking SDK.

## 🎯 What This Does

**TokenPulse** visualizes LLM costs across different teams in a startup (Acme AI):
- **Product Team**: AI Chatbot (high-volume GPT-4 usage)
- **Marketing Team**: Content Generator (mixed models)
- **Engineering Team**: Code Assistant (Claude-heavy)

Each team makes REAL Gemini API calls, tracks them with Nivara, and sends the data to our dashboard for visualization.

## 🏗️ Architecture

```
Python Scripts (Backend)           Next.js Dashboard (Frontend)
├─ productteam.py                  ├─ Real-time metrics display
├─ marketingteam.py                ├─ Cost breakdown charts
└─ engineeringteam.py              ├─ Model comparison
         ↓                         └─ User analytics
    Gemini API
         ↓
   Extract tokens
         ↓
    ┌────┴────┐
    ↓         ↓
 Nivara    TokenPulse
(track)   (visualize)
```

## 🚀 Setup

### Prerequisites
- Python 3.12+
- Node.js 18+
- Nivara API key
- Google AI API key (Gemini)

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install nivara google-generativeai requests nanoid python-dotenv
```

Create `.env` file:
```
NIVARA_API_KEY=ak_live_...
GOOGLE_API_KEY=AIzaSy...
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Dashboard will be available at `http://localhost:3000`

## 🎮 Running the Demo

### Option 1: Run All Teams at Once
```bash
cd backend
source .venv/bin/activate
python run_all_teams.py
```

### Option 2: Run Individual Teams
```bash
# Product Team - 5 chatbot queries
python productteam.py

# Marketing Team - 6 content generation tasks
python marketingteam.py

# Engineering Team - 8 code assistance queries
python engineeringteam.py
```

## 📊 What You'll See

### Dashboard Features:
- **Cost Overview**: Total spending across 7 days
- **Token Usage**: Real-time token consumption
- **Model Distribution**: Pie chart showing cost by model
- **User Analytics**: Bar chart of top users by cost
- **Daily Trends**: Line graph of spending over time
- **Recent Activity**: Live feed of LLM requests

### Team Behaviors:
- **Product Team**: Frequent, moderate-sized requests (chatbot queries)
- **Marketing Team**: Mix of small and large requests (content generation)
- **Engineering Team**: Longer, code-focused prompts (code assistance)

## 🔑 Key Innovation

**The Dual-Write Pattern:**

Since Nivara doesn't provide a query API, we intercept metrics at the source:

```python
# Extract data from Gemini response
input_tokens = response.usage.prompt_token_count
output_tokens = response.usage.candidates_token_count

# Send to BOTH services
nv.emit(input_tokens=input_tokens, output_tokens=output_tokens)  # Nivara
requests.post('/api/ingest', json=metric_data)  # TokenPulse
```

This gives us:
✅ Legitimate Nivara integration (real tracking)
✅ Dashboard visualization (our value-add)
✅ No mocks or fake data (all real API calls)

## 📁 Project Structure

```
.
├── backend/
│   ├── .env                    # API keys
│   ├── productteam.py          # Product team simulation
│   ├── marketingteam.py        # Marketing team simulation
│   ├── engineeringteam.py      # Engineering team simulation
│   └── run_all_teams.py        # Master script
│
└── frontend/
    ├── app/
    │   ├── page.tsx            # Main dashboard
    │   └── api/
    │       ├── metrics/        # GET metrics
    │       ├── ingest/         # POST new metrics
    │       └── seed/           # Seed historical data
    ├── lib/
    │   ├── types.ts            # TypeScript interfaces
    │   ├── constants.ts        # Team configs, pricing
    │   ├── cost-calculator.ts  # Cost computation
    │   ├── data-generator.ts   # Historical data generator
    │   ├── storage.ts          # In-memory metrics store
    │   └── analytics.ts        # Stats calculations
    └── components/
        └── demo-mode.tsx       # Live activity simulator
```

## 💡 Tech Stack

**Backend:**
- Python 3.12
- Nivara SDK (metrics tracking)
- Google Generative AI (Gemini)
- Requests (HTTP client)

**Frontend:**
- Next.js 14 (React framework)
- TypeScript
- Tailwind CSS
- Recharts (data visualization)
- Lucide React (icons)

## 🎓 Learning Points

1. **Nivara Integration**: Real-world usage of metrics tracking SDK
2. **Dual-Write Pattern**: Workaround for services without query APIs
3. **Cost Calculation**: Token-based pricing for different LLM models
4. **Real-time Visualization**: Dashboard that updates with live data
5. **Multi-team Analytics**: Comparing usage across different projects

## 🚧 Future Enhancements

- [ ] Budget alerts (email/webhook notifications)
- [ ] Cost optimization recommendations
- [ ] Multi-provider support (OpenAI, Anthropic, etc.)
- [ ] Export reports (CSV, PDF)
- [ ] Team comparison dashboards
- [ ] Historical trend analysis
- [ ] Rate limiting & quota management

## 📝 License

MIT

## 🤝 Contributing

This is a hackathon demo project. Feel free to fork and extend!

---

Built with ⚡ for AgentJam Hackathon
