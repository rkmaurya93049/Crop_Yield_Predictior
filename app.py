import os

import gradio as gr
import uvicorn

try:
    import spaces

    gpu_decorator = spaces.GPU
except Exception:
    def gpu_decorator(fn):
        return fn

from Backend.yield_api.app import app as fastapi_app


@gpu_decorator
def health_ping():
    return "Crop Yield Predictor API is running."


with gr.Blocks(title="Crop Yield Predictor API") as demo:
    gr.Markdown(
        "# 🌾 Crop Yield Predictor API\n"
        "FastAPI backend is running. Endpoints: `/health`, `/predict`, `/yield-data`, `/docs`."
    )

app = gr.mount_gradio_app(fastapi_app, demo, path="/ui")

if __name__ == "__main__":
    port = int(os.getenv("GRADIO_SERVER_PORT", os.getenv("PORT", "7860")))
    uvicorn.run(app, host="0.0.0.0", port=port)
