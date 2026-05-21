from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
from uuid import uuid4

app = FastAPI()

# Temporäre Fake-Datenbank im RAM
users = []


class CreateUserRequest(BaseModel):
    username: str


class AddPointsRequest(BaseModel):
    user_id: str
    points: int


@app.get("/")
def root():
    return {"message": "FlexRank API is running"}


@app.post("/users")
def create_user(request: CreateUserRequest):
    username = request.username.strip()

    if not username:
        raise HTTPException(status_code=400, detail="Username cannot be empty")

    for existing_user in users:
        if existing_user["username"].lower() == username.lower():
            raise HTTPException(status_code=400, detail="Username already exists")

    user = {
        "id": str(uuid4()),
        "username": username,
        "points": 0
    }

    users.append(user)

    return user


@app.get("/leaderboard")
def get_leaderboard():
    sorted_users = sorted(users, key=lambda user: user["points"], reverse=True)

    leaderboard = []

    for index, user in enumerate(sorted_users, start=1):
        leaderboard.append({
            "rank": index,
            "id": user["id"],
            "username": user["username"],
            "points": user["points"]
        })

    return leaderboard


@app.post("/points")
def add_points(request: AddPointsRequest):
    if request.points <= 0:
        raise HTTPException(status_code=400, detail="Points must be positive")

    for user in users:
        if user["id"] == request.user_id:
            user["points"] += request.points
            return user

    raise HTTPException(status_code=404, detail="User not found")