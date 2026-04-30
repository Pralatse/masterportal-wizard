from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from routers import proxy, download

app = FastAPI()

app.include_router(proxy.router, prefix="/api")
app.include_router(download.router, prefix="/api")

@app.get("/")
def root():
    return FileResponse("frontend/index.html")

app.mount("/data", StaticFiles(directory="data"), name="data")
app.mount("/static", StaticFiles(directory="frontend"), name="static")
