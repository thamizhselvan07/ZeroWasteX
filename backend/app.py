import os
import secrets

from flask import Flask
from dotenv import load_dotenv
from flask_cors import CORS

from routes.auth_routes import auth_blueprint
from routes.food_routes import food_blueprint
from routes.health_routes import health_blueprint
from routes.metrics_routes import metrics_blueprint


def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(
        app,
        resources={r"/*": {
            "origins": os.getenv("CORS_ORIGINS", "https://zero-waste-x.vercel.app,http://localhost:5173,http://127.0.0.1:5173").split(","),
            "methods": ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "expose_headers": ["Content-Type"]
        }}
    )

    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY") or secrets.token_hex(32)
    app.config["MAX_CONTENT_LENGTH"] = 65536

    app.register_blueprint(health_blueprint, url_prefix="/health")
    app.register_blueprint(auth_blueprint)
    app.register_blueprint(food_blueprint)
    app.register_blueprint(metrics_blueprint)

    @app.route("/")
    def index():
        return {
            "app": "ZeroWasteX",
            "message": "Backend is running",
        }

    return app


app = create_app()


if __name__ == "__main__":
    app.run()
