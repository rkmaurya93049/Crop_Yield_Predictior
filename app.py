import gradio as gr
from fastapi.middleware.cors import CORSMiddleware

try:
    import spaces

    gpu_decorator = spaces.GPU
except Exception:
    def gpu_decorator(fn):
        return fn

from Backend.yield_api.app import (
    allow_origins,
    health,
    predict_yield,
    root,
    yield_data,
)


@gpu_decorator
def health_ping():
    return "Crop Yield Predictor API is running."


with gr.Blocks(title="Crop Yield Predictor API") as demo:
    gr.Markdown(
        "# 🌾 Crop Yield Predictor API\n"
        "FastAPI backend is running. Endpoints: `/health`, `/predict`, `/yield-data`, `/docs`."
    )

# Launch Gradio natively so HF ZeroGPU handles port/proxy binding,
# then attach FastAPI routes and CORS directly onto demo.app.
demo.launch(prevent_thread_lock=True)

demo.app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=allow_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
demo.app.add_api_route("/api", root, methods=["GET"])
demo.app.add_api_route("/health", health, methods=["GET"])
demo.app.add_api_route("/predict", predict_yield, methods=["POST"])
demo.app.add_api_route("/yield-data", yield_data, methods=["GET"])

demo.block_thread()
