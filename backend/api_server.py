#!/usr/bin/env python3
"""
REST API Server for TokenPulse
Single file FastAPI backend that stores metrics in memory and serves them via REST API
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, Dict, Any
import uuid
import uvicorn

app = FastAPI(title="TokenPulse API", version="1.0.0")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage
metrics: List[Dict[str, Any]] = []


class Metric(BaseModel):
    id: Optional[str] = None
    timestamp: str
    project: str
    user: str
    model: str
    metric: str = "llm.request"
    inputTokens: int
    outputTokens: int
    cost: float
    prompt: Optional[str] = None
    response: Optional[str] = None


class StatsResponse(BaseModel):
    totalCost: float
    totalTokens: int
    totalRequests: int
    averageCostPerRequest: float
    topModel: str
    topUser: str


class Team(BaseModel):
    id: str
    name: str
    project: str


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}


@app.get("/api/metrics")
async def get_metrics(project: Optional[str] = Query(None)):
    """Get all metrics or filter by project"""
    try:
        if project:
            filtered = [m for m in metrics if m.get('project') == project]
            return filtered
        return metrics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/metrics/{project}")
async def get_metrics_by_project(project: str):
    """Get metrics for a specific project"""
    try:
        filtered = [m for m in metrics if m.get('project') == project]
        return filtered
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ingest", status_code=201)
async def ingest_metric(metric: Metric):
    """Ingest a new metric"""
    try:
        # Add ID if not present
        if not metric.id:
            metric.id = str(uuid.uuid4())

        # Convert to dict and add to storage
        metric_dict = metric.model_dump()
        metrics.append(metric_dict)

        return {"success": True, "id": metric.id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stats", response_model=StatsResponse)
async def get_stats(project: Optional[str] = Query(None)):
    """Get aggregate statistics"""
    try:
        # Filter by project if specified
        data = metrics if not project else [m for m in metrics if m.get('project') == project]

        if not data:
            return StatsResponse(
                totalCost=0,
                totalTokens=0,
                totalRequests=0,
                averageCostPerRequest=0,
                topModel="N/A",
                topUser="N/A"
            )

        # Calculate stats
        total_cost = sum(m.get('cost', 0) for m in data)
        total_tokens = sum(m.get('inputTokens', 0) + m.get('outputTokens', 0) for m in data)
        total_requests = len(data)

        # Find top model
        model_counts = {}
        for m in data:
            model = m.get('model', 'unknown')
            model_counts[model] = model_counts.get(model, 0) + 1
        top_model = max(model_counts.items(), key=lambda x: x[1])[0] if model_counts else "N/A"

        # Find top user
        user_costs = {}
        for m in data:
            user = m.get('user', 'unknown')
            user_costs[user] = user_costs.get(user, 0) + m.get('cost', 0)
        top_user = max(user_costs.items(), key=lambda x: x[1])[0] if user_costs else "N/A"

        return StatsResponse(
            totalCost=total_cost,
            totalTokens=total_tokens,
            totalRequests=total_requests,
            averageCostPerRequest=total_cost / total_requests if total_requests > 0 else 0,
            topModel=top_model,
            topUser=top_user
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/teams", response_model=List[Team])
async def get_teams():
    """Get list of unique teams/projects"""
    try:
        projects = list(set(m.get('project') for m in metrics if m.get('project')))
        teams = [
            Team(
                id=p.lower().replace(' ', '-'),
                name=p.split()[0] + " Team" if len(p.split()) > 1 else p,
                project=p
            )
            for p in sorted(projects)
        ]
        return teams
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/clear")
async def clear_metrics():
    """Clear all metrics (for testing)"""
    global metrics
    metrics = []
    return {"success": True, "message": "All metrics cleared"}


if __name__ == '__main__':
    print("🚀 TokenPulse API Server starting...")
    print("📊 REST API available at http://localhost:5001")
    print("📖 API Docs available at http://localhost:5001/docs")
    print("🔗 Endpoints:")
    print("   GET  /health")
    print("   GET  /api/metrics")
    print("   GET  /api/metrics/<project>")
    print("   POST /api/ingest")
    print("   GET  /api/stats")
    print("   GET  /api/teams")
    print("   POST /api/clear")
    print()
    uvicorn.run(app, host="0.0.0.0", port=5001)
