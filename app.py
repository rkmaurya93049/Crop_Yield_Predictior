import gradio as gr
import uvicorn

from Backend.yield_api.app import app as fastapi_app

with gr.Blocks(title="Crop Yield Predictor API") as demo:
    gr.Markdown(
        "# 🌾 Crop Yield Predictor API\n"
        "FastAPI backend is running. Endpoints: `/health`, `/predict`, `/yield-data`, `/docs`."
    )

app = gr.mount_gradio_app(fastapi_app, demo, path="/ui")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=7860)
