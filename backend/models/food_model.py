from datetime import datetime, timezone


class FoodModel:
    @staticmethod
    def is_open(value):
        try:
            deadline = datetime.fromisoformat(value.replace("Z", "+00:00"))
            return deadline.astimezone(timezone.utc) > datetime.now(timezone.utc)
        except (AttributeError, TypeError, ValueError, OverflowError):
            return False

    @staticmethod
    def validate_payload(payload):
        if not isinstance(payload, dict) or not FoodModel.is_open(payload.get("expiry_time")):
            return False, "Choose a future pickup deadline."
        for field in ("quantity", "name"):
            if not isinstance(payload.get(field), str) or not 1 <= len(payload[field].strip()) <= 100:
                return False, "Enter a food name and quantity."
        required_fields = ["name", "quantity", "type", "location", "expiry_time"]
        missing_fields = [field for field in required_fields if field not in payload]

        if missing_fields:
            return False, f"Missing required fields: {', '.join(missing_fields)}"

        if payload.get("type") not in {"veg", "non-veg"}:
            return False, "type must be one of: veg, non-veg."

        location = payload.get("location")
        if not isinstance(location, dict):
            return False, "location must be an object with address, lat and lng."

        lat = location.get("lat")
        lng = location.get("lng")
        if type(lat) not in (int,float) or type(lng) not in (int,float) or not (-90 <= lat <= 90 and -180 <= lng <= 180):
            return False, "location must include lat and lng."

        status = payload.get("status", "draft")
        allowed_statuses = {"draft", "available", "requested", "picked", "completed"}
        if status not in allowed_statuses:
            return False, "status must be one of: draft, available, requested, picked, completed."

        return True, None

    @staticmethod
    def from_payload(payload):
        location = {
            "address": payload["location"].get("address", ""),
            "lat": payload["location"]["lat"],
            "lng": payload["location"]["lng"],
        }

        food_item = {
            "name": payload["name"],
            "quantity": payload["quantity"],
            "type": payload["type"],
            "location": location,
            "latitude": location["lat"],
            "longitude": location["lng"],
            "expiry_time": payload["expiry_time"],
            "status": payload.get("status", "draft"),
            "user_id": payload.get("user_id"),
        }

        if payload.get("image_url"):
            food_item["image_url"] = payload["image_url"]

        if payload.get("pickup_notes"):
            food_item["pickup_notes"] = payload["pickup_notes"]

        return food_item
