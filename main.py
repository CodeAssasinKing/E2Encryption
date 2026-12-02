from collections import defaultdict
from typing import Annotated

from fastapi import FastAPI, Path
from starlette.websockets import WebSocket, WebSocketDisconnect
import uvicorn
app = FastAPI(
    title="Simple websocket with E2E"
)

connections : dict[str, list[WebSocket]] = defaultdict(list)


@app.websocket("/ws/{room_name}/{username}")
async def websocket_endpoint(websocket: WebSocket, room_name: Annotated[str, Path(max_length=20)], username : Annotated[str, Path(max_length=20)]):

    if len(connections.get(room_name, ())) >= 2:
        await websocket.accept()
        await websocket.close(code=1008, reason="The room is full")
        return

    await websocket.accept()
    connections[room_name].append(websocket)

    for ws in connections[room_name]:
        await ws.send_json({"username": username, "message": f"{username} connected", "type": "system"})
    try:
        while True:
            data = await websocket.receive_json()
            for ws in connections[room_name]:
                if ws is not websocket:
                    await ws.send_json(data)
            print(data)
    except WebSocketDisconnect:
        if websocket in connections[room_name]:
            connections[room_name].remove(websocket)
        if not connections[room_name]:
            del connections[room_name]

if __name__ == "__main__":
    uvicorn.run("main:app", host="localhost", port=8000, reload=True)
